const express = require('express')
const router = express.Router()
const DepartmentRole = require('../models/DepartmentRole')

// GET /api/department-roles — all departments with populated lead/sublead
router.get('/', async (req, res) => {
    try {
        const roles = await DepartmentRole.find()
            .populate('lead', 'name email phone departments')
            .populate('sublead', 'name email phone departments')
            .sort({ department: 1 })
        res.json(roles)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// PUT /api/department-roles/:department — assign lead/sublead
router.put('/:department', async (req, res) => {
    try {
        const { lead, sublead } = req.body
        const update = {}
        if (lead !== undefined) update.lead = lead || null
        if (sublead !== undefined) update.sublead = sublead || null

        const role = await DepartmentRole.findOneAndUpdate(
            { department: req.params.department },
            update,
            { new: true, upsert: true, runValidators: true }
        )
            .populate('lead', 'name email phone departments')
            .populate('sublead', 'name email phone departments')

        res.json(role)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
})

module.exports = router
