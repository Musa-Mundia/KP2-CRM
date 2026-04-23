const express = require('express')
const router = express.Router()
const Member = require('../models/Member')
const AuditLog = require('../models/AuditLog')
const { sendRoleNotification } = require('../Notifications/notifications')

// Scalar fields tracked for audit diffs
const TRACKED_FIELDS = [
    'name', 'phone', 'email', 'memberType', 'status', 'departments',
    'category', 'assignedMentor', 'soulStatus', 'journeyStep', 'journeyStepStatus',
]

function diffChanges(before, after) {
    const changes = []

    for (const field of TRACKED_FIELDS) {
        const oldVal = before[field]
        const newVal = after[field]
        const oldStr = Array.isArray(oldVal) ? oldVal.join(', ') : String(oldVal ?? '')
        const newStr = Array.isArray(newVal) ? newVal.join(', ') : String(newVal ?? '')
        if (oldStr !== newStr) {
            changes.push({ field, oldValue: oldVal, newValue: newVal })
        }
    }

    // contactInfo: compare as JSON since it's an array of objects
    const oldContacts = JSON.stringify((before.contactInfo || []).map(c => ({ type: c.type, value: c.value, label: c.label })))
    const newContacts = JSON.stringify((after.contactInfo  || []).map(c => ({ type: c.type, value: c.value, label: c.label })))
    if (oldContacts !== newContacts) {
        changes.push({ field: 'contactInfo', oldValue: before.contactInfo || [], newValue: after.contactInfo || [] })
    }

    return changes
}

// GET /api/members/prefs?name=X — get notification prefs by display name
router.get('/prefs', async (req, res) => {
    const { name } = req.query
    if (!name) return res.status(400).json({ message: 'name query param required' })
    try {
        const member = await Member.findOne({ name }).select('notificationPrefs')
        if (!member) return res.status(404).json({ message: 'Member not found' })
        res.json({ notificationPrefs: member.notificationPrefs })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// PATCH /api/members/prefs — update notification prefs by display name
router.patch('/prefs', async (req, res) => {
    const { name, prefs } = req.body
    if (!name || !prefs) return res.status(400).json({ message: 'name and prefs required' })
    try {
        const member = await Member.findOneAndUpdate(
            { name },
            { $set: { notificationPrefs: prefs } },
            { new: true }
        ).select('notificationPrefs')
        if (!member) return res.status(404).json({ message: 'Member not found' })
        res.json({ notificationPrefs: member.notificationPrefs })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// GET /api/members - Get all members
router.get('/', async (req, res) => {
    try {
        const members = await Member.find().sort({ createdAt: -1 })
        res.json(members)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/members/:id - Get single member
router.get('/:id', async (req, res) => {
    try {
        const member = await Member.findById(req.params.id)
        if (!member) {
            return res.status(404).json({ message: 'Member not found' })
        }
        res.json(member)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/members/:id/notes - Get member notes
router.get('/:id/notes', async (req, res) => {
    try {
        const member = await Member.findById(req.params.id).select('notes name')
        if (!member) return res.status(404).json({ message: 'Member not found' })
        res.json(member.notes || [])
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/members/:id/notes - Add a note to a member
router.post('/:id/notes', async (req, res) => {
    try {
        const { content, type, createdBy } = req.body
        if (!content?.trim()) return res.status(400).json({ message: 'Note content is required' })
        const member = await Member.findByIdAndUpdate(
            req.params.id,
            { $push: { notes: { content, type: type || 'note', createdBy, createdAt: new Date() } } },
            { new: true }
        )
        if (!member) return res.status(404).json({ message: 'Member not found' })

        // Audit log
        AuditLog.create({
            performedBy: createdBy || 'System',
            targetType: member.memberType === 'Congregation' ? 'soul' : 'member',
            targetId: member._id,
            targetName: member.name,
            action: 'note_added',
            summary: `Note added to ${member.name}: ${content.slice(0, 80)}`,
            department: member.departments?.[0] || null,
        }).catch(() => {})

        res.status(201).json(member.notes[member.notes.length - 1])
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// POST /api/members - Create member
router.post('/', async (req, res) => {
    try {
        const member = new Member(req.body)
        const savedMember = await member.save()

        // Audit log
        AuditLog.create({
            performedBy: req.body._performedBy || 'System',
            performedByRole: req.body._performedByRole || null,
            targetType: savedMember.memberType === 'Congregation' ? 'soul' : 'member',
            targetId: savedMember._id,
            targetName: savedMember.name,
            action: 'create',
            summary: `${savedMember.name} added as ${savedMember.memberType}`,
            department: savedMember.departments?.[0] || null,
        }).catch(() => {})

        res.status(201).json(savedMember)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/members/:id - Update member
router.put('/:id', async (req, res) => {
    try {
        const before = await Member.findById(req.params.id)
        if (!before) {
            return res.status(404).json({ message: 'Member not found' })
        }

        const member = await Member.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )

        // Audit log — diff tracked fields
        const changes = diffChanges(before.toObject(), member.toObject())
        if (changes.length > 0) {
            const fieldNames = changes.map(c => c.field).join(', ')
            AuditLog.create({
                performedBy: req.body._performedBy || 'System',
                performedByRole: req.body._performedByRole || null,
                targetType: member.memberType === 'Congregation' ? 'soul' : 'member',
                targetId: member._id,
                targetName: member.name,
                action: 'update',
                summary: `${member.name}: updated ${fieldNames}`,
                changes,
                department: member.departments?.[0] || null,
            }).catch(() => {})
        }

        // Notify admins of member record change
        setImmediate(async () => {
            try {
                const msg = `Member "${member.name}" was updated by a team member. Log in to review.`
                await sendRoleNotification(['system_admin', 'org_head'], 'KP2 CRM: Member Record Updated', msg)
            } catch (err) {
                console.error('[Members] Admin alert error:', err.message)
            }
        })

        res.json(member)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// DELETE /api/members/:id - Delete member
router.delete('/:id', async (req, res) => {
    try {
        const member = await Member.findByIdAndDelete(req.params.id)
        if (!member) {
            return res.status(404).json({ message: 'Member not found' })
        }

        // Audit log
        AuditLog.create({
            performedBy: req.query._performedBy || 'System',
            performedByRole: req.query._performedByRole || null,
            targetType: member.memberType === 'Congregation' ? 'soul' : 'member',
            targetId: member._id,
            targetName: member.name,
            action: 'delete',
            summary: `${member.name} removed from system`,
            department: member.departments?.[0] || null,
        }).catch(() => {})

        // Notify admins of member deletion
        setImmediate(async () => {
            try {
                const msg = `Member "${member.name}" was deleted from the system. Log in to review.`
                await sendRoleNotification(['system_admin', 'org_head'], 'KP2 CRM: Member Deleted', msg)
            } catch (err) {
                console.error('[Members] Admin delete alert error:', err.message)
            }
        })

        res.json({ message: 'Member deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// PUT /api/members/:id/notification-prefs - Update notification preferences
router.put('/:id/notification-prefs', async (req, res) => {
    try {
        const { sms, email, attendanceAlerts, alertResolutions } = req.body
        const member = await Member.findByIdAndUpdate(
            req.params.id,
            {
                notificationPrefs: {
                    sms:              sms              !== false,
                    email:            email            !== false,
                    attendanceAlerts: attendanceAlerts !== false,
                    alertResolutions: alertResolutions !== false,
                },
            },
            { new: true }
        )
        if (!member) return res.status(404).json({ message: 'Member not found' })
        res.json({ notificationPrefs: member.notificationPrefs })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

module.exports = router
