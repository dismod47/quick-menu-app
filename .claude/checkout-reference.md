# Checkout System Reference

## Overview
Stripe-integrated checkout flow for customer orders with pickup time selection.

## Files

### API Routes
| Path | Method | Purpose |
|------|--------|---------|
| `app/api/orders/create-payment-intent/route.ts` | POST | Create Stripe PaymentIntent |
| `app/api/orders/route.ts` | POST | Create order after payment success |
| `app/api/orders/[orderNumber]/route.ts` | GET | Fetch order details |
| `app/api/orders/validate-cart/route.ts` | POST | Validate cart items availability |

### Pages
| Path | Purpose |
|------|---------|
| `app/[slug]/checkout/page.tsx` | Checkout form with Stripe Elements |
| `app/[slug]/order/[orderNumber]/page.tsx` | Order confirmation |

### Components
| Path | Purpose |
|------|---------|
| `components/checkout/CheckoutForm.tsx` | Customer info form |
| `components/checkout/PaymentForm.tsx` | Stripe CardElement wrapper |
| `components/checkout/PickupTimeSelect.tsx` | Pickup time dropdown |
| `components/checkout/OrderSummary.tsx` | Cart items display |

### Lib
| Path | Purpose |
|------|---------|
| `lib/stripe.ts` | Stripe server instance |

## Order Model
```prisma
model Order {
  id                   Int       @id @default(autoincrement())
  restaurant_id        Int
  order_number         String    @unique  // ORD-0001 format
  customer_name        String
  customer_phone       String?
  customer_email       String?
  items                Json
  subtotal             Float
  tax                  Float     @default(0)
  total                Float
  special_instructions String?
  pickup_time          DateTime
  status               String    @default("confirmed")
  payment_intent_id    String
  created_at           DateTime  @default(now())
  updated_at           DateTime  @updatedAt
}
```

## Checkout Flow
1. Customer fills form (name, contact, pickup time)
2. POST `/api/orders/create-payment-intent` - validates items, creates PaymentIntent
3. `stripe.confirmCardPayment()` - processes payment
4. POST `/api/orders` - creates order record
5. `setOrderComplete(true)` before `clearCart()` - prevents empty cart flash
6. Redirect to confirmation page (shows loading spinner during navigation)

## Environment Variables
```
STRIPE_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

## Test Cards
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Auth required: `4000 0025 0000 3155`
