const mongoose = require('mongoose')

const auditLogSchema = new mongoose.Schema({
    // Who made the change
    performedBy: { type: String, required: true },
    performedByRole: { type: String, default: null },

    // What was changed
    targetType: {
        type: String,
        enum: ['member', 'soul', 'attendance', 'concern'],
        required: true,
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        default: null,
    },
    targetName: { type: String, default: '' },

    // The action
    action: {
        type: String,
        enum: ['create', 'update', 'delete', 'note_added'],
        required: true,
    },

    // Human-readable summary
    summary: { type: String, required: true },

    // What fields changed (for updates)
    changes: [{
        field: String,
        oldValue: mongoose.Schema.Types.Mixed,
        newValue: mongoose.Schema.Types.Mixed,
    }],

    // Extra context
    department: { type: String, default: null },
}, { timestamps: true })

auditLogSchema.index({ targetType: 1, createdAt: -1 })
auditLogSchema.index({ targetId: 1 })
auditLogSchema.index({ performedBy: 1 })
auditLogSchema.index({ createdAt: -1 })

module.exports = mongoose.model('AuditLog', auditLogSchema)
