const router = require('express').Router()
const SiteNotification = require('../models/SiteNotification')

// GET /api/site-notifications?name=X&role=Y  — fetch unread + recent for a user
router.get('/', async (req, res) => {
    try {
        const { name, role } = req.query
        const orClauses = []
        if (name) orClauses.push({ recipientName: name })
        if (role) orClauses.push({ recipientRole: role })
        if (!orClauses.length) return res.json([])

        const notifications = await SiteNotification
            .find({ $or: orClauses })
            .sort({ createdAt: -1 })
            .limit(50)

        res.json(notifications)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// PATCH /api/site-notifications/read-all  — mark all read for a user
router.patch('/read-all', async (req, res) => {
    try {
        const { name, role } = req.body
        const orClauses = []
        if (name) orClauses.push({ recipientName: name })
        if (role) orClauses.push({ recipientRole: role })
        if (!orClauses.length) return res.json({ updated: 0 })

        const result = await SiteNotification.updateMany(
            { read: false, $or: orClauses },
            { read: true }
        )
        res.json({ updated: result.modifiedCount })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// PATCH /api/site-notifications/:id/read  — mark one read
router.patch('/:id/read', async (req, res) => {
    try {
        const n = await SiteNotification.findByIdAndUpdate(
            req.params.id,
            { read: true },
            { new: true }
        )
        if (!n) return res.status(404).json({ message: 'Not found' })
        res.json(n)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// POST /api/site-notifications/test-alert  — Send in-app notification to admin
router.post('/test-alert', async (req, res) => {
    try {
        const subject = 'KP2 CRM: Attendance Alert'
        const message = 'Test alert: John Smith has not attended service in 3+ weeks. Please follow up.'

        const siteNote = await SiteNotification.create({
            recipientRole: 'system_admin',
            subject,
            message,
            type: 'attendance_alert',
        })

        res.json({ siteNotification: siteNote })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

module.exports = router
