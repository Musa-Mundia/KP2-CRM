const mongoose = require('mongoose')

const siteNotificationSchema = new mongoose.Schema({
    recipientName: { type: String, index: true },
    recipientRole: { type: String, index: true },
    subject:       { type: String },
    message:       { type: String, required: true },
    type:          { type: String, default: 'general' },
    read:          { type: Boolean, default: false, index: true },
}, { timestamps: true })

module.exports = mongoose.model('SiteNotification', siteNotificationSchema)
