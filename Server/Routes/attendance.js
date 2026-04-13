const express = require('express')
const router = express.Router()
const Attendance = require('../models/Attendance')

// GET /api/attendance - Get all attendance records
router.get('/', async (req, res) => {
    try {
        const { weekOf, memberId } = req.query
        const filter = {}
        if (weekOf) filter.weekOf = weekOf
        if (memberId) filter.memberId = memberId

        const records = await Attendance.find(filter).sort({ weekOf: -1 })
        res.json(records)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/attendance/member/:memberId - Get attendance for a specific member
router.get('/member/:memberId', async (req, res) => {
    try {
        const records = await Attendance.find({ memberId: req.params.memberId })
            .sort({ weekOf: -1 })
        res.json(records)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/attendance - Create or update attendance record
router.post('/', async (req, res) => {
    try {
        const { memberId, weekOf, day, present } = req.body

        const record = await Attendance.findOneAndUpdate(
            { memberId, weekOf, day },
            { memberId, weekOf, day, present },
            { upsert: true, new: true, runValidators: true }
        )
        res.status(201).json(record)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/attendance/:id - Update attendance record
router.put('/:id', async (req, res) => {
    try {
        const record = await Attendance.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        if (!record) {
            return res.status(404).json({ message: 'Attendance record not found' })
        }
        res.json(record)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// DELETE /api/attendance/:id - Delete attendance record
router.delete('/:id', async (req, res) => {
    try {
        const record = await Attendance.findByIdAndDelete(req.params.id)
        if (!record) {
            return res.status(404).json({ message: 'Attendance record not found' })
        }
        res.json({ message: 'Attendance record deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/attendance/toggle - Toggle attendance (matches frontend pattern)
router.post('/toggle', async (req, res) => {
    try {
        const { memberId, weekOf, day } = req.body

        const existing = await Attendance.findOne({ memberId, weekOf, day })

        if (existing) {
            existing.present = !existing.present
            await existing.save()
            res.json(existing)
        } else {
            const record = new Attendance({ memberId, weekOf, day, present: true })
            await record.save()
            res.status(201).json(record)
        }
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

module.exports = router
