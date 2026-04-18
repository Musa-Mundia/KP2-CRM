const express = require('express')
const router = express.Router()
const Message = require('../models/Message')

// Roles that see all attendance alerts (not just their own department)
const GLOBAL_ALERT_ROLES = ['nb_leader', 'followup_leader', 'org_head', 'admin_dept', 'system_admin']

// GET /api/messages — filtered by user context
router.get('/', async (req, res) => {
    try {
        const { status, type, userId, userRole, userDepartment, channel } = req.query

        const messages = await Message.find(
            Object.assign({},
                status ? { status } : {},
                type ? { type } : {},
                channel ? { channel } : {},
            )
        ).sort({ createdAt: -1 })

        // Apply visibility filtering based on user context
        const filtered = messages.filter(msg => {
            // Direct messages: only sender or recipient can see
            if (msg.channel === 'direct') {
                if (!userId) return false
                const isSender = msg.senderName === userId // userId is actually userName for now
                const isRecipient = (msg.recipientId && msg.recipientId.toString() === userId) ||
                                    msg.recipientName === userId
                return isSender || isRecipient
            }

            // Attendance alerts: restricted visibility
            if (msg.type === 'attendance_alert') {
                if (!userRole) return true // no role info = show all (backward compat)
                if (userRole === 'system_admin') return true
                if (GLOBAL_ALERT_ROLES.includes(userRole)) return true
                // Department leaders see only their own department's alerts
                if (userRole === 'leader' && userDepartment && msg.department) {
                    return msg.department === userDepartment
                }
                return false
            }

            // General chat and manual messages: visible to all
            return true
        })

        res.json(filtered)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/messages/system-logs — all messages (for admin/org_head), anonymized by default
router.get('/system-logs', async (req, res) => {
    try {
        const { reveal } = req.query
        const messages = await Message.find().sort({ createdAt: -1 })

        if (reveal === 'true') {
            return res.json(messages)
        }

        // Anonymize: redact names
        const anonymized = messages.map(msg => {
            const obj = msg.toObject()
            obj.memberName = 'Anonymized'
            obj.senderName = obj.senderName ? 'Anonymized' : null
            obj.recipientName = obj.recipientName ? 'Anonymized' : null
            obj.email = ''
            obj.phone = ''
            return obj
        })
        res.json(anonymized)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/messages/:id — single message
router.get('/:id', async (req, res) => {
    try {
        const message = await Message.findById(req.params.id)
        if (!message) {
            return res.status(404).json({ message: 'Message not found' })
        }
        res.json(message)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/messages — create message
router.post('/', async (req, res) => {
    try {
        const message = new Message(req.body)
        const savedMessage = await message.save()
        res.status(201).json(savedMessage)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/messages/:id/resolve — resolve a message
router.put('/:id/resolve', async (req, res) => {
    try {
        const { resolvedBy } = req.body
        const message = await Message.findByIdAndUpdate(
            req.params.id,
            {
                status: 'resolved',
                resolvedAt: new Date(),
                resolvedBy: resolvedBy || 'Unknown',
            },
            { new: true }
        )
        if (!message) {
            return res.status(404).json({ message: 'Message not found' })
        }
        res.json(message)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// DELETE /api/messages — bulk delete
router.delete('/', async (req, res) => {
    try {
        const { ids } = req.body
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ message: 'ids array required' })
        }
        const result = await Message.deleteMany({ _id: { $in: ids } })
        res.json({ message: `${result.deletedCount} messages deleted` })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// DELETE /api/messages/:id — delete single
router.delete('/:id', async (req, res) => {
    try {
        const message = await Message.findByIdAndDelete(req.params.id)
        if (!message) {
            return res.status(404).json({ message: 'Message not found' })
        }
        res.json({ message: 'Message deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
