/**
 * Notification service — Twilio SMS 
 * All calls are fire-and-forget: errors are logged but never thrown to callers.
 *
 * Core exports (used by existing jobs):
 *   sendSMS(phone, message)
 *   sendNotification(recipient, subject, message)
 *
 * Domain helpers (used by routes and jobs):
 *   sendAttendanceAlert(member, messageText)
 *   sendManualMessageNotification(member, messageText)
 *   sendConcernNotification({ email, recipientName, message, memberName })
 *   sendWelcomeSMS(member)
 *   sendRoleNotification(roles[], subject, message)
 *   sendSoulUpdateAlert({ soul, updateType, changedBy, newValue, oldValue })
 *   sendInactivityAlert(leader, souls[])
 *   sendSoulPriorityAlert(mentor, soul, reason)
 */

const ADMIN_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || null

//  Twilio client (only initialised when credentials are present) 

const TWILIO_ACCOUNT_SID  = process.env.TWILIO_ACCOUNT_SID
const TWILIO_AUTH_TOKEN   = process.env.TWILIO_AUTH_TOKEN
const TWILIO_FROM_NUMBER  = process.env.TWILIO_FROM_NUMBER

function getTwilioClient() {
    if (
        !TWILIO_ACCOUNT_SID || TWILIO_ACCOUNT_SID === 'ACCOUNT_SID' ||
        !TWILIO_AUTH_TOKEN  || TWILIO_AUTH_TOKEN  === 'AUTH_TOKEN'  ||
        !TWILIO_FROM_NUMBER
    ) {
        return null
    }
    return require('twilio')(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
}

// Phone number normalisation 

function normalisePhone(raw) {
    if (!raw || typeof raw !== 'string') return null
    const stripped = raw.replace(/[\s\-().]/g, '')

    if (/^\+[1-9]\d{6,14}$/.test(stripped)) return stripped

    // UK local (i.e. 07xxx → +44)
    if (/^0[1-9]\d{8,9}$/.test(stripped)) return '+44' + stripped.slice(1)

    console.warn(`[Notifications] Cannot normalise phone to E.164: "${raw}"`)
    return null
}

// Core transport functions 

async function sendSMS(phone, message) {
    const e164 = normalisePhone(phone)
    if (!e164) {
        console.warn(`[Twilio] Cannot send SMS — invalid phone: "${phone}"`)
        return { success: false, error: 'invalid_phone' }
    }

    const client = getTwilioClient()
    if (!client) {
        console.log(`[Twilio] SMS suppressed (credentials not configured) → ${e164}: "${message}"`)
        return { success: false, suppressed: true }
    }

    try {
        const result = await client.messages.create({
            body: message,
            from: TWILIO_FROM_NUMBER,
            to: e164,
        })
        console.log(`[Twilio] SMS sent → ${e164} (SID: ${result.sid})`)
        return { success: true, sid: result.sid }
    } catch (err) {
        console.error(`[Twilio] SMS failed → ${e164}: ${err.message}`)
        return { success: false, error: err.message }
    }
}

// Site notification (in-app bell) — only created for users with an active Cognito session

async function createSiteNotification({ recipientName, recipientRole, subject, message, type = 'general' }) {
    try {
        // If targeting a specific user by name, only deliver if they have logged in via Cognito
        if (recipientName) {
            const Session = require('../models/Session')
            const hasSession = await Session.exists({
                userName: recipientName,
                expiresAt: { $gt: new Date() },
            })
            if (!hasSession) {
                console.log(`[Notifications] Skipped — "${recipientName}" has no active session`)
                return null
            }
        }
        const SiteNotification = require('../models/SiteNotification')
        return await SiteNotification.create({ recipientName, recipientRole, subject, message, type })
    } catch (err) {
        console.error('[Notifications] createSiteNotification error:', err.message)
        return null
    }
}

// In-app only — SMS disabled; notifications go to logged-in users via site notifications
async function sendNotification(recipient, subject, message, type = 'general') {
    const site = await createSiteNotification({
        recipientName: recipient.name,
        subject,
        message,
        type,
    })

    return { sms: { success: false, suppressed: true }, site }
}

//  Role-based broadcast 

function getMember() { return require('../models/Member') }

async function sendRoleNotification(roles, subject, message) {
    try {
        const Member = getMember()
        const targets = await Member.find({ platformRole: { $in: roles }, status: 'Active' })
            .select('name email phone notificationPrefs')
        await Promise.allSettled(
            targets.map(t => sendNotification(t, subject, message))
        )
    } catch (err) {
        console.error('[Notifications] sendRoleNotification error:', err.message)
    }
}

//  Soul update alert (mentor + dept leader) 

async function sendSoulUpdateAlert({ soul, updateType, changedBy, newValue, oldValue }) {
    try {
        const Member = getMember()
        const DepartmentRole = require('../models/DepartmentRole')

        const promises = []

        if (soul.mentorId) {
            const mentor = await Member.findById(soul.mentorId)
                .select('name email phone notificationPrefs')
            if (mentor) {
                const subject = `KP2 CRM: Soul Update — ${soul.name}`
                const msg = buildSoulUpdateMessage(soul.name, updateType, oldValue, newValue, changedBy)
                promises.push(sendNotification(mentor, subject, msg))
            }
        }

        const soulDepts = (soul.departments || []).filter(d =>
            d === 'New Believers' || d === 'Follow Up'
        )
        for (const dept of soulDepts) {
            const deptRole = await DepartmentRole.findOne({ department: dept })
                .populate('lead sublead', 'name email phone notificationPrefs')
            if (!deptRole) continue

            const subject = `KP2 CRM: Soul Update — ${soul.name} (${dept})`
            const msg = buildSoulUpdateMessage(soul.name, updateType, oldValue, newValue, changedBy)

            if (deptRole.lead)    promises.push(sendNotification(deptRole.lead,    subject, msg))
            if (deptRole.sublead) promises.push(sendNotification(deptRole.sublead, subject, msg))
        }

        await Promise.allSettled(promises)
    } catch (err) {
        console.error('[Notifications] sendSoulUpdateAlert error:', err.message)
    }
}

function buildSoulUpdateMessage(soulName, updateType, oldValue, newValue, changedBy) {
    const actor = changedBy ? ` by ${changedBy}` : ''
    switch (updateType) {
        case 'status_change':
            return `Soul "${soulName}" status changed from "${oldValue || 'none'}" to "${newValue}"${actor}. Log in to review.`
        case 'step_change':
            return `Soul "${soulName}" journey step advanced from "${oldValue || 'none'}" to "${newValue}"${actor}. Log in to review.`
        case 'transfer':
            return `Soul "${soulName}" has been transferred from ${oldValue} to ${newValue}${actor}. Log in to review.`
        case 'note':
            return `A new note was added for "${soulName}"${actor}. Log in to view.`
        default:
            return `Soul "${soulName}" was updated${actor}. Log in to review.`
    }
}

// Inactivity alert 

async function sendInactivityAlert(leader, souls) {
    if (!leader) return
    const subject = 'KP2 CRM: Inactive Members Alert'
    const names = souls.map(s => s.name).join(', ')
    const msg = souls.length === 1
        ? `${souls[0].name} has not attended service in 3 or more weeks. Please follow up.`
        : `${souls.length} members in your department have not attended service in 3+ weeks: ${names}. Please follow up.`
    await sendNotification(leader, subject, msg)
}

// Soul priority alert 

async function sendSoulPriorityAlert(mentor, soul, reason) {
    if (!mentor) return
    const subject = `KP2 CRM: Priority Follow-Up Required — ${soul.name}`
    const reasonText = reason === 'both'
        ? 'has not attended service in 3+ weeks and recent notes indicate unresponsiveness'
        : reason === 'attendance_absence'
            ? 'has not attended service in 3+ weeks'
            : 'has been marked as unresponsive in recent notes'
    const msg = `ACTION REQUIRED: "${soul.name}" ${reasonText}. Please conduct a home visit or call to check in as soon as possible.`
    await sendNotification(mentor, subject, msg)
}

// Platform alert helpers 

async function _alertRecipients(prefs_key, department) {
    const Member = getMember()
    const DepartmentRole = require('../models/DepartmentRole')

    const adminRoles = ['system_admin', 'admin_dept', 'org_head']
    const admins = await Member.find({
        platformRole: { $in: adminRoles },
        status: 'Active',
        [`notificationPrefs.${prefs_key}`]: { $ne: false },
    }).select('name email phone notificationPrefs')

    const seen = new Set(admins.map(a => a._id.toString()))
    const recipients = [...admins]

    if (department) {
        const deptRole = await DepartmentRole.findOne({ department })
            .populate('lead sublead', 'name email phone notificationPrefs')
        for (const person of [deptRole?.lead, deptRole?.sublead]) {
            if (!person) continue
            if (seen.has(person._id.toString())) continue
            if (person.notificationPrefs?.[prefs_key] === false) continue
            seen.add(person._id.toString())
            recipients.push(person)
        }
    }

    return recipients
}

async function sendNewAlertNotification(alert) {
    try {
        const recipients = await _alertRecipients('attendanceAlerts', alert.department)
        const subject = 'KP2 CRM: Attendance Alert'
        const body = `Attendance alert raised for ${alert.memberName}: ${alert.message}`
        await Promise.allSettled(recipients.map(r => sendNotification(r, subject, body)))
    } catch (err) {
        console.error('[Notifications] sendNewAlertNotification error:', err.message)
    }
}

async function sendAlertResolutionNotification(alert, resolvedBy) {
    try {
        const recipients = await _alertRecipients('alertResolutions', alert.department)
        const subject = 'KP2 CRM: Alert Resolved'
        const body = `The attendance alert for ${alert.memberName} was resolved by ${resolvedBy}.`
        await Promise.allSettled(recipients.map(r => sendNotification(r, subject, body)))
    } catch (err) {
        console.error('[Notifications] sendAlertResolutionNotification error:', err.message)
    }
}

//  Domain convenience helpers 

async function sendAttendanceAlert(member, messageText) {
    const subject = 'KP2 Church: Attendance Notice'
    await sendNotification(member, subject, messageText)
}

async function sendManualMessageNotification(member, messageText) {
    if (member.notificationPrefs?.email === false) return
    if (!member.email) return
    await sendEmail(member.email, 'KP2 Church: Message from the team', messageText)
}

async function sendConcernNotification({ email, recipientName, message, memberName }) {
    const to = email || ADMIN_EMAIL
    if (!to) {
        console.warn('[Notifications] concern_notification: no recipient email and ADMIN_NOTIFY_EMAIL not set')
        return
    }
    const subject = `KP2 CRM: Concern raised${memberName ? ` — ${memberName}` : ''}`
    await sendEmail(to, subject, message)
}

async function sendWelcomeSMS(member) {
    // SMS disabled — welcome notification delivered in-app only
    await createSiteNotification({
        recipientName: member.name,
        subject: 'Welcome to KP2 Church!',
        message: `Welcome, ${member.name}! We're glad you're here. A team member will be in touch soon.`,
        type: 'general',
    })
}


module.exports = {
    sendSMS,
    sendNotification,
    createSiteNotification,
    sendAttendanceAlert,
    sendManualMessageNotification,
    sendConcernNotification,
    sendWelcomeSMS,
    sendRoleNotification,
    sendSoulUpdateAlert,
    sendInactivityAlert,
    sendSoulPriorityAlert,
    sendNewAlertNotification,
    sendAlertResolutionNotification,
}
