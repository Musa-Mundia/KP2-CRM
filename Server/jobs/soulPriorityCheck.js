/**
 * Soul priority check job
 * Runs weekly (Wednesday 9 AM) to identify NB/FU souls that need urgent attention.
 *
 * A soul is flagged as priority if:
 *   A) No attendance recorded in 3+ weeks, OR
 *   B) Recent notes (last 2 weeks) contain language indicating unresponsiveness
 *
 * When flagged: notifies the assigned mentor and the NB/FU dept leader.
 */

const Member = require('../models/Member')
const SoulUpdate = require('../models/SoulUpdate')
const Attendance = require('../models/Attendance')
const Message = require('../models/Message')
const { sendSoulPriorityAlert, sendSoulUpdateAlert } = require('../Notifications/notifications')

const THREE_WEEKS_MS = 21 * 24 * 60 * 60 * 1000
const TWO_WEEKS_MS   = 14 * 24 * 60 * 60 * 1000

// Patterns that indicate a soul is unresponsive
const UNRESPONSIVE_RE = /unresp|no response|didn'?t (pick|answer|call)|unavailable|not reachable|couldn'?t reach/i

async function run() {
    console.log('[SoulPriorityCheck] Starting soul priority check...')

    try {
        const threeWeeksAgo = new Date(Date.now() - THREE_WEEKS_MS)
        const twoWeeksAgo   = new Date(Date.now() - TWO_WEEKS_MS)

        // All active NB/FU souls
        const souls = await Member.find({
            memberType: 'Congregation',
            status: 'Active',
            $or: [
                { departments: 'New Believers' },
                { departments: 'Follow Up' },
            ],
        })

        const today = new Date()
        today.setHours(0, 0, 0, 0)

        const thisWeekStart = new Date(today)
        thisWeekStart.setDate(today.getDate() - today.getDay()) // Sunday of this week

        let flagged = 0

        for (const soul of souls) {
            // ── Condition A: No attendance in 3+ weeks ─────────────────
            const recentAttendance = await Attendance.findOne({
                memberId: soul._id,
                present: true,
                createdAt: { $gte: threeWeeksAgo },
            })
            const isAbsent = !recentAttendance

            // ── Condition B: Unresponsive notes in the last 2 weeks ───
            const recentNotes = await SoulUpdate.find({
                soulId: soul._id,
                type: 'note',
                createdAt: { $gte: twoWeeksAgo },
            }).select('content')

            const isUnresponsive = recentNotes.some(n => UNRESPONSIVE_RE.test(n.content))

            if (!isAbsent && !isUnresponsive) continue

            // ── Deduplicate: skip if already notified this week ────────
            const alreadyNotified = await Message.findOne({
                type: 'update_reminder',
                memberId: soul._id,
                message: { $regex: 'urgent|priority|home visit' },
                createdAt: { $gte: thisWeekStart },
            })
            if (alreadyNotified) continue

            // ── Determine reason ──────────────────────────────────────
            let reason
            if (isAbsent && isUnresponsive) reason = 'both'
            else if (isAbsent) reason = 'attendance_absence'
            else reason = 'unresponsive_notes'

            // ── Find mentor ───────────────────────────────────────────
            let mentor = null
            if (soul.mentorId) {
                mentor = await Member.findById(soul.mentorId)
                    .select('name email phone notificationPrefs')
            }

            // ── Build message text ─────────────────────────────────────
            const reasonText = reason === 'both'
                ? 'has not attended service in 3+ weeks and recent notes indicate unresponsiveness'
                : reason === 'attendance_absence'
                    ? 'has not attended service in 3+ weeks'
                    : 'has been marked as unresponsive in recent notes'
            const msgText = `ACTION REQUIRED: "${soul.name}" ${reasonText}. Please conduct a home visit or call to check in.`

            // ── Save priority message record ───────────────────────────
            await Message.create({
                memberId: soul._id,
                memberName: soul.name,
                email: soul.email || '',
                phone: soul.phone || '',
                message: msgText,
                type: 'update_reminder',
                channel: 'direct',
                status: 'pending',
                recipientId: mentor?._id || null,
                recipientName: mentor?.name || null,
                department: soul.departments?.[0] || null,
            })

            // ── Notify mentor ──────────────────────────────────────────
            if (mentor) {
                await sendSoulPriorityAlert(mentor, soul, reason)
            }

            // ── Notify NB/FU leader ────────────────────────────────────
            await sendSoulUpdateAlert({
                soul,
                updateType: 'note',
                changedBy: 'System (Priority Check)',
                oldValue: null,
                newValue: reason,
            })

            flagged++
            console.log(`[SoulPriorityCheck] Flagged ${soul.name} (reason: ${reason})`)
        }

        console.log(`[SoulPriorityCheck] Completed. Flagged ${flagged} souls.`)
    } catch (error) {
        console.error('[SoulPriorityCheck] Error:', error)
    }
}

module.exports = { run }
