/**
 * Messaging service — stubs for SMS/email delivery.
 * When AWS is connected, these will call SNS (SMS) and SES (email).
 */

export async function sendSMS(phone, message) {
    console.log(`[AWS SNS stub] Would send SMS to ${phone}: "${message}"`)
    // TODO: await sns.publish({ PhoneNumber: phone, Message: message })
    return { success: true, provider: 'sns_stub' }
}

export async function sendEmail(email, subject, body) {
    console.log(`[AWS SES stub] Would send email to ${email}: "${subject}"`)
    // TODO: await ses.sendEmail({ Destination: { ToAddresses: [email] }, ... })
    return { success: true, provider: 'ses_stub' }
}
