import { Resend } from 'resend'
import twilio from 'twilio'

// Twilio client (initialized lazily)
let twilioClient: twilio.Twilio | null = null

function getTwilioClient(): twilio.Twilio | null {
  if (!twilioClient && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  }
  return twilioClient
}

// Resend client (initialized lazily)
let resendClient: Resend | null = null

function getResendClient() {
  if (!resendClient && process.env.RESEND_API_KEY) {
    resendClient = new Resend(process.env.RESEND_API_KEY)
  }
  return resendClient
}

// Notification types
export type NotificationType = 'confirmed' | 'ready' | 'cancelled'

export interface OrderNotificationData {
  orderNumber: string
  customerName: string
  customerPhone?: string | null
  customerEmail?: string | null
  smsOptIn: boolean
  pickupTime: Date | string
  restaurantName: string
  restaurantAddress?: string | null
  restaurantPhone?: string | null
  cancellationReason?: string
}

// Message templates
function getMessageContent(type: NotificationType, data: OrderNotificationData): { subject: string; body: string } {
  const pickupTimeStr = typeof data.pickupTime === 'string'
    ? new Date(data.pickupTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    : data.pickupTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })

  switch (type) {
    case 'confirmed':
      return {
        subject: `Order ${data.orderNumber} Confirmed`,
        body: `Order ${data.orderNumber} confirmed! Pickup at ${pickupTimeStr} from ${data.restaurantName}. ${data.restaurantAddress || ''}`
      }
    case 'ready':
      return {
        subject: `Order ${data.orderNumber} Ready for Pickup`,
        body: `Order ${data.orderNumber} from ${data.restaurantName} is ready for pickup!`
      }
    case 'cancelled':
      return {
        subject: `Order ${data.orderNumber} Cancelled`,
        body: `Order ${data.orderNumber} from ${data.restaurantName} has been cancelled. ${data.cancellationReason ? `Reason: ${data.cancellationReason}.` : ''} Full refund issued.`
      }
  }
}

// Send SMS via Twilio
async function sendSMS(phone: string, message: string): Promise<boolean> {
  const client = getTwilioClient()
  const fromPhone = process.env.TWILIO_PHONE_NUMBER

  if (!client || !fromPhone) {
    console.warn('Twilio not configured, skipping SMS')
    return false
  }

  try {
    await client.messages.create({
      body: message,
      from: fromPhone,
      to: phone
    })
    console.log(`SMS sent to ${phone}`)
    return true
  } catch (error) {
    console.error('Failed to send SMS:', error)
    return false
  }
}

// Send email via Resend
async function sendEmail(email: string, subject: string, body: string): Promise<boolean> {
  const client = getResendClient()
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'orders@restaurant-orders.com'

  if (!client) {
    console.warn('Resend not configured, skipping email')
    return false
  }

  try {
    await client.emails.send({
      from: fromEmail,
      to: email,
      subject: subject,
      text: body
    })
    console.log(`Email sent to ${email}`)
    return true
  } catch (error) {
    console.error('Failed to send email:', error)
    return false
  }
}

// Main notification function
export async function sendOrderNotification(
  type: NotificationType,
  data: OrderNotificationData
): Promise<{ smsSent: boolean; emailSent: boolean }> {
  const { subject, body } = getMessageContent(type, data)
  let smsSent = false
  let emailSent = false

  // Send SMS if customer has phone AND opted in
  if (data.customerPhone && data.smsOptIn) {
    smsSent = await sendSMS(data.customerPhone, body)
  }

  // Send email if customer provided email (always, no opt-in needed)
  if (data.customerEmail) {
    emailSent = await sendEmail(data.customerEmail, subject, body)
  }

  return { smsSent, emailSent }
}
