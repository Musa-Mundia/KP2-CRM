const express = require('express')
const router = express.Router()
const Register = require('../models/Register')

// GET /api/registers - Get all registers
router.get('/', async (req, res) => {
    try {
        const registers = await Register.find()
            .populate('memberIds', 'name phone email')
            .sort({ date: -1 })
        res.json(registers)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/registers/:id - Get single register
router.get('/:id', async (req, res) => {
    try {
        const register = await Register.findById(req.params.id)
            .populate('memberIds', 'name phone email')
        if (!register) {
            return res.status(404).json({ message: 'Register not found' })
        }
        res.json(register)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/registers - Create register
router.post('/', async (req, res) => {
    try {
        const register = new Register(req.body)
        const savedRegister = await register.save()
        res.status(201).json(savedRegister)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/registers/:id - Update register
router.put('/:id', async (req, res) => {
    try {
        const register = await Register.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        if (!register) {
            return res.status(404).json({ message: 'Register not found' })
        }
        res.json(register)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// DELETE /api/registers/:id - Delete register
router.delete('/:id', async (req, res) => {
    try {
        const register = await Register.findByIdAndDelete(req.params.id)
        if (!register) {
            return res.status(404).json({ message: 'Register not found' })
        }
        res.json({ message: 'Register deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/registers/:id/members - Add member to register
router.post('/:id/members', async (req, res) => {
    try {
        const { memberId } = req.body
        const register = await Register.findById(req.params.id)

        if (!register) {
            return res.status(404).json({ message: 'Register not found' })
        }

        if (!register.memberIds.includes(memberId)) {
            register.memberIds.push(memberId)
            await register.save()
        }

        res.json(register)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// DELETE /api/registers/:id/members/:memberId - Remove member from register
router.delete('/:id/members/:memberId', async (req, res) => {
    try {
        const register = await Register.findById(req.params.id)

        if (!register) {
            return res.status(404).json({ message: 'Register not found' })
        }

        register.memberIds = register.memberIds.filter(
            id => id.toString() !== req.params.memberId
        )
        await register.save()

        res.json(register)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
