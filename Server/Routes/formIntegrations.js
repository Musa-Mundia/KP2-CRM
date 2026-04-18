const express = require('express')
const router = express.Router()
const FormIntegration = require('../models/FormIntegration')

// GET /api/form-integrations
router.get('/', async (req, res) => {
    try {
        const integrations = await FormIntegration.find().sort({ createdAt: -1 })
        const baseUrl = `${req.protocol}://${req.get('host')}`
        const result = integrations.map(doc => ({
            ...doc.toObject(),
            id: doc._id,
            webhookUrl: `${baseUrl}/api/webhooks/form-intake/${doc.webhookToken}`,
        }))
        res.json(result)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/form-integrations
router.post('/', async (req, res) => {
    try {
        const { name, provider, formUrl, target } = req.body
        const integration = new FormIntegration({ name, provider, formUrl, target })
        const saved = await integration.save()
        const baseUrl = `${req.protocol}://${req.get('host')}`
        res.status(201).json({
            ...saved.toObject(),
            id: saved._id,
            webhookUrl: `${baseUrl}/api/webhooks/form-intake/${saved.webhookToken}`,
        })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// DELETE /api/form-integrations/:id
router.delete('/:id', async (req, res) => {
    try {
        await FormIntegration.findByIdAndDelete(req.params.id)
        res.status(204).end()
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
