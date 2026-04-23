const express = require('express')
const router = express.Router()
const Member = require('../models/Member')
const SoulUpdate = require('../models/SoulUpdate')
const Attendance = require('../models/Attendance')
const { sendSoulUpdateAlert } = require('../Notifications/notifications')

// GET /api/souls/journey-stats - Get counts per step/status for People Flow
router.get('/journey-stats', async (req, res) => {
    try {
        const { department } = req.query

        // Build filter for souls (Congregation members in NB or FU)
        const filter = {
            memberType: 'Congregation',
            departments: { $in: ['New Believers', 'Follow Up'] }
        }
        if (department) {
            filter.departments = department
        }

        const souls = await Member.find(filter)

        // Define steps
        const steps = [
            { name: 'mentor_assignment', label: 'Mentor Assignment' },
            { name: 'first_class', label: 'First Class' },
            { name: 'second_class', label: 'Second Class' },
            { name: 'third_class', label: 'Third Class' },
            { name: 'fourth_class', label: 'Fourth Class' },
            { name: 'completed', label: 'Completed' },
        ]

        // Count souls per step/status
        const result = steps.map(step => {
            const soulsAtStep = souls.filter(s => s.journeyStep === step.name)
            return {
                name: step.name,
                label: step.label,
                counts: {
                    not_started: soulsAtStep.filter(s => s.journeyStepStatus === 'not_started').length,
                    pending: soulsAtStep.filter(s => s.journeyStepStatus === 'pending').length,
                    in_progress: soulsAtStep.filter(s => s.journeyStepStatus === 'in_progress').length,
                    completed: soulsAtStep.filter(s => s.journeyStepStatus === 'completed').length,
                },
                total: soulsAtStep.length,
            }
        })

        // Add unassigned souls (no journeyStep set or null)
        const unassigned = souls.filter(s => !s.journeyStep)
        result.unshift({
            name: 'unassigned',
            label: 'Unassigned',
            counts: {
                not_started: unassigned.length,
                pending: 0,
                in_progress: 0,
                completed: 0,
            },
            total: unassigned.length,
        })

        res.json({ steps: result, totalSouls: souls.length })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET /api/souls/:id/details - Get full soul info + attendance + updates
router.get('/:id/details', async (req, res) => {
    try {
        const soul = await Member.findById(req.params.id)
        if (!soul) {
            return res.status(404).json({ message: 'Soul not found' })
        }

        // Get mentor name if mentorId is set
        let mentorName = soul.assignedMentor || null
        if (soul.mentorId) {
            const mentor = await Member.findById(soul.mentorId)
            if (mentor) mentorName = mentor.name
        }

        // Get attendance records (last 6 weeks)
        const sixWeeksAgo = new Date()
        sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 42)
        const attendanceRecords = await Attendance.find({
            memberId: soul._id,
            createdAt: { $gte: sixWeeksAgo }
        }).sort({ weekOf: -1, day: 1 })

        const presentCount = attendanceRecords.filter(r => r.present).length
        const totalCount = attendanceRecords.length
        const attendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0

        // Get updates (notes, status changes, etc.)
        const updates = await SoulUpdate.find({ soulId: soul._id })
            .sort({ createdAt: -1 })
            .limit(50)

        // Compute steps completed
        const stepOrder = ['mentor_assignment', 'first_class', 'second_class', 'third_class', 'fourth_class', 'completed']
        const currentStepIndex = stepOrder.indexOf(soul.journeyStep)
        const stepsCompleted = currentStepIndex > 0 ? stepOrder.slice(0, currentStepIndex) : []

        // Determine if can transfer (bidirectional NB <-> FU)
        const isInNB = soul.departments?.includes('New Believers')
        const isInFU = soul.departments?.includes('Follow Up')
        const canTransfer = isInNB || isInFU

        res.json({
            soul: {
                ...soul.toObject(),
                id: soul._id,
                mentorName,
            },
            journey: {
                currentStep: soul.journeyStep,
                stepStatus: soul.journeyStepStatus,
                stepsCompleted,
                startedAt: soul.journeyStartedAt,
            },
            attendance: {
                present: presentCount,
                total: totalCount,
                rate: attendanceRate,
                records: attendanceRecords,
            },
            updates,
            canTransfer,
            transferHalted: !!soul.transferHaltedBy,
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// POST /api/souls/:id/updates - Add note/update
router.post('/:id/updates', async (req, res) => {
    try {
        const soul = await Member.findById(req.params.id)
        if (!soul) {
            return res.status(404).json({ message: 'Soul not found' })
        }

        const update = new SoulUpdate({
            soulId: soul._id,
            mentorId: req.body.mentorId || null,
            mentorName: req.body.mentorName || '',
            content: req.body.content,
            type: req.body.type || 'note',
            category: req.body.category || '',
            isPrivate: req.body.isPrivate || false,
            isScheduled: req.body.isScheduled || false,
            scheduledFor: req.body.scheduledFor || null,
        })

        const savedUpdate = await update.save()
        res.status(201).json(savedUpdate)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/souls/:id/status - Change soulStatus
router.put('/:id/status', async (req, res) => {
    try {
        const { soulStatus, mentorId, mentorName } = req.body
        const soul = await Member.findById(req.params.id)
        if (!soul) {
            return res.status(404).json({ message: 'Soul not found' })
        }

        const oldStatus = soul.soulStatus

        // Update soul
        soul.soulStatus = soulStatus
        soul.lastStatusChange = new Date()

        // If changing to unreceptive, reset transfer halt
        if (soulStatus === 'unreceptive') {
            soul.transferHaltedBy = null
            soul.transferHaltedAt = null
        }

        await soul.save()

        // Create status change update
        const update = new SoulUpdate({
            soulId: soul._id,
            mentorId: mentorId || null,
            mentorName: mentorName || '',
            content: `Status changed from ${oldStatus || 'none'} to ${soulStatus}`,
            type: 'status_change',
            oldValue: oldStatus,
            newValue: soulStatus,
        })
        await update.save()

        setImmediate(async () => {
            try {
                await sendSoulUpdateAlert({
                    soul, updateType: 'status_change',
                    changedBy: mentorName || 'unknown',
                    oldValue: oldStatus, newValue: soulStatus,
                })
            } catch (err) { console.error('[Souls] Status alert error:', err.message) }
        })

        res.json(soul)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/souls/:id/journey - Advance journey step or change step status
router.put('/:id/journey', async (req, res) => {
    try {
        const { journeyStep, journeyStepStatus, mentorId, mentorName } = req.body
        const soul = await Member.findById(req.params.id)
        if (!soul) {
            return res.status(404).json({ message: 'Soul not found' })
        }

        const oldStep = soul.journeyStep
        const oldStepStatus = soul.journeyStepStatus

        // Update journey
        if (journeyStep !== undefined) {
            soul.journeyStep = journeyStep
            if (!soul.journeyStartedAt) {
                soul.journeyStartedAt = new Date()
            }
        }
        if (journeyStepStatus !== undefined) {
            soul.journeyStepStatus = journeyStepStatus
        }
        if (req.body.assignedMentor !== undefined) {
            soul.assignedMentor = req.body.assignedMentor
        }
        if (req.body.mentorId !== undefined) {
            soul.mentorId = req.body.mentorId
        }

        await soul.save()

        // Create step change update
        const changes = []
        if (journeyStep !== undefined && journeyStep !== oldStep) {
            changes.push(`step changed from ${oldStep || 'none'} to ${journeyStep}`)
        }
        if (journeyStepStatus !== undefined && journeyStepStatus !== oldStepStatus) {
            changes.push(`status changed to ${journeyStepStatus}`)
        }

        if (changes.length > 0) {
            const update = new SoulUpdate({
                soulId: soul._id,
                mentorId: mentorId || null,
                mentorName: mentorName || '',
                content: `Journey ${changes.join(', ')}`,
                type: 'step_change',
                oldValue: oldStep,
                newValue: journeyStep,
            })
            await update.save()

            setImmediate(async () => {
                try {
                    await sendSoulUpdateAlert({
                        soul, updateType: 'step_change',
                        changedBy: mentorName || 'unknown',
                        oldValue: oldStep, newValue: journeyStep,
                    })
                } catch (err) { console.error('[Souls] Journey alert error:', err.message) }
            })
        }

        res.json(soul)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// POST /api/souls/:id/transfer - Manual transfer NB↔FU
router.post('/:id/transfer', async (req, res) => {
    try {
        const { targetDepartment, mentorId, mentorName } = req.body
        const soul = await Member.findById(req.params.id)
        if (!soul) {
            return res.status(404).json({ message: 'Soul not found' })
        }

        // Validate target department
        if (!['New Believers', 'Follow Up'].includes(targetDepartment)) {
            return res.status(400).json({ message: 'Invalid target department' })
        }

        const oldDepartments = [...soul.departments]

        // Remove old NB/FU and add new
        soul.departments = soul.departments.filter(d => d !== 'New Believers' && d !== 'Follow Up')
        soul.departments.push(targetDepartment)

        // Reset transfer halt
        soul.transferHaltedBy = null
        soul.transferHaltedAt = null

        await soul.save()

        // Create transfer update
        const fromDept = oldDepartments.includes('New Believers') ? 'New Believers' : 'Follow Up'
        const update = new SoulUpdate({
            soulId: soul._id,
            mentorId: mentorId || null,
            mentorName: mentorName || '',
            content: `Transferred from ${fromDept} to ${targetDepartment}`,
            type: 'transfer',
            oldValue: fromDept,
            newValue: targetDepartment,
        })
        await update.save()

        setImmediate(async () => {
            try {
                await sendSoulUpdateAlert({
                    soul, updateType: 'transfer',
                    changedBy: mentorName || 'unknown',
                    oldValue: fromDept, newValue: targetDepartment,
                })
            } catch (err) { console.error('[Souls] Transfer alert error:', err.message) }
        })

        res.json(soul)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// PUT /api/souls/:id/halt-transfer - Halt/resume auto-transfer
router.put('/:id/halt-transfer', async (req, res) => {
    try {
        const { haltedBy } = req.body // 'member', 'leader', or null to resume
        const soul = await Member.findById(req.params.id)
        if (!soul) {
            return res.status(404).json({ message: 'Soul not found' })
        }

        soul.transferHaltedBy = haltedBy || null
        soul.transferHaltedAt = haltedBy ? new Date() : null

        await soul.save()

        res.json(soul)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

// GET /api/souls/:id/updates - Get updates for a soul
router.get('/:id/updates', async (req, res) => {
    try {
        const { type, limit = 50 } = req.query
        const filter = { soulId: req.params.id }
        if (type) filter.type = type

        const updates = await SoulUpdate.find(filter)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))

        res.json(updates)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
