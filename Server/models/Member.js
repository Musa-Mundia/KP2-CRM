const mongoose = require('mongoose')

const memberSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    memberType: {
        type: String,
        enum: ['Serving', 'Congregation'],
        default: 'Congregation',
    },
    phone: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: '',
    },
    departments: {
        type: [String],
        default: [],
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active',
    },
    lastAttendance: {
        type: String,
        default: null,
    },
    category: {
        type: String,
        enum: ['normal', 'university', 'coreTeam', 'children'],
        default: 'normal',
    },
    assignedMentor: {
        type: String,
        default: null,
    },
    // Soul-specific fields (for Congregation members in NB/FU departments)
    soulStatus: {
        type: String,
        enum: ['receptive', 'unreceptive', 'established', null],
        default: null,
    },
    lastStatusChange: {
        type: Date,
        default: null,
    },
    mentorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        default: null,
    },
    transferHaltedBy: {
        type: String,
        enum: ['member', 'leader', null],
        default: null,
    },
    transferHaltedAt: {
        type: Date,
        default: null,
    },
    // People Flow journey tracking
    journeyStep: {
        type: String,
        enum: ['mentor_assignment', 'first_class', 'second_class', 'third_class', 'fourth_class', 'completed', null],
        default: null,
    },
    journeyStepStatus: {
        type: String,
        enum: ['not_started', 'pending', 'in_progress', 'completed'],
        default: 'not_started',
    },
    journeyStartedAt: {
        type: Date,
        default: null,
    },
    // Notes about this member (general observations, follow-up records, etc.)
    notes: [{
        content: { type: String, required: true },
        type: { type: String, enum: ['note', 'action', 'status_change', 'concern'], default: 'note' },
        createdBy: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
    }],
}, { timestamps: true })

memberSchema.index({ email: 1 }, { sparse: true })
memberSchema.index({ phone: 1 })
memberSchema.index({ departments: 1 })
memberSchema.index({ category: 1, status: 1 })
memberSchema.index({ assignedMentor: 1 })
memberSchema.index({ soulStatus: 1, lastStatusChange: 1 })
memberSchema.index({ journeyStep: 1, journeyStepStatus: 1 })
memberSchema.index({ mentorId: 1 })

module.exports = mongoose.model('Member', memberSchema)
