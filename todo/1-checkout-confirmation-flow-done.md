# Checkout & Confirmation Flow

## What's Broken
After successful payment, customer sees "Your cart is empty" and gets redirected to menu page instead of confirmation page. The confirmation page exists at `app/[slug]/order/[orderNumber]/page.tsx` but redirect isn't working. Cart is clearing before redirect completes.

## Checkout Form Changes

### Contact Requirements
- Phone OR email required (at least one)
- Both can be provided
- Validate: if no phone AND no email, block checkout

### SMS Opt-in Checkbox
- Add checkbox: "Send me text updates about my order"
- Only show if phone number is entered
- Default: unchecked
- Store this preference with the order

## Confirmation Page
Show after successful payment at `/{slug}/order/{orderNumber}`:
- Order number (ORD-0004 format)
- All items ordered with prices
- Pickup time
- Restaurant name
- Restaurant phone
- Restaurant address
- Map link (Google Maps with address)
- Total amount paid

## Notifications Setup

### Twilio SMS
- Set up Twilio integration
- Environment variables needed: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
- Only send SMS if customer provided phone AND checked the opt-in box

### Email
- Always send email if customer provided email (no checkbox needed)
- Use whatever email service is easiest (Resend, SendGrid, etc.)

### Notification Triggers
Send notification on:
1. Order confirmed (right after payment)
2. Order ready for pickup
3. Order cancelled

### Message Content
Keep it simple:
- **Confirmed:** "Order #{number} confirmed! Pickup at {time} from {restaurant}. {address}"
- **Ready:** "Order #{number} from {restaurant} is ready for pickup!"
- **Cancelled:** "Order #{number} from {restaurant} has been cancelled. Reason: {reason}. Full refund issued."

## Files to Check
- `app/[slug]/checkout/page.tsx` - checkout form
- `components/checkout/CheckoutForm.tsx` - form fields
- `app/api/orders/route.ts` - order creation
- `app/[slug]/order/[orderNumber]/page.tsx` - confirmation page
- `components/cart/CartContext.tsx` - cart clearing logic
