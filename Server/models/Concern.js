const mongoose = require('mongoose')

const concernNoteSchema = new mongoose.Schema({
    content: { type: String, required: true },
    addedBy: { type: String, required: true },
    addedAt: { type: Date, default: Date.now },
})

const concernSchema = new mongoose.Schema({
    memberId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        default: null,
    },
    memberName: { type: String, default: null },
    memberDepartments: [{ type: String }],
    reportedBy: { type: String, required: true },
    reportedByRole: { type: String, required: true },
    reportedByDepartment: { type: String, default: null },
    recipientRole: { type: String, required: true },
    recipientName: { type: String, default: null },
    category: {
        type: String,
        enum: ['general_inquiry', 'safeguarding', 'technical_issue'],
        required: true,
    },
    tags: [{ type: String }],
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium',
    },
    description: { type: String, required: true },
    status: {
        type: String,
        enum: ['open', 'under_review', 'resolved', 'escalated'],
        default: 'open',
    },
    isConfidential: { type: Boolean, default: false },
    escalatedTo: { type: String, default: null },
    escalatedAt: { type: Date, default: null },
    resolvedBy: { type: String, default: null },
    resolvedAt: { type: Date, default: null },
    resolution: { type: String, default: null },
    notes: [concernNoteSchema],
    notifiedRoles: [{ type: String }],
}, { timestamps: true })

concernSchema.index({ memberId: 1 })
concernSchema.index({ status: 1 })
concernSchema.index({ reportedBy: 1 })
concernSchema.index({ recipientRole: 1 })
concernSchema.index({ category: 1 })
concernSchema.index({ isConfidential: 1 })

module.exports = mongoose.model('Concern', concernSchema)
