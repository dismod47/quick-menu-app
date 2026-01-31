# Notifications Reference

## Overview
Order notifications via SMS (Twilio) and Email (Resend).

## Files
| Path | Purpose |
|------|---------|
| `lib/notifications.ts` | Notification service (SMS + Email) |
| `app/api/orders/route.ts` | Triggers `confirmed` notification on order creation |

## Environment Variables
```
TWILIO_ACCOUNT_SID=      # Twilio Account SID
TWILIO_AUTH_TOKEN=       # Twilio Auth Token
TWILIO_PHONE_NUMBER=     # Twilio phone number (from)
RESEND_API_KEY=          # Resend API key
RESEND_FROM_EMAIL=       # From email (default: orders@restaurant-orders.com)
```

## Notification Types
| Type | Trigger | SMS | Email |
|------|---------|-----|-------|
| `confirmed` | Order created | If phone + smsOptIn | Always if email |
| `ready` | Order status -> ready | If phone + smsOptIn | Always if email |
| `cancelled` | Order cancelled | If phone + smsOptIn | Always if email |

## Usage
```typescript
import { sendOrderNotification } from '@/lib/notifications'

await sendOrderNotification('confirmed', {
  orderNumber: 'ORD-0001',
  customerName: 'John',
  customerPhone: '+1234567890',
  customerEmail: 'john@example.com',
  smsOptIn: true,
  pickupTime: new Date(),
  restaurantName: 'Restaurant Name',
  restaurantAddress: '123 Main St',
  restaurantPhone: '555-1234'
})
```

## Message Templates
- **Confirmed**: `Order #{number} confirmed! Pickup at {time} from {restaurant}. {address}`
- **Ready**: `Order #{number} from {restaurant} is ready for pickup!`
- **Cancelled**: `Order #{number} from {restaurant} has been cancelled. Reason: {reason}. Full refund issued.`

## Notes
- SMS only sent if customer provided phone AND opted in via checkbox
- Email always sent if customer provided email
- `ready` notification triggered when restaurant marks order ready via dashboard
- `cancelled` notification triggered when restaurant cancels order (includes refund info)
