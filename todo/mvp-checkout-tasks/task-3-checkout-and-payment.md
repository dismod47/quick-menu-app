# Task 3: Checkout & Payment

**Reference**: `todo/prd-mvp-checkout.md` Sections 3.2, 3.5, 3.6
**Dependencies**: Task 1 (Cart System), Task 2 (Stock & Hours)
**Estimated Complexity**: High

---

## Overview

Build the checkout flow where customers enter their information, select pickup time, pay via Stripe, and receive order confirmation. This is the core transaction flow.

---

## Deliverables

### 1. Database Schema Changes

**File**: `prisma/schema.prisma`

Update the Order model:

```prisma
model Order {
  id                   Int       @id @default(autoincrement())
  restaurant_id        Int
  order_number         String    @unique
  customer_name        String
  customer_phone       String?
  customer_email       String?
  items                Json      // Array of order items with full details
  subtotal             Float
  tax                  Float     @default(0)
  total                Float
  special_instructions String?
  pickup_time          DateTime
  status               String    @default("confirmed")
  payment_intent_id    String
  created_at           DateTime  @default(now())
  updated_at           DateTime  @updatedAt

  restaurant           Restaurant @relation(fields: [restaurant_id], references: [id])

  @@index([restaurant_id, status])
  @@index([restaurant_id, created_at])
  @@index([order_number])
}
```

**Note**: May need to add relation to Restaurant model:
```prisma
model Restaurant {
  // ... existing fields ...
  orders    Order[]
}
```

Run `npx prisma db push` after changes.

### 2. Stripe Setup

**Install dependencies**:
```bash
npm install stripe @stripe/stripe-js @stripe/react-stripe-js
```

**Environment variables** (add to `.env`):
```env
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
```

**Get test keys from**: https://dashboard.stripe.com/test/apikeys

**File**: `lib/stripe.ts` (create)
```typescript
import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',  // or latest
})
```

### 3. API: Create Payment Intent

**File**: `app/api/orders/create-payment-intent/route.ts`

**POST** - Creates a Stripe PaymentIntent

**Request body**:
```typescript
{
  restaurantId: number
  items: {
    menuItemId: number
    quantity: number
    customizations: any[]
  }[]
}
```

