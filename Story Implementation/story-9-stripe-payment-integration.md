# Story 9: Stripe Payment Integration

Status: ready-for-dev

## Story

As a **customer**,
I want **to pay for my order using Stripe's secure payment processing**,
so that **I can complete my purchase with credit card, Apple Pay, or Google Pay**.

## Acceptance Criteria

1. **Stripe Configuration**
   - Stripe test API keys stored in `.env.local`
   - Stripe SDK installed (`stripe` npm package)
   - Test mode clearly indicated in checkout flow

2. **Checkout Flow Update**
   - "Place Order" button creates Stripe checkout session
   - Redirects to Stripe hosted payment page
   - Session includes line items, customer info, success/cancel URLs
   - Order data temporarily stored (not confirmed yet)

3. **Payment Completion**
   - Success URL: `/{restaurant-slug}/confirmation?session_id={CHECKOUT_SESSION_ID}`
   - Cancel URL: `/{restaurant-slug}/checkout` with error message
   - Confirmation page verifies payment status before showing success

4. **Webhook Handler**
   - Endpoint at `/api/stripe/webhook` receives payment events
   - Validates webhook signature
   - Creates order in database on `checkout.session.completed` event
   - Stores `payment_intent_id` in orders table

5. **Local Development**
   - Stripe CLI configured to forward webhooks to localhost
   - Webhook secret stored in `.env.local`
   - Testing instructions documented

## Tasks / Subtasks

