const express = require('express')
const router = express.Router()
const Concern = require('../models/Concern')
const { sendRoleNotification } = require('../Notifications/notifications')

// ── Escalation target mapping ──
function getEscalationTarget(reporterRole, category) {
    // Technical issues always route directly to system_admin
    if (category === 'technical_issue') return 'system_admin'

    const map = {
        nb_member: 'nb_leader',
        followup_member: 'followup_leader',
        nb_leader: 'org_head',
        followup_leader: 'org_head',
        leader: 'org_head',
        admin_dept: 'org_head',
    }
    return map[reporterRole] || 'org_head'
}

// ── Visibility check ──
function canUserSeeConcern(concern, userName, userRole, userDepartment) {
    // system_admin and org_head see ALL concerns
    if (userRole === 'system_admin' || userRole === 'org_head') return true

    // Reporter always sees their own
    if (concern.reportedBy === userName) return true

    // Department leaders see concerns addressed to their role or from their department
    if (['leader', 'nb_leader', 'followup_leader'].includes(userRole)) {
        if (concern.recipientRole === userRole) return true
        if (concern.recipientName === userName) return true
        if (concern.escalatedTo === userRole) return true
        if (userDepartment && concern.reportedByDepartment === userDepartment) return true
    }

    // Members see only their own concerns (handled by reportedBy check above)
    return false
}

// POST /api/concerns — Create a new concern
router.post('/', async (req, res) => {
    try {
        const { memberId, memberName, reportedBy, reportedByRole, reportedByDepartment,
                category, severity, description, isConfidential, recipientRole, recipientName, tags } = req.body

        if (['org_head', 'system_admin'].includes(reportedByRole)) {
            return res.status(403).json({ message: 'This role cannot raise concerns' })
        }

        if (!description?.trim()) {
            return res.status(400).json({ message: 'Description is required' })
        }

        const concern = new Concern({
            memberId,
            memberName,
            reportedBy,
            reportedByRole,
            reportedByDepartment: reportedByDepartment || null,
            recipientRole: recipientRole || getEscalationTarget(reportedByRole, category),
            recipientName: recipientName || null,
            category,
            severity: severity || 'medium',
            description,
            isConfidential: isConfidential || false,
            tags: tags || [],
        })

        const saved = await concern.save()

        setImmediate(async () => {
            try {
                const snippet = description.slice(0, 80)
                await sendRoleNotification(
                    ['system_admin', 'org_head'],
                    'KP2 CRM: New Concern Raised',
                    `A new concern was raised by ${reportedBy}: "${snippet}". Log in to review.`
                )
            } catch (err) { console.error('[Concerns] New concern alert error:', err.message) }
        })

        res.status(201).json(saved)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// GET /api/concerns — List concerns filtered by user visibility
router.get('/', async (req, res) => {
    try {
        const { userName, userRole, userDepartment } = req.query
        const concerns = await Concern.find().sort({ createdAt: -1 })
        const visible = concerns.filter(c => canUserSeeConcern(c, userName, userRole, userDepartment))
        res.json(visible)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/concerns/:id — Single concern
router.get('/:id', async (req, res) => {
    try {
        const concern = await Concern.findById(req.params.id)
        if (!concern) return res.status(404).json({ message: 'Concern not found' })
        res.json(concern)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// PUT /api/concerns/:id — Update concern (status, add note)
router.put('/:id', async (req, res) => {
    try {
        const { status, note } = req.body
        const update = {}

        if (status) update.status = status
        if (note) {
            update.$push = {
                notes: { content: note.content, addedBy: note.addedBy, addedAt: new Date() }
            }
        }

        const concern = await Concern.findByIdAndUpdate(req.params.id, update, { new: true })
        if (!concern) return res.status(404).json({ message: 'Concern not found' })
        res.json(concern)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/concerns/:id/escalate — Escalate concern
router.put('/:id/escalate', async (req, res) => {
    try {
        const { escalatedTo, escalatedBy } = req.body
        const concern = await Concern.findByIdAndUpdate(
            req.params.id,
            {
                status: 'escalated',
                escalatedTo,
                escalatedAt: new Date(),
                $push: {
                    notes: {
                        content: `Escalated to ${escalatedTo} by ${escalatedBy}`,
                        addedBy: escalatedBy,
                        addedAt: new Date(),
                    }
                }
            },
            { new: true }
        )
        if (!concern) return res.status(404).json({ message: 'Concern not found' })

        setImmediate(async () => {
            try {
                const snippet = concern.description?.slice(0, 60) || 'concern'
                await sendRoleNotification(
                    ['system_admin', 'org_head'],
                    'KP2 CRM: Concern Escalated',
                    `Concern "${snippet}" was escalated to ${escalatedTo} by ${escalatedBy}. Log in to review.`
                )
            } catch (err) { console.error('[Concerns] Escalate alert error:', err.message) }
        })

        res.json(concern)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/concerns/:id/resolve — Resolve concern
router.put('/:id/resolve', async (req, res) => {
    try {
        const { resolvedBy, resolution } = req.body
        const concern = await Concern.findByIdAndUpdate(
            req.params.id,
            {
                status: 'resolved',
                resolvedBy,
                resolvedAt: new Date(),
                resolution: resolution || '',
                $push: {
                    notes: {
                        content: `Resolved by ${resolvedBy}${resolution ? ': ' + resolution : ''}`,
                        addedBy: resolvedBy,
                        addedAt: new Date(),
                    }
                }
            },
            { new: true }
        )
        if (!concern) return res.status(404).json({ message: 'Concern not found' })

        setImmediate(async () => {
            try {
                const snippet = concern.description?.slice(0, 60) || 'concern'
                await sendRoleNotification(
                    ['system_admin', 'org_head'],
                    'KP2 CRM: Concern Resolved',
                    `Concern "${snippet}" was resolved by ${resolvedBy}. Log in to review.`
                )
            } catch (err) { console.error('[Concerns] Resolve alert error:', err.message) }
        })

        res.json(concern)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// DELETE /api/concerns/:id — Delete concern (system_admin only)
router.delete('/:id', async (req, res) => {
    try {
        const concern = await Concern.findByIdAndDelete(req.params.id)
        if (!concern) return res.status(404).json({ message: 'Concern not found' })
        res.json({ message: 'Concern deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
