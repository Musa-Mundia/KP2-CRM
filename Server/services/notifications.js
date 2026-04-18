/**
 * Notification service — server-side AWS SNS/SES integration.
 * Currently using stubs that log to console.
 * When AWS is configured, uncomment the AWS SDK calls.
 */

// const AWS = require('aws-sdk')
// const sns = new AWS.SNS({ region: process.env.AWS_REGION || 'eu-west-2' })
// const ses = new AWS.SES({ region: process.env.AWS_REGION || 'eu-west-2' })

/**
 * Send SMS via AWS SNS
 * @param {string} phone - Phone number in E.164 format
 * @param {string} message - Message content
 */
async function sendSMS(phone, message) {
    console.log(`[AWS SNS stub] Would send SMS to ${phone}: "${message.substring(0, 50)}..."`)

    // TODO: Uncomment when AWS is configured
    // try {
    //     const result = await sns.publish({
    //         PhoneNumber: phone,
    //         Message: message,
    //         MessageAttributes: {
    //             'AWS.SNS.SMS.SenderID': {
    //                 DataType: 'String',
    //                 StringValue: 'ChurchCRM'
    //             },
    //             'AWS.SNS.SMS.SMSType': {
    //                 DataType: 'String',
    //                 StringValue: 'Transactional'
    //             }
    //         }
    //     }).promise()
    //     return { success: true, messageId: result.MessageId }
    // } catch (error) {
    //     console.error('SNS SMS error:', error)
    //     return { success: false, error: error.message }
    // }

    return { success: true, provider: 'sns_stub', messageId: `stub_${Date.now()}` }
}

/**
 * Send email via AWS SES
 * @param {string} email - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} body - Email body (text)
 * @param {string} htmlBody - Optional HTML body
 */
async function sendEmail(email, subject, body, htmlBody = null) {
    console.log(`[AWS SES stub] Would send email to ${email}: "${subject}"`)

    // TODO: Uncomment when AWS is configured
    // try {
    //     const params = {
    //         Destination: {
    //             ToAddresses: [email]
    //         },
    //         Message: {
    //             Body: {
    //                 Text: { Data: body, Charset: 'UTF-8' }
    //             },
    //             Subject: { Data: subject, Charset: 'UTF-8' }
    //         },
    //         Source: process.env.SES_FROM_EMAIL || 'noreply@churchcrm.org'
    //     }
    //     if (htmlBody) {
    //         params.Message.Body.Html = { Data: htmlBody, Charset: 'UTF-8' }
    //     }
    //     const result = await ses.sendEmail(params).promise()
    //     return { success: true, messageId: result.MessageId }
    // } catch (error) {
    //     console.error('SES email error:', error)
    //     return { success: false, error: error.message }
    // }

    return { success: true, provider: 'ses_stub', messageId: `stub_${Date.now()}` }
}

/**
 * Send both SMS and email notification
 * @param {object} recipient - { phone, email, name }
 * @param {string} subject - Subject for email
 * @param {string} message - Message content
 */
async function sendNotification(recipient, subject, message) {
    const results = { sms: null, email: null }

    if (recipient.phone) {
        results.sms = await sendSMS(recipient.phone, message)
    }

    if (recipient.email) {
        results.email = await sendEmail(recipient.email, subject, message)
    }

    return results
}

module.exports = {
    sendSMS,
    sendEmail,
    sendNotification
}
