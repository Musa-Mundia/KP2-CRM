const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
    memberId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        required: true,
    },
    memberName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        default: '',
    },
    phone: {
        type: String,
        default: '',
    },
    message: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ['attendance_alert', 'manual'],
        default: 'manual',
    },
    status: {
        type: String,
        enum: ['pending', 'resolved', 'sent'],
        default: 'pending',
    },
    resolvedAt: {
        type: Date,
        default: null,
    },
    resolvedBy: {
        type: String,
        default: null,
    },
}, { timestamps: true })

messageSchema.index({ memberId: 1 })
messageSchema.index({ status: 1 })
messageSchema.index({ type: 1 })

module.exports = mongoose.model('Message', messageSchema)