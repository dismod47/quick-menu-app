# Story 8: Customer Checkout Form & Order Creation

Status: ready-for-dev

## Story

As a **customer**,
I want **to enter my delivery information and place an order**,
so that **the restaurant receives my order details and I get confirmation**.

## Acceptance Criteria

1. **Checkout Page Route**
   - Route at `/[restaurant-slug]/checkout` accepts `item_id` query param
   - Displays selected menu item with name, price, quantity selector
   - Shows calculated total price
   - Redirects to menu page if `item_id` is missing/invalid

2. **Customer Information Form**
   - Fields: Full Name (required), Phone Number (required), Delivery Address (required)
   - Client-side validation (non-empty, valid phone format)
   - Error messages display clearly
   - Mobile-friendly form layout

3. **Order Creation**
   - "Place Order" button submits to `/api/orders` endpoint
   - Saves to database: customer info, restaurant_id, menu item(s), quantity, total, timestamp
   - Returns order_id on success
   - Handles errors gracefully with user feedback

4. **Order Confirmation**
   - Redirects to `/[restaurant-slug]/confirmation?order_id={id}`
   - Displays order summary with customer name and order number
   - Shows success message

## Tasks / Subtasks

- [ ] **Task 1: Create Checkout Page** (AC: #1, #2)
  - [ ] Create `/app/[restaurant-slug]/checkout/page.tsx`
  - [ ] Fetch menu item by `item_id` from query params
  - [ ] Add quantity selector (default: 1, max: 10)
  - [ ] Display item summary (name, price × quantity = total)
  - [ ] Create checkout form component with name, phone, address fields
  - [ ] Add client-side validation (Zod schema or native validation)

- [ ] **Task 2: Create Order API Endpoint** (AC: #3)
  - [ ] Create `/app/api/orders/route.ts`
  - [ ] Implement POST handler
  - [ ] Validate request body (customer info, item_id, quantity, restaurant_id)
  - [ ] Calculate total_amount server-side
  - [ ] Insert order into database using Prisma
  - [ ] Return JSON response with order_id and success status

- [ ] **Task 3: Create Confirmation Page** (AC: #4)
  - [ ] Create `/app/[restaurant-slug]/confirmation/page.tsx`
  - [ ] Fetch order by `order_id` from query params
  - [ ] Display success message with order details
  - [ ] Add "Back to Menu" link

- [ ] **Task 4: Integration Testing** (AC: All)
  - [ ] Complete flow: Menu → Checkout → Submit → Confirmation
  - [ ] Verify order appears in database with correct data
  - [ ] Test form validation (empty fields, invalid phone)
  - [ ] Test quantity changes update total correctly
  - [ ] Test mobile responsiveness

## Dev Notes

### Checkout Page Implementation

**File:** `/app/[restaurant-slug]/checkout/page.tsx`

```typescript
import { prisma } from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import CheckoutForm from '@/components/customer/CheckoutForm';

interface PageProps {
  params: { 'restaurant-slug': string };
  searchParams: { item_id?: string };
}

export default async function CheckoutPage({ params, searchParams }: PageProps) {
  const { item_id } = searchParams;
  const slug = params['restaurant-slug'];

  // Validate item_id exists
  if (!item_id) {
    redirect(`/${slug}`);
  }

  // Fetch menu item and restaurant
  const menuItem = await prisma.menuItem.findUnique({
    where: { id: parseInt(item_id) },
    include: { restaurant: true }
  });

  if (!menuItem || menuItem.restaurant.slug !== slug.toLowerCase()) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      {/* Order Summary */}
      <div className="bg-gray-50 p-6 rounded-lg mb-8">
        <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
        <div className="flex justify-between items-center">
          <div>
            <p className="font-medium">{menuItem.name}</p>
            <p className="text-gray-600">${menuItem.price.toFixed(2)} each</p>
          </div>
        </div>
      </div>

      {/* Checkout Form */}
      <CheckoutForm
        menuItem={menuItem}
        restaurantSlug={slug}
        restaurantId={menuItem.restaurant_id}
      />
    </div>
  );
}
```

### Checkout Form Component

**File:** `/components/customer/CheckoutForm.tsx`

```typescript
'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface CheckoutFormProps {
  menuItem: { id: number; name: string; price: number };
  restaurantSlug: string;
  restaurantId: number;
}

export default function CheckoutForm({ menuItem, restaurantSlug, restaurantId }: CheckoutFormProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const total = menuItem.price * quantity;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurant_id: restaurantId,
          customer_name: formData.get('name'),
          customer_phone: formData.get('phone'),
          customer_address: formData.get('address'),
          item_id: menuItem.id,
          quantity,
          total_amount: total
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to place order');
      }

      // Redirect to confirmation page
      router.push(`/${restaurantSlug}/confirmation?order_id=${data.order_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Quantity Selector */}
      <div>
        <label className="block text-sm font-medium mb-2">Quantity</label>
        <select
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value))}
          className="w-full border rounded-lg px-4 py-2"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>

      {/* Total */}
      <div className="text-right">
        <p className="text-2xl font-bold text-green-600">
          Total: ${total.toFixed(2)}
        </p>
      </div>

      {/* Customer Info Fields */}
      <div>
        <label className="block text-sm font-medium mb-2">Full Name *</label>
        <input
          type="text"
          name="name"
          required
          className="w-full border rounded-lg px-4 py-2"
          placeholder="John Doe"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Phone Number *</label>
        <input
          type="tel"
          name="phone"
          required
          pattern="[0-9\-\+\(\)\s]+"
          className="w-full border rounded-lg px-4 py-2"
          placeholder="(555) 123-4567"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Delivery Address *</label>
        <textarea
          name="address"
          required
          rows={3}
          className="w-full border rounded-lg px-4 py-2"
          placeholder="123 Main St, City, State 12345"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
      >
        {loading ? 'Placing Order...' : 'Place Order'}
      </button>
    </form>
  );
}
```

### Orders API Endpoint

**File:** `/app/api/orders/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      restaurant_id,
      customer_name,
      customer_phone,
      customer_address,
      item_id,
      quantity,
      total_amount
    } = body;

    // Validation
    if (!restaurant_id || !customer_name || !customer_phone || !customer_address || !item_id || !quantity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify menu item exists and calculate total server-side
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: item_id }
    });

    if (!menuItem) {
      return NextResponse.json(
        { error: 'Menu item not found' },
        { status: 404 }
      );
    }

    const calculatedTotal = menuItem.price * quantity;

    // Create order
    const order = await prisma.order.create({
      data: {
        restaurant_id,
        customer_name,
        customer_phone,
        customer_address,
        items: JSON.stringify([{
          item_id,
          name: menuItem.name,
          price: menuItem.price,
          quantity
        }]),
        total_amount: calculatedTotal,
        status: 'pending'
      }
    });

    return NextResponse.json({
      success: true,
      order_id: order.id
    });

  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
