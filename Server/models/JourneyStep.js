const mongoose = require('mongoose')

const journeyStepSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
    label: {
        type: String,
        required: true,
    },
    order: {
        type: Number,
        required: true,
    },
    department: {
        type: String,
        enum: ['New Believers', 'Follow Up', 'both'],
        default: 'both',
    },
    notificationsEnabled: {
        type: Boolean,
        default: true,
    },
    dueDaysAfterPrevious: {
        type: Number,
        default: 7,
    },
}, { timestamps: true })

journeyStepSchema.index({ order: 1 })
journeyStepSchema.index({ department: 1 })

module.exports = mongoose.model('JourneyStep', journeyStepSchema)
