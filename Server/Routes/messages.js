const express = require('express')
const router = express.Router()
const Message = require('../models/Message')

// GET /api/messages - Get all messages
router.get('/', async (req, res) => {
    try {
        const { status, type } = req.query
        const filter = {}
        if (status) filter.status = status
        if (type) filter.type = type

        const messages = await Message.find(filter).sort({ createdAt: -1 })
        res.json(messages)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/messages/:id - Get single message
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

// POST /api/messages - Create message
router.post('/', async (req, res) => {
    try {
        const message = new Message(req.body)
        const savedMessage = await message.save()
        res.status(201).json(savedMessage)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/messages/:id/resolve - Resolve a message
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

// PUT /api/messages/:id/send - Mark message as sent
router.put('/:id/send', async (req, res) => {
    try {
        const message = await Message.findByIdAndUpdate(
            req.params.id,
            { status: 'sent' },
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

// DELETE /api/messages - Bulk delete messages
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

// DELETE /api/messages/:id - Delete single message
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
