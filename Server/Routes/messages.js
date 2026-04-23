const express = require('express')
const router = express.Router()
const Message = require('../models/Message')
const SoulUpdate = require('../models/SoulUpdate')
const AuditLog = require('../models/AuditLog')
const Member = require('../models/Member')
const { sendManualMessageNotification, sendConcernNotification, sendNewAlertNotification, sendAlertResolutionNotification } = require('../Notifications/notifications')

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

// GET /api/messages/system-logs — unified logs: messages + soul updates + audit logs
router.get('/system-logs', async (req, res) => {
    try {
        const { reveal, source } = req.query

        const results = []

        // Fetch all three sources in parallel (unless filtered to one)
        const shouldFetch = (s) => !source || source === 'all' || source === s

        const [messages, soulUpdates, auditLogs] = await Promise.all([
            shouldFetch('messages') ? Message.find().sort({ createdAt: -1 }).limit(500) : [],
            shouldFetch('soul_updates') ? SoulUpdate.find().sort({ createdAt: -1 }).limit(500) : [],
            shouldFetch('audit_logs') ? AuditLog.find().sort({ createdAt: -1 }).limit(500) : [],
        ])

        // Resolve soul names for SoulUpdates
        const soulIds = [...new Set(soulUpdates.map(u => u.soulId?.toString()).filter(Boolean))]
        const souls = soulIds.length > 0
            ? await Member.find({ _id: { $in: soulIds } }).select('name departments memberType')
            : []
        const soulMap = {}
        for (const s of souls) soulMap[s._id.toString()] = s

        // Normalize Messages
        for (const msg of messages) {
            const obj = msg.toObject()
            if (reveal !== 'true') {
                obj.memberName = 'Anonymized'
                obj.senderName = obj.senderName ? 'Anonymized' : null
                obj.recipientName = obj.recipientName ? 'Anonymized' : null
                obj.email = ''
                obj.phone = ''
            }
            results.push({
                _id: obj._id,
                logSource: 'message',
                type: obj.type,
                message: obj.message,
                memberName: obj.memberName,
                senderName: obj.senderName,
                recipientName: obj.recipientName,
                department: obj.department,
                status: obj.status,
                email: obj.email,
                phone: obj.phone,
                resolvedBy: obj.resolvedBy,
                resolvedAt: obj.resolvedAt,
                createdAt: obj.createdAt,
                updatedAt: obj.updatedAt,
            })
        }

        // Normalize SoulUpdates
        for (const update of soulUpdates) {
            const obj = update.toObject()
            const soul = soulMap[obj.soulId?.toString()]
            const soulName = reveal === 'true' ? (soul?.name || 'Unknown Soul') : 'Anonymized'
            const mentorDisplay = reveal === 'true' ? (obj.mentorName || null) : (obj.mentorName ? 'Anonymized' : null)
            results.push({
                _id: obj._id,
                logSource: 'soul_update',
                type: obj.type,
                message: obj.content,
                memberName: soulName,
                senderName: mentorDisplay,
                recipientName: null,
                department: soul?.departments?.[0] || null,
                status: null,
                oldValue: obj.oldValue,
                newValue: obj.newValue,
                createdAt: obj.createdAt,
                updatedAt: obj.updatedAt,
            })
        }

        // Normalize AuditLogs
        for (const log of auditLogs) {
            const obj = log.toObject()
            const displayName = reveal === 'true' ? obj.targetName : 'Anonymized'
            const performer = reveal === 'true' ? obj.performedBy : 'Anonymized'
            results.push({
                _id: obj._id,
                logSource: 'audit',
                type: `${obj.targetType}_${obj.action}`,
                message: obj.summary,
                memberName: displayName,
                senderName: performer,
                recipientName: null,
                department: obj.department,
                status: null,
                changes: obj.changes,
                action: obj.action,
                targetType: obj.targetType,
                createdAt: obj.createdAt,
                updatedAt: obj.updatedAt,
            })
        }

        // Sort all by createdAt descending
        results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

        res.json(results)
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

        // Fire-and-forget AWS notifications — must not block the HTTP response
        setImmediate(async () => {
            try {
                if (savedMessage.type === 'attendance_alert') {
                    await sendNewAlertNotification(savedMessage)
                } else if (savedMessage.type === 'manual') {
                    await sendManualMessageNotification(
                        { name: savedMessage.memberName, phone: savedMessage.phone || '', email: savedMessage.email || '' },
                        savedMessage.message
                    )
                } else if (savedMessage.type === 'concern_notification') {
                    await sendConcernNotification({
                        email:         savedMessage.email || '',
                        recipientName: savedMessage.recipientName || '',
                        message:       savedMessage.message,
                        memberName:    savedMessage.memberName,
                    })
                }
                // general_chat, leader_direct, update_reminder — in-app only
            } catch (notifyErr) {
                console.error('[Messages] Notification dispatch error:', notifyErr.message)
            }
        })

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

        if (message.type === 'attendance_alert') {
            setImmediate(() => sendAlertResolutionNotification(message, resolvedBy || 'Unknown'))
        }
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
