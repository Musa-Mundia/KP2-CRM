const mongoose = require('mongoose')

const sessionSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    userName: {
        type: String,
        index: true,
    },
    data: {
        type: String,
        required: true,
    },
    expiresAt: {
        type: Date,
        index: { expires: 0 },
    },
}, {
    timestamps: true,
})

module.exports = mongoose.model('Session', sessionSchema)
