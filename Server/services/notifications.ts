// AWS SNS Notification Service
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import dotenv from "dotenv";
dotenv.config();

const snsClient = new SNSClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// Utility to publish to SNS
async function publishSNS(params: { Message: string; TopicArn?: string; PhoneNumber?: string; Subject?: string }) {
  const command = new PublishCommand(params);
  return snsClient.send(command);
}

// Send SMS
export async function sendSnsSmsNotification(phoneNumber: string, message: string) {
  return publishSNS({ Message: message, PhoneNumber: phoneNumber });
}

// Send Email (via SNS Topic)
export async function sendSnsEmailNotification(topicArn: string, subject: string, message: string) {
  return publishSNS({ Message: message, TopicArn: topicArn, Subject: subject });
}

// Notify Admins
export async function notifyAdmins(updateType: string, details: string) {
  const topicArn = process.env.SNS_ADMIN_TOPIC_ARN!;
  return sendSnsEmailNotification(topicArn, `Admin Update: ${updateType}`, details);
}

// Notify Leaders
export async function notifyLeaders(departmentTopicArn: string, updateType: string, details: string) {
  return sendSnsEmailNotification(departmentTopicArn, `Leader Update: ${updateType}`, details);
}

// Notify Believer or Lead
export async function notifyBelieverOrLead(phoneNumber: string, message: string) {
  return sendSnsSmsNotification(phoneNumber, message);
}

// Notify Reminders
export async function notifyReminder(topicArn: string, message: string) {
  return sendSnsEmailNotification(topicArn, "Reminder", message);
}
