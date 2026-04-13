const mongoose = require('mongoose')

const attendanceSchema = new mongoose.Schema({
    memberId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        required: true,
    },
    weekOf: {
        type: String,
        required: true,
    },
    day: {
        type: String,
        enum: ['Wednesday', 'Sunday'],
        required: true,
    },
    present: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true })

attendanceSchema.index({ memberId: 1, weekOf: 1, day: 1 }, { unique: true })
attendanceSchema.index({ weekOf: 1 })

module.exports = mongoose.model('Attendance', attendanceSchema)
