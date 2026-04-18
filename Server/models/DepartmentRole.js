const mongoose = require('mongoose')

const departmentRoleSchema = new mongoose.Schema({
    department: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    lead: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        default: null,
    },
    sublead: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        default: null,
    },
}, { timestamps: true })

module.exports = mongoose.model('DepartmentRole', departmentRoleSchema)
