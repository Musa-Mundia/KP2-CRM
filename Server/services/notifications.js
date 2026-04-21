/**
 * Notification service — server-side AWS SNS (SMS) and SES (email).
 * All calls are fire-and-forget: errors are logged but never thrown to callers.
 *
 * Core exports (used by existing jobs):
 *   sendSMS(phone, message)
 *   sendEmail(to, subject, bodyText, bodyHtml?)
 *   sendNotification(recipient, subject, message)
 *
 * Domain helpers (used by routes and new jobs):
 *   sendAttendanceAlert(member, messageText)
 *   sendManualMessageNotification(member, messageText)
 *   sendConcernNotification({ email, recipientName, message, memberName })
 *   sendWelcomeSMS(member)
 *   sendRoleNotification(roles[], subject, message)
 *   sendSoulUpdateAlert({ soul, updateType, changedBy, newValue, oldValue })
 *   sendInactivityAlert(leader, souls[])
 *   sendSoulPriorityAlert(mentor, soul, reason)
 */

const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns')
const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses')

// ── Client initialisation ────────────────────────────────────────────────────

const region = process.env.AWS_REGION || 'eu-west-2'

const snsClient = new SNSClient({ region })
const sesClient = new SESClient({ region })

const SES_SENDER  = process.env.SES_SENDER_EMAIL   || 'noreply@churchcrm.org'
const ADMIN_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || null

// ── Phone number normalisation ───────────────────────────────────────────────

function normalisePhone(raw) {
    if (!raw || typeof raw !== 'string') return null
    const stripped = raw.replace(/[\s\-().]/g, '')

    // Already E.164
    if (/^\+[1-9]\d{6,14}$/.test(stripped)) return stripped

    // Kenyan local: 07xx or 01xx (10 digits) → +254
    if (/^0[17]\d{8}$/.test(stripped)) return '+254' + stripped.slice(1)

    // UK local: 07xxx / 01xxx / 02xxx → +44
    if (/^0[1-9]\d{8,9}$/.test(stripped)) return '+44' + stripped.slice(1)

    // Bare 9-digit Kenyan: 7xxxxxxxx → +254
    if (/^[17]\d{8}$/.test(stripped)) return '+254' + stripped

    console.warn(`[Notifications] Cannot normalise phone to E.164: "${raw}"`)
    return null
}

// ── Core transport ───────────────────────────────────────────────────────────

async function sendSMS(phone, message) {
    const e164 = normalisePhone(phone)
    if (!e164) {
        console.warn(`[SNS] Skipping SMS — could not normalise phone: "${phone}"`)
        return { success: false, error: 'invalid_phone' }
    }

    try {
        const command = new PublishCommand({
            PhoneNumber: e164,
            Message: message,
            MessageAttributes: {
                'AWS.SNS.SMS.SenderID': { DataType: 'String', StringValue: 'ChurchCRM' },
                'AWS.SNS.SMS.SMSType':  { DataType: 'String', StringValue: 'Transactional' },
            },
        })
        const result = await snsClient.send(command)
        console.log(`[SNS] SMS sent to ${e164}, MessageId: ${result.MessageId}`)
        return { success: true, messageId: result.MessageId }
    } catch (err) {
        console.error(`[SNS] Failed to send SMS to ${e164}:`, err.message)
        return { success: false, error: err.message }
    }
}

async function sendEmail(to, subject, bodyText, bodyHtml = null) {
    if (!to || !to.includes('@')) {
        console.warn(`[SES] Skipping email — invalid address: "${to}"`)
        return { success: false, error: 'invalid_email' }
    }

    const input = {
        Destination: { ToAddresses: [to] },
        Message: {
            Subject: { Data: subject, Charset: 'UTF-8' },
            Body: { Text: { Data: bodyText, Charset: 'UTF-8' } },
        },
        Source: SES_SENDER,
    }
    if (bodyHtml) input.Message.Body.Html = { Data: bodyHtml, Charset: 'UTF-8' }

    try {
        const result = await sesClient.send(new SendEmailCommand(input))
        console.log(`[SES] Email sent to ${to}, MessageId: ${result.MessageId}`)
        return { success: true, messageId: result.MessageId }
    } catch (err) {
        console.error(`[SES] Failed to send email to ${to}:`, err.message)
        return { success: false, error: err.message }
    }
}

// Respects notificationPrefs — default (no prefs) sends both channels
async function sendNotification(recipient, subject, message) {
    const results = { sms: null, email: null }
    const smsEnabled  = recipient.notificationPrefs?.sms  !== false
    const emailEnabled = recipient.notificationPrefs?.email !== false
    if (smsEnabled  && recipient.phone) results.sms   = await sendSMS(recipient.phone, message)
    if (emailEnabled && recipient.email) results.email = await sendEmail(recipient.email, subject, message)
    return results
}

// ── Role-based broadcast ─────────────────────────────────────────────────────

// Lazy-loaded to avoid circular require at module load time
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

// ── Soul update alert (mentor + dept leader) ─────────────────────────────────

async function sendSoulUpdateAlert({ soul, updateType, changedBy, newValue, oldValue }) {
    try {
        const Member = getMember()
        const DepartmentRole = require('../models/DepartmentRole')

        const promises = []

        // Notify assigned mentor
        if (soul.mentorId) {
            const mentor = await Member.findById(soul.mentorId)
                .select('name email phone notificationPrefs')
            if (mentor) {
                const subject = `KP2 CRM: Soul Update — ${soul.name}`
                const msg = buildSoulUpdateMessage(soul.name, updateType, oldValue, newValue, changedBy)
                promises.push(sendNotification(mentor, subject, msg))
            }
        }

        // Notify NB/FU leader for each relevant department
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

// ── Inactivity alert (dept leader) ───────────────────────────────────────────

async function sendInactivityAlert(leader, souls) {
    if (!leader) return
    const subject = 'KP2 CRM: Inactive Members Alert'
    const names = souls.map(s => s.name).join(', ')
    const msg = souls.length === 1
        ? `${souls[0].name} has not attended service in 3 or more weeks. Please follow up.`
        : `${souls.length} members in your department have not attended service in 3+ weeks: ${names}. Please follow up.`
    await sendNotification(leader, subject, msg)
}

// ── Soul priority alert (mentor) ──────────────────────────────────────────────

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

// ── Domain convenience helpers ────────────────────────────────────────────────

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
    if (!member.phone) return
    const msg = `Welcome to KP2 Church, ${member.name}! We're glad you're here. A team member will be in touch soon.`
    await sendSMS(member.phone, msg)
}

// ── Exports ───────────────────────────────────────────────────────────────────

module.exports = {
    // Core (used by existing jobs)
    sendSMS,
    sendEmail,
    sendNotification,
    // Domain helpers
    sendAttendanceAlert,
    sendManualMessageNotification,
    sendConcernNotification,
    sendWelcomeSMS,
    sendRoleNotification,
    sendSoulUpdateAlert,
    sendInactivityAlert,
    sendSoulPriorityAlert,
}