```

### Confirmation Page

**File:** `/app/[restaurant-slug]/confirmation/page.tsx`

```typescript
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';

interface PageProps {
  params: { 'restaurant-slug': string };
  searchParams: { order_id?: string };
}

export default async function ConfirmationPage({ params, searchParams }: PageProps) {
  const { order_id } = searchParams;
  const slug = params['restaurant-slug'];

  if (!order_id) {
    notFound();
  }

  const order = await prisma.order.findUnique({
    where: { id: parseInt(order_id) },
    include: { restaurant: true }
  });

  if (!order || order.restaurant.slug !== slug.toLowerCase()) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
      <div className="bg-green-50 border-2 border-green-200 rounded-lg p-8 mb-8">
        <div className="text-6xl mb-4">✓</div>
        <h1 className="text-3xl font-bold text-green-800 mb-2">Order Confirmed!</h1>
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

### Database Schema Reference

**Required fields in `orders` table:**
```prisma
model Order {
  id               Int      @id @default(autoincrement())
  restaurant_id    Int
  customer_name    String
  customer_phone   String
  customer_address String
  items            String   // JSON string for MVP
  total_amount     Decimal  @db.Decimal(10, 2)
  status           String   @default("pending")
  created_at       DateTime @default(now())

  restaurant       Restaurant @relation(fields: [restaurant_id], references: [id])
}
```

### Testing Checklist

**Manual Tests:**
- [ ] Visit checkout without item_id → Redirects to menu
- [ ] Visit checkout with invalid item_id → 404
- [ ] Valid checkout → Form displays with item and price
- [ ] Change quantity → Total updates correctly
- [ ] Submit empty form → Validation errors show
- [ ] Submit invalid phone → Validation error
- [ ] Submit valid form → Order creates, redirects to confirmation
- [ ] Confirmation page shows correct order details
- [ ] Check database → Order record exists with all fields
- [ ] Test on mobile device

### Integration Points

**Depends on:**
- Story 1: Database schema (orders table)
- Story 7: Menu page with "Order Now" button passing item_id

**Enables:**
- Story 9: Stripe payment integration (will add payment before order creation)

### Success Criteria Summary

**This story is complete when:**
1. Customer can access checkout page from menu item
2. Form collects name, phone, address with validation
3. Quantity selector updates total dynamically
4. Order submits to API and saves to database
5. Confirmation page displays order details
6. Mobile-responsive layout works
7. All tests pass

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

- [ ] Checkout page created at `/app/[restaurant-slug]/checkout/page.tsx`
- [ ] CheckoutForm component created with validation
- [ ] Quantity selector with 1-10 options working
- [ ] Total calculation updates dynamically
- [ ] POST `/api/orders` endpoint created
- [ ] Server-side validation implemented
- [ ] Order creation saves to database
- [ ] Confirmation page created
- [ ] Order details display correctly
- [ ] Mobile testing completed
- [ ] All acceptance criteria verified

### File List

_To be filled by dev agent with actual files created_

**Expected files:**
- `app/[restaurant-slug]/checkout/page.tsx` - Checkout page
- `components/customer/CheckoutForm.tsx` - Form component
- `app/api/orders/route.ts` - Order creation API
- `app/[restaurant-slug]/confirmation/page.tsx` - Success page
