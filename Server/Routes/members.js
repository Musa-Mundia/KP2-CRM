const express = require('express')
const router = express.Router()
const Member = require('../models/Member')
const AuditLog = require('../models/AuditLog')

// Fields to track for audit diffs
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
    return changes
}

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

        res.json({ message: 'Member deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
