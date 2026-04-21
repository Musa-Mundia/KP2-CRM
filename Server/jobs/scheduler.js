/**
 * Job scheduler
 * Uses node-cron to schedule recurring tasks.
 *
 * Schedules:
 * - Auto-transfer: Sunday 11:59 PM (weekly)
 * - Update reminders: Monday 9 AM and Friday 9 AM
 */

const cron = require('node-cron')
const autoTransfer = require('./autoTransfer')
const updateReminders = require('./updateReminders')
const inactivityCheck = require('./inactivityCheck')
const soulPriorityCheck = require('./soulPriorityCheck')

function init() {
    console.log('[Scheduler] Initializing job scheduler...')

    // Auto-transfer: Sunday 11:59 PM
    // Cron: minute hour day-of-month month day-of-week
    cron.schedule('59 23 * * 0', () => {
        console.log('[Scheduler] Running auto-transfer job (Sunday 11:59 PM)')
        autoTransfer.run()
    })

    // Update reminders: Monday 9 AM
    cron.schedule('0 9 * * 1', () => {
        console.log('[Scheduler] Running update reminders job (Monday 9 AM)')
        updateReminders.run()
    })

    // Update reminders: Friday 9 AM
    cron.schedule('0 9 * * 5', () => {
        console.log('[Scheduler] Running update reminders job (Friday 9 AM)')
        updateReminders.run()
    })

    // Soul priority check: Wednesday 9 AM
    cron.schedule('0 9 * * 3', () => {
        console.log('[Scheduler] Running soul priority check (Wednesday 9 AM)')
        soulPriorityCheck.run()
    })

    // Inactivity check: Sunday 11:50 PM (before auto-transfer at 11:59)
    cron.schedule('50 23 * * 0', () => {
        console.log('[Scheduler] Running inactivity check (Sunday 11:50 PM)')
        inactivityCheck.run()
    })

    console.log('[Scheduler] Jobs scheduled:')
    console.log('  - Auto-transfer: Sunday 11:59 PM')
    console.log('  - Update reminders: Monday 9 AM, Friday 9 AM')
    console.log('  - Soul priority check: Wednesday 9 AM')
    console.log('  - Inactivity check: Sunday 11:50 PM')

    // For testing: expose manual trigger functions
    return {
        runAutoTransfer: autoTransfer.run,
        runUpdateReminders: updateReminders.run,
        runInactivityCheck: inactivityCheck.run,
        runSoulPriorityCheck: soulPriorityCheck.run,
    }
}

module.exports = { init }