**Logic**:
1. Validate restaurant exists
2. Validate restaurant is open (use hours utility from Task 2)
3. Fetch all menu items from DB
4. Validate all items exist, are active, and in_stock
5. Recalculate subtotal server-side (don't trust client)
6. Create Stripe PaymentIntent with calculated amount
7. Return `{ clientSecret, paymentIntentId, calculatedTotal }`

**Response**:
```typescript
{
  clientSecret: string
  paymentIntentId: string
  calculatedTotal: number  // Server-calculated total in cents
}
```

**Errors**:
- 400: Restaurant closed
- 400: Item(s) out of stock
- 400: Item(s) not found
- 500: Stripe error

### 4. API: Create Order

**File**: `app/api/orders/route.ts`

**POST** - Creates order after successful payment

**Request body**:
```typescript
{
  restaurantId: number
  paymentIntentId: string
  customerName: string
  customerPhone?: string
  customerEmail?: string
  items: OrderItem[]
  subtotal: number
  total: number
  specialInstructions?: string
  pickupTime: string  // ISO datetime
}
```

**Logic**:
1. Verify PaymentIntent exists and succeeded (call Stripe API)
2. Verify PaymentIntent hasn't been used for another order
3. Generate order number (see below)
4. Create Order record
5. Return order details

**Order number generation**:
Format: `ORD-XXXX` where XXXX is daily sequential per restaurant.
```typescript
// Get today's order count for restaurant
const todayStart = new Date()
todayStart.setHours(0, 0, 0, 0)

const todayOrderCount = await prisma.order.count({
  where: {
    restaurant_id: restaurantId,
    created_at: { gte: todayStart }
  }
})

const orderNumber = `ORD-${String(todayOrderCount + 1).padStart(4, '0')}`
```

**Response**:
```typescript
{
  orderNumber: string
  status: string
  pickupTime: string
}
```

### 5. API: Get Order by Number

**File**: `app/api/orders/[orderNumber]/route.ts`

**GET** - Retrieves order details for confirmation page

**Response**: Full order object (sanitized - no payment details)

### 6. Checkout Page

**File**: `app/[slug]/checkout/page.tsx`

**Route**: `/{restaurant-slug}/checkout`

**Pre-render validation**:
1. Check cart exists and has items (redirect to menu if empty)
2. Check restaurant is open (show closed message if not)
3. Validate all cart items still in stock

**Page layout**:
```
+---------------------------+---------------------------+
|     ORDER SUMMARY         |    CUSTOMER INFO          |
|                           |                           |
|  Item 1 x2      $12.00    |  Name: [____________]     |
|  Item 2 x1       $8.50    |                           |
|  ─────────────────────    |  Phone: [__________]      |
|  Subtotal       $20.50    |   -or-                    |
|                           |  Email: [__________]      |
|                           |                           |
|                           |  Pickup Time: [dropdown]  |
|                           |                           |
|                           |  Special Instructions:    |
|                           |  [____________________]   |
|                           |                           |
|                           |  ─────────────────────    |
|                           |  PAYMENT                  |
|                           |  [Stripe Card Element]    |
|                           |                           |
|                           |  [    PLACE ORDER    ]    |
+---------------------------+---------------------------+
```

**Mobile**: Stack vertically (summary on top)

### 7. Checkout Form Component

**File**: `components/checkout/CheckoutForm.tsx`

**Fields**:
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| customerName | text | Yes | 2-100 chars |
| customerPhone | tel | Conditional | Valid phone if provided |
| customerEmail | email | Conditional | Valid email if provided |
| pickupTime | select | Yes | One of the time options |
| specialInstructions | textarea | No | Max 500 chars |

**Conditional logic**: At least one of phone OR email required.

### 8. Pickup Time Selector

**File**: `components/checkout/PickupTimeSelect.tsx`

**Generate options dynamically**:
- 15 minutes from now (rounded to nearest 5 min)
- 30 minutes from now
- 45 minutes from now
- 1 hour from now

**Example**: If current time is 5:23 PM:
- 5:40 PM
- 5:55 PM
- 6:10 PM
- 6:25 PM

### 9. Payment Form Component

**File**: `components/checkout/PaymentForm.tsx`

Uses Stripe Elements:

```typescript
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
```

**Wrap checkout page with**:
```tsx
<Elements stripe={stripePromise}>
  <CheckoutContent />
</Elements>
```

**Card Element styling**: Match your app's design (dark theme based on project)

### 10. Order Submission Flow

When user clicks "Place Order":

```
1. Validate form fields
2. Disable button, show loading
3. POST /api/orders/create-payment-intent
   → Get clientSecret
4. stripe.confirmCardPayment(clientSecret, { card details })
   → If fails: Show error, re-enable button
   → If succeeds: Continue
5. POST /api/orders (with paymentIntentId)
   → Get orderNumber
6. Clear cart from localStorage
7. Redirect to confirmation page
```

### 11. Order Confirmation Page

**File**: `app/[slug]/order/[orderNumber]/page.tsx`

**Route**: `/{restaurant-slug}/order/{orderNumber}`

**Content**:
- Success icon (green checkmark)
- "Order Confirmed!" heading
- Order number (large, prominent) - e.g., "ORD-0042"
- Pickup time (formatted nicely)
- Restaurant name
- Restaurant address
- Customer name
- Collapsible order summary
- "Place Another Order" button → returns to menu

**Fetch order details** from `GET /api/orders/[orderNumber]`

---

## Files to Create/Modify

| File | Action |
|------|--------|
| `prisma/schema.prisma` | Modify (update Order model) |
| `lib/stripe.ts` | Create |
| `app/api/orders/create-payment-intent/route.ts` | Create |
| `app/api/orders/route.ts` | Create |
| `app/api/orders/[orderNumber]/route.ts` | Create |
| `app/[slug]/checkout/page.tsx` | Create |
| `app/[slug]/order/[orderNumber]/page.tsx` | Create |
| `components/checkout/CheckoutForm.tsx` | Create |
| `components/checkout/PaymentForm.tsx` | Create |
| `components/checkout/PickupTimeSelect.tsx` | Create |
| `components/checkout/OrderSummary.tsx` | Create |

---

## Stripe Test Cards

For testing:
- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 0002
- **Requires auth**: 4000 0025 0000 3155

Use any future expiry date and any 3-digit CVC.

---

## Acceptance Criteria

### Checkout Page
- [ ] Checkout page accessible from cart
- [ ] Redirects to menu if cart empty
- [ ] Shows order summary with all cart items
- [ ] Customer name field validates (2-100 chars)
- [ ] At least phone OR email required
- [ ] Pickup time dropdown shows correct options
- [ ] Special instructions field works (optional)
- [ ] Cannot submit if restaurant is closed
- [ ] Cannot submit if items out of stock

### Payment
- [ ] Stripe Elements card input renders
- [ ] Card input styled to match app
- [ ] Successful payment creates order
- [ ] Failed payment shows error message
- [ ] Failed payment allows retry
- [ ] Button shows loading state during processing

### Order Creation
- [ ] Order saved to database with all fields
- [ ] Order number generated correctly (ORD-XXXX)
- [ ] PaymentIntent verified before creating order
- [ ] Same PaymentIntent can't create multiple orders

### Confirmation
- [ ] Confirmation page shows after successful order
- [ ] Order number displayed prominently
- [ ] Pickup time shown clearly
- [ ] Restaurant info displayed
- [ ] Cart cleared after successful order
- [ ] "Place Another Order" button works

---

## Security Notes

- Never trust client-side totals - always recalculate server-side
- Verify PaymentIntent succeeded via Stripe API before creating order
- Sanitize all user input
- Don't expose Stripe secret key to client

---

## Status

**[ ] NOT-DONE**
