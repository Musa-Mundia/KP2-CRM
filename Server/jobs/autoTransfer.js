/**
 * Auto-transfer job
 * Runs weekly to check for souls that have been unreceptive for 3+ weeks
 * and automatically transfers them between NB and FU departments.
 */

const Member = require('../models/Member')
const SoulUpdate = require('../models/SoulUpdate')
const { sendNotification } = require('../Notifications/notifications')

const THREE_WEEKS_MS = 21 * 24 * 60 * 60 * 1000

async function run() {
    console.log('[AutoTransfer] Starting auto-transfer check...')

    try {
        const threeWeeksAgo = new Date(Date.now() - THREE_WEEKS_MS)

        // Find souls that:
        // - Are in NB or FU departments
        // - Have soulStatus = 'unreceptive'
        // - lastStatusChange is >= 21 days ago
        // - transferHaltedBy is null (not halted)
        // - soulStatus is not 'established' (graduated souls don't transfer)
        const soulsToTransfer = await Member.find({
            memberType: 'Congregation',
            soulStatus: 'unreceptive',
            lastStatusChange: { $lte: threeWeeksAgo },
            transferHaltedBy: null,
            $or: [
                { departments: 'New Believers' },
                { departments: 'Follow Up' }
            ]
        })

        console.log(`[AutoTransfer] Found ${soulsToTransfer.length} souls eligible for auto-transfer`)

        for (const soul of soulsToTransfer) {
            const isInNB = soul.departments.includes('New Believers')
            const isInFU = soul.departments.includes('Follow Up')

            let fromDept, toDept

            if (isInNB && !isInFU) {
                fromDept = 'New Believers'
                toDept = 'Follow Up'
            } else if (isInFU && !isInNB) {
                fromDept = 'Follow Up'
                toDept = 'New Believers'
            } else {
                // Soul is in both or neither - skip
                console.log(`[AutoTransfer] Skipping ${soul.name} - unclear department state`)
                continue
            }

            // Perform transfer
            soul.departments = soul.departments.filter(d => d !== fromDept)
            soul.departments.push(toDept)
            await soul.save()

            // Create transfer update
            const update = new SoulUpdate({
                soulId: soul._id,
                mentorId: null,
                mentorName: 'System (Auto-Transfer)',
                content: `Auto-transferred from ${fromDept} to ${toDept} after 3 weeks unreceptive`,
                type: 'transfer',
                oldValue: fromDept,
                newValue: toDept,
            })
            await update.save()

            console.log(`[AutoTransfer] Transferred ${soul.name} from ${fromDept} to ${toDept}`)

            // Notify mentor if assigned
            if (soul.assignedMentor) {
                // Find mentor by name
                const mentor = await Member.findOne({ name: soul.assignedMentor })
                if (mentor && (mentor.email || mentor.phone)) {
                    const subject = `Soul Auto-Transferred: ${soul.name}`
                    const message = `${soul.name} has been automatically transferred from ${fromDept} to ${toDept} after being unreceptive for 3 weeks. Log in to ChurchCRM to review.`

                    await sendNotification(
                        { email: mentor.email, phone: mentor.phone, name: mentor.name },
                        subject,
                        message
                    )
                }
            }
        }

        console.log(`[AutoTransfer] Completed. Transferred ${soulsToTransfer.length} souls.`)
    } catch (error) {
        console.error('[AutoTransfer] Error:', error)
    }
}

module.exports = { run }