- [ ] **Task 1: Stripe Setup** (AC: #1)
  - [ ] Create Stripe test account at stripe.com
  - [ ] Install `stripe` package: `npm install stripe`
  - [ ] Add environment variables to `.env.local`:
    - `STRIPE_SECRET_KEY`
    - `STRIPE_PUBLISHABLE_KEY`
    - `STRIPE_WEBHOOK_SECRET`
  - [ ] Create `/lib/stripe.ts` with Stripe instance

- [ ] **Task 2: Update Checkout Form** (AC: #2)
  - [ ] Modify `CheckoutForm.tsx` to call new checkout API
  - [ ] Create `/api/checkout/route.ts` endpoint
  - [ ] Generate Stripe checkout session with line items
  - [ ] Include metadata: restaurant_id, customer info, item details
  - [ ] Redirect to Stripe hosted checkout page

- [ ] **Task 3: Webhook Handler** (AC: #4)
  - [ ] Create `/api/stripe/webhook/route.ts`
  - [ ] Verify webhook signature
  - [ ] Handle `checkout.session.completed` event
  - [ ] Extract metadata and create order
  - [ ] Add `payment_intent_id` field to orders table (migration)
  - [ ] Store payment_intent_id in order record

- [ ] **Task 4: Update Confirmation Page** (AC: #3)
  - [ ] Fetch session from Stripe using `session_id`
  - [ ] Verify payment_status is 'paid'
  - [ ] Show success message only if payment confirmed
  - [ ] Handle failed/incomplete payments with error message

- [ ] **Task 5: Local Webhook Testing** (AC: #5)
  - [ ] Install Stripe CLI
  - [ ] Document command: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
  - [ ] Document webhook secret retrieval
  - [ ] Add testing checklist to story

## Dev Notes

### Environment Variables

**File:** `.env.local`

```env
# Stripe Test Keys (get from dashboard.stripe.com/test/apikeys)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_... # Get from Stripe CLI or webhook settings
```

### Stripe Client Setup

**File:** `/lib/stripe.ts`

```typescript
import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not defined');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia', // Use latest stable version
});
```

### Checkout Session API

**File:** `/app/api/checkout/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      restaurant_id,
      restaurant_slug,
      customer_name,
      customer_phone,
      customer_address,
      item_id,
      quantity
    } = body;

    // Fetch menu item for pricing
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: item_id },
      include: { restaurant: true }
    });

    if (!menuItem) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 });
    }

    const totalAmount = menuItem.price * quantity;

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: menuItem.name,
              images: menuItem.image_url ? [menuItem.image_url] : [],
            },
            unit_amount: Math.round(menuItem.price * 100), // Convert to cents
          },
          quantity,
        },
      ],
      mode: 'payment',
      success_url: `${request.nextUrl.origin}/${restaurant_slug}/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.nextUrl.origin}/${restaurant_slug}/checkout?item_id=${item_id}&error=payment_cancelled`,
      metadata: {
        restaurant_id: restaurant_id.toString(),
        customer_name,
        customer_phone,
        customer_address,
        item_id: item_id.toString(),
        item_name: menuItem.name,
        quantity: quantity.toString(),
        total_amount: totalAmount.toString(),
      },
    });

    return NextResponse.json({ url: session.url });

  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 });
  }
}
```

### Updated CheckoutForm Component

**File:** `/components/customer/CheckoutForm.tsx` (modified)

```typescript
// Replace handleSubmit function:

async function handleSubmit(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setLoading(true);
  setError('');

  const formData = new FormData(e.currentTarget);

  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        restaurant_id: restaurantId,
        restaurant_slug: restaurantSlug,
        customer_name: formData.get('name'),
        customer_phone: formData.get('phone'),
        customer_address: formData.get('address'),
        item_id: menuItem.id,
        quantity,
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create checkout session');
    }

    // Redirect to Stripe checkout
    window.location.href = data.url;

  } catch (err) {
    setError(err instanceof Error ? err.message : 'An error occurred');
    setLoading(false);
  }
}
```

### Webhook Handler

**File:** `/app/api/stripe/webhook/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      // Extract metadata
      const metadata = session.metadata;
      if (!metadata) {
        throw new Error('No metadata in session');
      }

      // Create order in database
      await prisma.order.create({
        data: {
          restaurant_id: parseInt(metadata.restaurant_id),
          customer_name: metadata.customer_name,
          customer_phone: metadata.customer_phone,
          customer_address: metadata.customer_address,
          items: JSON.stringify([{
            item_id: parseInt(metadata.item_id),
            name: metadata.item_name,
            quantity: parseInt(metadata.quantity),
          }]),
          total_amount: parseFloat(metadata.total_amount),
          payment_intent_id: session.payment_intent as string,
          status: 'paid',
        },
      });

      console.log('✅ Order created for session:', session.id);
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 400 }
    );
  }
}
```

### Updated Confirmation Page

**File:** `/app/[restaurant-slug]/confirmation/page.tsx` (modified)

```typescript
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';

interface PageProps {
  params: { 'restaurant-slug': string };
  searchParams: { session_id?: string };
}

export default async function ConfirmationPage({ params, searchParams }: PageProps) {
  const { session_id } = searchParams;
  const slug = params['restaurant-slug'];

  if (!session_id) {
    notFound();
  }

  // Retrieve session from Stripe
  const session = await stripe.checkout.sessions.retrieve(session_id);

  if (session.payment_status !== 'paid') {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-8">
          <h1 className="text-2xl font-bold text-red-800">Payment Incomplete</h1>
          <p className="text-gray-700 mt-2">Your payment was not completed.</p>
          <Link href={`/${slug}`} className="text-blue-600 hover:underline mt-4 inline-block">
            Return to Menu
          </Link>
        </div>
      </div>
    );
  }

  // Find order by payment_intent_id
  const order = await prisma.order.findFirst({
    where: { payment_intent_id: session.payment_intent as string },
    include: { restaurant: true }
  });

  if (!order) {
    return <div className="text-center py-8">Order not found. Please contact support.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
      <div className="bg-green-50 border-2 border-green-200 rounded-lg p-8 mb-8">
        <div className="text-6xl mb-4">✓</div>
        <h1 className="text-3xl font-bold text-green-800 mb-2">Payment Successful!</h1>
        <p className="text-gray-700">Thank you, {order.customer_name}</p>
        <p className="text-gray-600 text-sm mt-2">Order #{order.id}</p>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg mb-8 text-left">
        <h2 className="text-xl font-semibold mb-4">Order Details</h2>
        <div className="space-y-2 text-gray-700">
          <p><span className="font-medium">Phone:</span> {order.customer_phone}</p>
          <p><span className="font-medium">Delivery Address:</span> {order.customer_address}</p>
          <p><span className="font-medium">Total:</span> ${order.total_amount.toFixed(2)}</p>
        </div>
      </div>

      <Link
        href={`/${slug}`}
        className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition"
      >
        Back to Menu
      </Link>
    </div>
  );
}
```

### Database Migration

**Add payment_intent_id to orders table:**

```prisma
model Order {
  id               Int      @id @default(autoincrement())
  restaurant_id    Int
  customer_name    String
  customer_phone   String
  customer_address String
  items            String
  total_amount     Decimal  @db.Decimal(10, 2)
  payment_intent_id String? @unique  // NEW FIELD
  status           String   @default("pending")
  created_at       DateTime @default(now())

  restaurant       Restaurant @relation(fields: [restaurant_id], references: [id])
}
```

Run: `npx prisma migrate dev --name add_payment_intent_id`

### Local Webhook Testing Setup

**Step 1: Install Stripe CLI**
- Download from: https://stripe.com/docs/stripe-cli
- macOS: `brew install stripe/stripe-cli/stripe`
- Windows: Download installer

**Step 2: Login to Stripe**
```bash
stripe login
```

**Step 3: Forward webhooks to local server**
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

**Step 4: Copy webhook secret**
- The CLI will output a webhook secret: `whsec_...`
- Add it to `.env.local` as `STRIPE_WEBHOOK_SECRET`

**Step 5: Restart Next.js dev server**
```bash
npm run dev
```

### Testing Checklist

**Setup Tests:**
- [ ] Stripe test account created
- [ ] API keys added to `.env.local`
- [ ] Stripe CLI installed and authenticated
- [ ] Webhook forwarding active (`stripe listen`)

**Payment Flow Tests:**
- [ ] Click "Place Order" → Redirects to Stripe checkout
- [ ] Use test card: 4242 4242 4242 4242, any future date, any CVC
- [ ] Complete payment → Redirects to confirmation page
- [ ] Confirmation shows "Payment Successful"
- [ ] Order appears in database with payment_intent_id

**Error Handling Tests:**
- [ ] Cancel payment → Returns to checkout with error
- [ ] Invalid card → Stripe shows error
- [ ] Webhook signature mismatch → Returns 400
- [ ] Missing metadata → Webhook fails gracefully

**Stripe CLI Output:**
- [ ] Webhook receives `checkout.session.completed` event
- [ ] Order creation logs show success

### Integration Points

**Depends on:**
- Story 8: Checkout form and order creation flow

**Enables:**
- Story 6: Real-time order updates (orders now created via webhook)
- Complete end-to-end MVP flow

### Success Criteria Summary

**This story is complete when:**
1. Stripe test account configured with valid API keys
2. Checkout redirects to Stripe hosted payment page
3. Test payments complete successfully
4. Webhook receives payment confirmation events
5. Orders created in database only after payment success
6. Confirmation page verifies payment status
7. Local webhook testing works with Stripe CLI
8. All test cards work correctly
9. Payment failures handled gracefully

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

- [ ] Stripe test account created and API keys configured
- [ ] `stripe` npm package installed
- [ ] `.env.local` updated with all Stripe keys
- [ ] `/lib/stripe.ts` created
- [ ] `/api/checkout/route.ts` created with session creation
- [ ] `CheckoutForm.tsx` updated to redirect to Stripe
- [ ] `/api/stripe/webhook/route.ts` created
- [ ] Webhook signature verification working
- [ ] Database migration for payment_intent_id completed
- [ ] Confirmation page updated to verify payment status
- [ ] Stripe CLI configured and tested
- [ ] End-to-end payment flow tested
- [ ] All acceptance criteria verified

### File List

_To be filled by dev agent with actual files created_

**Expected files:**
- `.env.local` - Stripe API keys (not committed to git)
- `lib/stripe.ts` - Stripe client instance
- `app/api/checkout/route.ts` - Checkout session creation
- `app/api/stripe/webhook/route.ts` - Webhook handler
- `components/customer/CheckoutForm.tsx` - Updated form (modified)
- `app/[restaurant-slug]/confirmation/page.tsx` - Updated confirmation (modified)
- `prisma/schema.prisma` - Updated with payment_intent_id field (modified)
- `prisma/migrations/[timestamp]_add_payment_intent_id/` - Migration files
