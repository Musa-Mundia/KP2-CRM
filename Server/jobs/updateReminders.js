/**
 * Update reminders job
 * Runs on Monday and Friday to check for mentors who haven't provided
 * updates for their assigned souls in the past week.
 */

const Member = require('../models/Member')
const SoulUpdate = require('../models/SoulUpdate')
const Message = require('../models/Message')
const { sendNotification } = require('../Notifications/notifications')

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000

async function run() {
    console.log('[UpdateReminders] Starting update reminder check...')

    try {
        const oneWeekAgo = new Date(Date.now() - ONE_WEEK_MS)

        // Find all souls with assigned mentors
        const soulsWithMentors = await Member.find({
            memberType: 'Congregation',
            assignedMentor: { $ne: null, $ne: '' },
            status: 'Active',
            $or: [
                { departments: 'New Believers' },
                { departments: 'Follow Up' }
            ]
        })

        // Group souls by mentor name
        const mentorSouls = {}
        for (const soul of soulsWithMentors) {
            const mentorName = soul.assignedMentor
            if (!mentorSouls[mentorName]) {
                mentorSouls[mentorName] = []
            }
            mentorSouls[mentorName].push(soul)
        }

        console.log(`[UpdateReminders] Checking ${Object.keys(mentorSouls).length} mentors with ${soulsWithMentors.length} total assigned souls`)

        let remindersSent = 0

        for (const [mentorName, souls] of Object.entries(mentorSouls)) {
            // For each soul, check if there's been an update in the past week
            const soulsNeedingUpdate = []

            for (const soul of souls) {
                const recentUpdate = await SoulUpdate.findOne({
                    soulId: soul._id,
                    createdAt: { $gte: oneWeekAgo }
                })

                if (!recentUpdate) {
                    soulsNeedingUpdate.push(soul)
                }
            }

            if (soulsNeedingUpdate.length === 0) {
                continue // All souls have recent updates
            }

            // Find mentor member
            const mentor = await Member.findOne({ name: mentorName })
            if (!mentor) {
                console.log(`[UpdateReminders] Mentor not found: ${mentorName}`)
                continue
            }

            // Check if we already sent a reminder today
            const today = new Date()
            today.setHours(0, 0, 0, 0)

            const existingReminder = await Message.findOne({
                type: 'update_reminder',
                recipientName: mentorName,
                createdAt: { $gte: today }
            })

            if (existingReminder) {
                console.log(`[UpdateReminders] Already sent reminder to ${mentorName} today, skipping`)
                continue
            }

            // Create reminder message
            const soulNames = soulsNeedingUpdate.map(s => s.name).join(', ')
            const messageText = soulsNeedingUpdate.length === 1
                ? `Reminder: Please provide an update for ${soulNames}. No update has been logged in the past week.`
                : `Reminder: Please provide updates for ${soulsNeedingUpdate.length} souls (${soulNames}). No updates have been logged in the past week.`

            const message = new Message({
                memberId: mentor._id,
                memberName: mentorName,
                email: mentor.email,
                phone: mentor.phone,
                message: messageText,
                type: 'update_reminder',
                channel: 'direct',
                status: 'pending',
                recipientId: mentor._id,
                recipientName: mentorName,
            })
            await message.save()

            // Send notification
            if (mentor.email || mentor.phone) {
                const subject = `ChurchCRM: Update Reminder`
                await sendNotification(
                    { email: mentor.email, phone: mentor.phone, name: mentor.name },
                    subject,
                    messageText
                )

                // Update message status
                message.status = 'sent'
                await message.save()
            }

            remindersSent++
            console.log(`[UpdateReminders] Sent reminder to ${mentorName} for ${soulsNeedingUpdate.length} souls`)
        }

        console.log(`[UpdateReminders] Completed. Sent ${remindersSent} reminders.`)
    } catch (error) {
        console.error('[UpdateReminders] Error:', error)
    }
}

module.exports = { run }
