const mongoose = require('mongoose')
const crypto = require('crypto')

const formIntegrationSchema = new mongoose.Schema({
    name: { type: String, required: true },
    provider: {
        type: String,
        enum: ['google_forms', 'typeform', 'microsoft_forms', 'custom_webhook'],
        required: true,
    },
    formUrl: { type: String, default: '' },
    target: {
        type: String,
        enum: ['new_believers', 'follow_up'],
        required: true,
    },
    webhookToken: {
        type: String,
        unique: true,
        default: () => crypto.randomUUID(),
    },
    status: {
        type: String,
        enum: ['active', 'paused'],
        default: 'active',
    },
    submissionCount: { type: Number, default: 0 },
}, { timestamps: true })

module.exports = mongoose.model('FormIntegration', formIntegrationSchema)
