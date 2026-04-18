const mongoose = require('mongoose')

const soulUpdateSchema = new mongoose.Schema({
    soulId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        required: true,
    },
    mentorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        default: null,
    },
    mentorName: {
        type: String,
        default: '',
    },
    // Update content
    content: {
        type: String,
        default: '',
    },
    type: {
        type: String,
        enum: ['note', 'action', 'status_change', 'step_change', 'transfer', 'session'],
        default: 'note',
    },
    category: {
        type: String,
        default: '',
    },
    isPrivate: {
        type: Boolean,
        default: false,
    },
    // Scheduling (for future reminders)
    isScheduled: {
        type: Boolean,
        default: false,
    },
    scheduledFor: {
        type: Date,
        default: null,
    },
    // For status/step changes and transfers
    oldValue: {
        type: String,
        default: null,
    },
    newValue: {
        type: String,
        default: null,
    },
}, { timestamps: true })

soulUpdateSchema.index({ soulId: 1, createdAt: -1 })
soulUpdateSchema.index({ mentorId: 1 })
soulUpdateSchema.index({ type: 1 })
soulUpdateSchema.index({ isScheduled: 1, scheduledFor: 1 })

module.exports = mongoose.model('SoulUpdate', soulUpdateSchema)
