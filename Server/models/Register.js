const mongoose = require('mongoose')

const registerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    serviceDay: {
        type: String,
        enum: ['Wednesday', 'Sunday'],
        required: true,
    },
    date: {
        type: String,
        required: true,
    },
    memberIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
    }],
}, { timestamps: true })

registerSchema.index({ date: 1 })
registerSchema.index({ serviceDay: 1 })

module.exports = mongoose.model('Register', registerSchema)
