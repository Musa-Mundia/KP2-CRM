/**
 * Inactivity check job
 * Runs weekly (Sunday 11:50 PM) to identify Serving members who have not
 * attended service in 3+ weeks, then notifies the department lead/sublead.
 */

const Member = require('../models/Member')
const DepartmentRole = require('../models/DepartmentRole')
const Message = require('../models/Message')
const { sendInactivityAlert } = require('../Notifications/notifications')

const THREE_WEEKS_MS = 21 * 24 * 60 * 60 * 1000

async function run() {
    console.log('[InactivityCheck] Starting inactivity check...')

    try {
        const threeWeeksAgo = new Date(Date.now() - THREE_WEEKS_MS)
        const threeWeeksAgoStr = threeWeeksAgo.toISOString().split('T')[0]

        // Find active Serving members whose lastAttendance is older than 3 weeks (or null)
        const inactiveMembers = await Member.find({
            memberType: 'Serving',
            status: 'Active',
            $or: [
                { lastAttendance: null },
                { lastAttendance: { $lt: threeWeeksAgoStr } },
            ],
        }).select('name phone email departments notificationPrefs lastAttendance')

        if (inactiveMembers.length === 0) {
            console.log('[InactivityCheck] No inactive members found.')
            return
        }

        // Group by first department
        const byDept = {}
        for (const m of inactiveMembers) {
            const dept = m.departments?.[0] || 'Unknown'
            if (!byDept[dept]) byDept[dept] = []
            byDept[dept].push(m)
        }

        console.log(`[InactivityCheck] Found ${inactiveMembers.length} inactive members across ${Object.keys(byDept).length} departments`)

        const today = new Date()
        today.setHours(0, 0, 0, 0)

        for (const [dept, members] of Object.entries(byDept)) {
            const deptRole = await DepartmentRole.findOne({ department: dept })
                .populate('lead sublead', 'name email phone notificationPrefs')

            if (!deptRole || (!deptRole.lead && !deptRole.sublead)) {
                console.log(`[InactivityCheck] No leader found for department: ${dept}`)
                continue
            }

            const leaders = [deptRole.lead, deptRole.sublead].filter(Boolean)

            for (const leader of leaders) {
                // Deduplicate: skip if already sent today
                const alreadySent = await Message.findOne({
                    type: 'update_reminder',
                    recipientName: leader.name,
                    createdAt: { $gte: today },
                    message: { $regex: 'inactive' },
                })
                if (alreadySent) {
                    console.log(`[InactivityCheck] Already notified ${leader.name} today, skipping`)
                    continue
                }

                const memberNames = members.map(m => m.name).join(', ')
                const msgText = members.length === 1
                    ? `${members[0].name} in your department (${dept}) has not attended service in 3+ weeks. Please follow up.`
                    : `${members.length} members in your department (${dept}) have not attended service in 3+ weeks: ${memberNames}. Please follow up.`

                // Save message record
                await Message.create({
                    memberId: leader._id,
                    memberName: leader.name,
                    email: leader.email || '',
                    phone: leader.phone || '',
                    message: msgText,
                    type: 'update_reminder',
                    channel: 'direct',
                    status: 'pending',
                    recipientId: leader._id,
                    recipientName: leader.name,
                    department: dept,
                })

                await sendInactivityAlert(leader, members)

                // Mark message sent
                await Message.findOneAndUpdate(
                    { type: 'update_reminder', recipientName: leader.name, createdAt: { $gte: today } },
                    { status: 'sent' }
                )

                console.log(`[InactivityCheck] Notified ${leader.name} about ${members.length} inactive members in ${dept}`)
            }
        }

        console.log('[InactivityCheck] Completed.')
    } catch (error) {
        console.error('[InactivityCheck] Error:', error)
    }
}

module.exports = { run }
