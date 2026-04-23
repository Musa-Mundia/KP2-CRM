const express = require('express')
const router = express.Router()
const FormIntegration = require('../models/FormIntegration')
const Member = require('../models/Member')
const { sendWelcomeSMS } = require('../Notifications/notifications')

const TARGET_TO_DEPARTMENT = {
    new_believers: 'New Believers',
    follow_up: 'Follow Up',
}

// POST /api/webhooks/form-intake/:token
router.post('/form-intake/:token', async (req, res) => {
    try {
        const integration = await FormIntegration.findOne({
            webhookToken: req.params.token,
            status: 'active',
        })
        if (!integration) {
            return res.status(404).json({ message: 'Integration not found or inactive' })
        }

        const { name, phone, email, contactInfo } = req.body
        if (!name || !phone) {
            return res.status(400).json({ message: 'name and phone are required' })
        }

        const department = TARGET_TO_DEPARTMENT[integration.target]

        // Auto-populate contactInfo from phone/email if not explicitly provided
        let contacts = contactInfo
        if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
            contacts = [{ type: 'phone', value: phone }]
            if (email) contacts.push({ type: 'email', value: email })
        }

        const member = new Member({
            name,
            phone,
            email: email || '',
            contactInfo: contacts,
            memberType: 'Congregation',
            departments: [department],
            status: 'Active',
            soulStatus: null,
            journeyStep: null,
            journeyStepStatus: 'not_started',
            assignedMentor: null,
            mentorId: null,
        })

        const saved = await member.save()
        await FormIntegration.findByIdAndUpdate(integration._id, { $inc: { submissionCount: 1 } })

        // Fire-and-forget welcome SMS
        setImmediate(async () => {
            try { await sendWelcomeSMS({ phone: saved.phone, name: saved.name }) }
            catch (err) { console.error('[Webhooks] Welcome SMS error:', err.message) }
        })

        res.status(201).json({ id: saved._id, name: saved.name })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
