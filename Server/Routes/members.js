const express = require('express')
const router = express.Router()
const Member = require('../models/Member')

// GET /api/members - Get all members
router.get('/', async (req, res) => {
    try {
        const members = await Member.find().sort({ createdAt: -1 })
        res.json(members)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/members/:id - Get single member
router.get('/:id', async (req, res) => {
    try {
        const member = await Member.findById(req.params.id)
        if (!member) {
            return res.status(404).json({ message: 'Member not found' })
        }
        res.json(member)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/members - Create member
router.post('/', async (req, res) => {
    try {
        const member = new Member(req.body)
        const savedMember = await member.save()
        res.status(201).json(savedMember)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/members/:id - Update member
router.put('/:id', async (req, res) => {
    try {
        const member = await Member.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        if (!member) {
            return res.status(404).json({ message: 'Member not found' })
        }
        res.json(member)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// DELETE /api/members/:id - Delete member
router.delete('/:id', async (req, res) => {
    try {
        const member = await Member.findByIdAndDelete(req.params.id)
        if (!member) {
            return res.status(404).json({ message: 'Member not found' })
        }
        res.json({ message: 'Member deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
