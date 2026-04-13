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
}, { timestamps: true })

memberSchema.index({ email: 1 }, { sparse: true })
memberSchema.index({ phone: 1 })
memberSchema.index({ departments: 1 })
memberSchema.index({ category: 1, status: 1 })
memberSchema.index({ assignedMentor: 1 })

module.exports = mongoose.model('Member', memberSchema)
