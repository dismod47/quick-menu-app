# Story 9 Instructions: Stripe Payment Integration

## What This Story Should Contain

Integrate Stripe payment processing into the checkout flow. Set up Stripe test mode with local environment variables. Create Stripe checkout session before order creation and redirect customer to Stripe's hosted payment page. Implement webhook endpoint at `/api/stripe/webhook` to handle payment confirmation events. Update order creation logic to only save order after successful payment confirmation. Store Stripe payment_intent_id in orders table for reference. Configure Stripe to work with localhost using Stripe CLI for webhook testing. This completes the end-to-end payment flow in test mode with no real money transactions.

## Key Deliverables
- Stripe test account configured with API keys
- Stripe checkout session creation
- Redirect to Stripe hosted checkout page
- Webhook endpoint at `/api/stripe/webhook`
- Payment confirmation handling
- Order creation only after successful payment
- Stripe CLI configured for local webhook testing
- Payment_intent_id stored in database
