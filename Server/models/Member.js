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
        required: false,
        trim: true,
        default: '',
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: '',
    },
    contactInfo: [{
        type: { type: String, enum: ['phone', 'email', 'whatsapp', 'instagram', 'facebook', 'twitter', 'tiktok', 'telegram', 'linkedin', 'snapchat', 'other'], required: true },
        value: { type: String, required: true, trim: true },
        label: { type: String, default: '' },
    }],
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
    // Platform role (set when this member is assigned a system role)
    platformRole: {
        type: String,
        enum: ['system_admin', 'org_head', 'leader', 'nb_leader', 'followup_leader',
               'nb_member', 'followup_member', 'admin_dept', null],
        default: null,
    },
    // Notification delivery preferences
    notificationPrefs: {
        sms:               { type: Boolean, default: true },
        email:             { type: Boolean, default: true },
        attendanceAlerts:  { type: Boolean, default: true }, // new attendance alert created
        alertResolutions:  { type: Boolean, default: true }, // alert resolved by someone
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
memberSchema.index({ platformRole: 1 })

module.exports = mongoose.model('Member', memberSchema)
