const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
    memberId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        default: null,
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
        enum: ['attendance_alert', 'manual', 'leader_direct', 'general_chat', 'update_reminder', 'concern_notification'],
        default: 'manual',
    },
    channel: {
        type: String,
        enum: ['general', 'direct'],
        default: 'general',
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
    senderName: {
        type: String,
        default: null,
    },
    senderDepartment: {
        type: String,
        default: null,
    },
    recipientRole: {
        type: String,
        default: null,
    },
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        default: null,
    },
    recipientName: {
        type: String,
        default: null,
    },
    department: {
        type: String,
        default: null,
    },
}, { timestamps: true })

messageSchema.index({ memberId: 1 })
messageSchema.index({ status: 1 })
messageSchema.index({ type: 1 })
messageSchema.index({ channel: 1 })
messageSchema.index({ recipientId: 1 })

module.exports = mongoose.model('Message', messageSchema)