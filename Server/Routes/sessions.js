const express = require('express')
const router = express.Router()
const crypto = require('crypto')
const Session = require('../models/Session')

// POST /api/sessions — create a new session
router.post('/', async (req, res) => {
    try {
        const { data, expiresAt } = req.body
        const sessionId = crypto.randomUUID()
        await Session.create({ sessionId, data: JSON.stringify(data), expiresAt })
        res.status(201).json({ sessionId })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/sessions/:id — read session data
router.get('/:id', async (req, res) => {
    try {
        const session = await Session.findOne({ sessionId: req.params.id })
        if (!session) {
            return res.status(404).json({ message: 'Session not found' })
        }
        res.json({ data: JSON.parse(session.data) })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// PUT /api/sessions/:id — update session data
router.put('/:id', async (req, res) => {
    try {
        const { data, expiresAt } = req.body
        const session = await Session.findOneAndUpdate(
            { sessionId: req.params.id },
            { data: JSON.stringify(data), expiresAt },
            { new: true, upsert: true }
        )
        res.json({ sessionId: session.sessionId })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// DELETE /api/sessions/:id — destroy session
router.delete('/:id', async (req, res) => {
    try {
        await Session.deleteOne({ sessionId: req.params.id })
        res.status(204).send()
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
