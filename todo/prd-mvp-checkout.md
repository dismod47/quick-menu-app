# PRD: MVP Checkout & Order System

**Product**: Restaurant Online Ordering Platform
**Feature**: Customer Checkout & Restaurant Order Management
**Version**: 1.0 (MVP)
**Author**: John (PM)
**Date**: 2026-01-30
**Status**: Draft

---

## 1. Overview

### 1.1 Problem Statement

The platform currently allows restaurants to create and manage menus, and customers can browse menus at `/{restaurant-slug}`. However, customers cannot actually place orders. The "Order" buttons on menu items are non-functional, and there is no checkout flow, payment processing, or order management system.

### 1.2 Objective

Enable customers to order food online for pickup. This includes:
- Adding items to a cart
- Checking out with payment
- Restaurant receiving and managing orders

### 1.3 Scope

**In Scope (MVP)**:
- Cart functionality (add, update, remove items)
- Guest checkout (no account required)
- Stripe payment integration
- Order creation and storage
- Restaurant order dashboard with status management
- Stock availability (in/out of stock per item)
- Restaurant hours enforcement

**Out of Scope (Future)**:
- Customer accounts and order history
- SMS/email notifications
- Real-time order updates (WebSocket)
- Delivery support
- Multiple payment providers
- Tipping
- Promo codes/discounts
- Order modification after submission

---

## 2. User Stories

### 2.1 Customer Stories

| ID | Story | Priority |
|----|-------|----------|
| C1 | As a customer, I want to add menu items to my cart so I can order multiple items at once | Must Have |
| C2 | As a customer, I want to select customizations (size, toppings, etc.) when adding items so I get exactly what I want | Must Have |
| C3 | As a customer, I want to see my cart total update in real-time so I know what I'll pay | Must Have |
| C4 | As a customer, I want to adjust quantities or remove items from my cart | Must Have |
| C5 | As a customer, I want to select a pickup time so I know when to arrive | Must Have |
| C6 | As a customer, I want to pay securely with my card so I don't have to pay at pickup | Must Have |
| C7 | As a customer, I want to see an order confirmation with details so I know my order went through | Must Have |
| C8 | As a customer, I want to add special instructions to my order so the restaurant knows my preferences | Should Have |
| C9 | As a customer, I want to see if an item is out of stock so I don't try to order unavailable items | Must Have |
| C10 | As a customer, I want to be prevented from ordering outside restaurant hours | Must Have |

### 2.2 Restaurant Stories

| ID | Story | Priority |
|----|-------|----------|
| R1 | As a restaurant, I want to see incoming orders so I can prepare them | Must Have |
| R2 | As a restaurant, I want to see order details (items, customizations, notes) so I know what to make | Must Have |
| R3 | As a restaurant, I want to update order status (preparing, ready) so I can track progress | Must Have |
| R4 | As a restaurant, I want to mark items as out of stock so customers can't order unavailable items | Must Have |
| R5 | As a restaurant, I want to see customer contact info so I can reach them if needed | Must Have |

---

## 3. Functional Requirements

### 3.1 Cart System

#### 3.1.1 Cart State
- Cart persists in browser localStorage (survives page refresh)
- Cart is specific to one restaurant (switching restaurants clears cart)
- Cart state includes:
  ```typescript
  interface CartItem {
    menuItemId: number
    menuItemName: string
    basePrice: number
    quantity: number
    customizations: SelectedCustomization[]
    lineTotal: number  // (basePrice + customization deltas) * quantity
  }

  interface Cart {
    restaurantId: number
    restaurantSlug: string
    restaurantName: string
    items: CartItem[]
    subtotal: number
    specialInstructions: string
  }
  ```

#### 3.1.2 Cart Operations
| Operation | Behavior |
|-----------|----------|
| Add item | Opens customization modal if item has customizations, then adds to cart. If identical item+customizations exists, increment quantity |
| Update quantity | Change quantity via +/- buttons or direct input. Minimum 1, remove if 0 |
| Remove item | Remove item from cart entirely |
| Clear cart | Remove all items (with confirmation) |

#### 3.1.3 Cart UI
- **Cart Icon**: Persistent in header, shows item count badge
- **Cart Drawer**: Slides in from right side (existing `CartDrawer.tsx` component)
- **Cart Contents**: List of items with name, customizations, quantity controls, line total
- **Cart Footer**: Subtotal, "Checkout" button

### 3.2 Checkout Flow

#### 3.2.1 Checkout Page Route
`/{restaurant-slug}/checkout`

#### 3.2.2 Checkout Form Fields

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| Customer Name | text | Yes | 2-100 characters |
| Phone Number | tel | Conditional* | Valid phone format |
| Email | email | Conditional* | Valid email format |
| Pickup Time | select | Yes | Options: 15min, 30min, 45min, 1hr |
| Special Instructions | textarea | No | Max 500 characters |

*At least one of Phone or Email is required.

#### 3.2.3 Checkout Page Sections
1. **Order Summary** - Read-only list of cart items with totals
2. **Customer Information** - Form fields above
3. **Pickup Time Selection** - Dropdown with time options
4. **Special Instructions** - Optional textarea
5. **Payment** - Stripe Elements card input
6. **Place Order Button** - Submits payment and creates order

#### 3.2.4 Pre-Checkout Validation
Before showing checkout page:
1. Verify cart is not empty
2. Verify restaurant is currently open (based on `hours` field)
3. Verify all items in cart are still in stock
4. If validation fails, show appropriate error and block checkout

### 3.3 Stock Management

#### 3.3.1 Database Change
Add to `MenuItem` model:
```prisma
in_stock  Boolean  @default(true)
```

#### 3.3.2 Menu Editor Changes
- Add "In Stock" toggle to each menu item card
- Toggle appears near the visibility (is_active) toggle
- Out of stock items show visual indicator (e.g., "Out of Stock" badge)

#### 3.3.3 Public Menu Behavior
- Out of stock items show "Out of Stock" overlay/badge
- "Add to Cart" button disabled for out of stock items
- Out of stock items remain visible (not hidden) so customers know they exist

#### 3.3.4 Cart Behavior
- At checkout, re-validate all cart items are in stock
- If item became out of stock after being added to cart, show error message and prevent checkout until item is removed

### 3.4 Restaurant Hours Enforcement

#### 3.4.1 Hours Data Structure
Existing `hours` field on Restaurant (Json):
```json
{
  "monday": "9:00 AM - 9:00 PM",
  "tuesday": "9:00 AM - 9:00 PM",
  "wednesday": "9:00 AM - 9:00 PM",
  "thursday": "9:00 AM - 9:00 PM",
  "friday": "9:00 AM - 10:00 PM",
  "saturday": "10:00 AM - 10:00 PM",
  "sunday": "Closed"
}
```

#### 3.4.2 Enforcement Rules
- If current time is outside restaurant hours, show "Currently Closed" banner
- Disable "Checkout" button when closed
- Show next opening time if closed
- Allow browsing menu and adding to cart even when closed (but block checkout)

### 3.5 Payment Processing

#### 3.5.1 Payment Provider
Stripe (using Stripe Elements for PCI compliance)

#### 3.5.2 Payment Flow
1. Customer fills checkout form and clicks "Place Order"
2. Frontend validates form fields
3. Frontend calls `POST /api/orders/create-payment-intent` with order details
4. Backend creates Stripe PaymentIntent, returns `clientSecret`
5. Frontend uses Stripe.js to confirm payment with card details
6. On payment success, frontend calls `POST /api/orders` to create order
7. Backend verifies payment succeeded via PaymentIntent ID
8. Backend creates Order record with status "confirmed"
9. Frontend redirects to confirmation page

#### 3.5.3 Payment Failure Handling
- Show Stripe's error message to user
- Do not create order
- Allow retry

### 3.6 Order Management

#### 3.6.1 Order Status Flow
```
[Payment Success] → confirmed → preparing → ready → picked_up
```

| Status | Meaning |
|--------|---------|
| confirmed | Payment received, order accepted |
| preparing | Kitchen is making the order |
| ready | Order ready for customer pickup |
| picked_up | Customer has collected the order |

#### 3.6.2 Order Data Structure
Update `Order` model:
```prisma
model Order {
  id                 Int       @id @default(autoincrement())
  restaurant_id      Int
  order_number       String    @unique  // Human-readable, e.g., "ORD-1234"
  customer_name      String
  customer_phone     String?
  customer_email     String?
  items              Json      // Array of cart items with full details
  subtotal           Float
  tax                Float     @default(0)
  total              Float
  special_instructions String?
  pickup_time        DateTime
  status             String    @default("confirmed")  // confirmed, preparing, ready, picked_up
  payment_intent_id  String
  created_at         DateTime  @default(now())
  updated_at         DateTime  @updatedAt

  restaurant         Restaurant @relation(fields: [restaurant_id], references: [id])

  @@index([restaurant_id, status])
  @@index([restaurant_id, created_at])
}
```

#### 3.6.3 Order Number Generation
Format: `ORD-XXXX` where XXXX is a sequential number per restaurant, resetting daily.
Example: First order of the day = `ORD-0001`, second = `ORD-0002`, etc.

### 3.7 Restaurant Order Dashboard

#### 3.7.1 Route
`/restaurant/dashboard` (existing page, needs enhancement)

#### 3.7.2 Dashboard Layout
- **Header**: Restaurant name, current date/time
- **Order Queue**: List of today's orders, sorted by pickup time
- **Order Cards**: Detailed view of each order

#### 3.7.3 Order Card Contents
- Order number (prominent)
- Customer name
- Contact info (phone and/or email)
- Pickup time (highlighted if soon)
- Status badge (color-coded)
- Items list:
  - Item name
  - Quantity
  - Customizations (if any)
- Special instructions (highlighted if present)
- Order total
- Status action buttons

#### 3.7.4 Status Actions
| Current Status | Available Actions |
|----------------|-------------------|
| confirmed | "Start Preparing" button |
| preparing | "Mark Ready" button |
| ready | "Mark Picked Up" button |
| picked_up | No actions (archived view) |

#### 3.7.5 Order Filtering
- Default view: Active orders (confirmed, preparing, ready)
- Toggle to view completed orders (picked_up)
- Filter by status

---

## 4. API Endpoints

### 4.1 New Endpoints

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| POST | `/api/orders/create-payment-intent` | Create Stripe PaymentIntent | None (public) |
| POST | `/api/orders` | Create order after payment | None (public) |
| GET | `/api/orders/[orderNumber]` | Get order by number (for confirmation page) | None (public) |
| GET | `/api/restaurant/orders` | Get orders for restaurant | Restaurant |
| PUT | `/api/restaurant/orders/[id]/status` | Update order status | Restaurant |
| PUT | `/api/admin/menu-items/[id]/stock` | Toggle item stock status | Admin/Restaurant |

### 4.2 Endpoint Details

#### POST `/api/orders/create-payment-intent`
**Request:**
```json
{
  "restaurantId": 1,
  "items": [
    {
      "menuItemId": 5,
      "quantity": 2,
      "customizations": [...]
    }
  ],
  "subtotal": 25.98
}
```

**Response:**
```json
{
  "clientSecret": "pi_xxx_secret_xxx",
  "paymentIntentId": "pi_xxx"
}
```

**Validation:**
- Verify restaurant exists and is open
- Verify all items exist, are active, and in stock
- Recalculate subtotal server-side to prevent tampering

#### POST `/api/orders`
**Request:**
```json
{
  "restaurantId": 1,
  "paymentIntentId": "pi_xxx",
  "customerName": "John Doe",
  "customerPhone": "555-1234",
  "customerEmail": "john@example.com",
  "items": [...],
  "subtotal": 25.98,
  "total": 25.98,
  "specialInstructions": "No onions please",
  "pickupTime": "2026-01-30T18:30:00Z"
}
```

**Response:**
```json
{
  "orderNumber": "ORD-0042",
  "status": "confirmed",
  "pickupTime": "2026-01-30T18:30:00Z"
}
```

**Validation:**
- Verify PaymentIntent succeeded via Stripe API
- Verify PaymentIntent hasn't been used for another order
- Recalculate totals server-side

---

## 5. UI/UX Specifications

### 5.1 Public Menu Changes

#### Cart Icon (Header)
- Position: Top right of menu page
- Shows: Shopping bag icon with badge showing item count
- Clicking opens CartDrawer

#### Menu Item Card Changes
- Out of stock items: Gray overlay + "Out of Stock" badge
- "Add to Cart" button: Disabled when out of stock
- Clicking "Add to Cart" on item with customizations: Opens customization modal

#### Customization Modal
- Appears when adding item with customizations
- Shows all customization groups
- Required groups marked with asterisk
- Price deltas shown next to options
- "Add to Cart" button shows final price with customizations

### 5.2 Cart Drawer

- Width: 400px (slides from right)
- Header: "Your Order" + restaurant name + close button
- Empty state: "Your cart is empty" + "Browse Menu" link
- Item list: Scrollable
- Each item shows:
  - Name
  - Customizations (smaller text)
  - Quantity controls (+/-)
  - Line total
  - Remove button (trash icon)
- Footer (sticky):
  - Subtotal
  - "Checkout" button (full width)
  - "Checkout" disabled if restaurant closed (with message)

### 5.3 Checkout Page

#### Layout
- Two columns on desktop (order summary left, form right)
- Single column on mobile (form top, summary bottom)

#### Closed Restaurant State
- If restaurant currently closed:
  - Show prominent "Restaurant Closed" banner
  - Show next opening time
  - Disable payment form
  - Show "Order will be available when restaurant opens"

### 5.4 Order Confirmation Page

#### Route
`/{restaurant-slug}/order/[orderNumber]`

#### Contents
- Success icon/animation
- "Order Confirmed!" heading
- Order number (large, prominent)
- Pickup time
- Restaurant name and address
- Customer name
- Order summary (collapsible)
- "Order Another" button (returns to menu)

### 5.5 Restaurant Dashboard Updates

#### Order Card Design
- Card-based layout (not table)
- Color-coded status indicator:
  - Confirmed: Blue
  - Preparing: Orange
  - Ready: Green
  - Picked Up: Gray
- Pickup time countdown (e.g., "Due in 15 min")
- Action buttons prominent at bottom of card

---

## 6. Technical Implementation Notes

### 6.1 Database Schema Changes

```prisma
// Add to MenuItem
in_stock  Boolean  @default(true)

// Update Order model (see section 3.6.2)
```

### 6.2 New Dependencies

```json
{
  "@stripe/stripe-js": "^x.x.x",
  "@stripe/react-stripe-js": "^x.x.x",
  "stripe": "^x.x.x"
}
```

### 6.3 Environment Variables

```env
STRIPE_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

### 6.4 File Structure (New Files)

```
app/
├── [slug]/
│   ├── checkout/
│   │   └── page.tsx              # Checkout page
│   └── order/
│       └── [orderNumber]/
│           └── page.tsx          # Order confirmation page
│
└── api/
    ├── orders/
    │   ├── route.ts              # POST: Create order
    │   ├── create-payment-intent/
    │   │   └── route.ts          # POST: Create PaymentIntent
    │   └── [orderNumber]/
    │       └── route.ts          # GET: Get order details
    │
    └── restaurant/
        └── orders/
            ├── route.ts          # GET: List restaurant orders
            └── [id]/
                └── status/
                    └── route.ts  # PUT: Update order status

components/
├── cart/
│   ├── CartDrawer.tsx            # Update existing
│   ├── CartItem.tsx              # New: Individual cart item
│   ├── CartContext.tsx           # New: Cart state provider
│   └── AddToCartModal.tsx        # New: Customization selection
│
├── checkout/
│   ├── CheckoutForm.tsx          # New: Customer info form
│   ├── PaymentForm.tsx           # New: Stripe Elements wrapper
│   ├── OrderSummary.tsx          # New: Cart summary for checkout
│   └── PickupTimeSelect.tsx      # New: Time dropdown
│
└── restaurant/
    ├── OrderCard.tsx             # New: Order display card
    ├── OrderList.tsx             # New: Order queue
    └── StatusButton.tsx          # New: Status action button

lib/
├── stripe.ts                     # New: Stripe client setup
├── cart.ts                       # New: Cart utilities
└── hours.ts                      # New: Restaurant hours utilities
```

---

## 7. Acceptance Criteria

### 7.1 Cart System
- [ ] Customer can add items to cart from menu
- [ ] Customer can add items with customizations
- [ ] Cart persists across page refresh
- [ ] Cart shows correct item count and totals
- [ ] Customer can update quantities
- [ ] Customer can remove items
- [ ] Cart clears when switching restaurants

### 7.2 Checkout
- [ ] Checkout page accessible from cart
- [ ] Form validates required fields
- [ ] At least one contact method (phone or email) required
- [ ] Pickup time options shown correctly
- [ ] Special instructions field works
- [ ] Cannot checkout when restaurant is closed
- [ ] Cannot checkout with out-of-stock items

### 7.3 Payment
- [ ] Stripe Elements loads correctly
- [ ] Payment processes successfully
- [ ] Payment errors shown to user
- [ ] Order only created after successful payment

### 7.4 Order Confirmation
- [ ] Confirmation page shows after successful order
- [ ] Order number displayed prominently
- [ ] Pickup time and restaurant info shown
- [ ] Order summary available

### 7.5 Stock Management
- [ ] Toggle in menu editor to mark items in/out of stock
- [ ] Out of stock items show badge on public menu
- [ ] Cannot add out of stock items to cart
- [ ] Checkout blocked if cart contains newly out of stock items

### 7.6 Restaurant Dashboard
- [ ] Restaurant can view all orders
- [ ] Order cards show all required information
- [ ] Can update order status
- [ ] Status changes reflected immediately

---

## 8. Success Metrics

| Metric | Target |
|--------|--------|
| Checkout completion rate | > 70% of carts that reach checkout |
| Payment failure rate | < 5% |
| Average time from cart to order | < 3 minutes |
| Order status update latency | < 2 seconds |

---

## 9. Future Considerations

Items explicitly out of scope that should be considered for future iterations:

1. **Customer Accounts**: Order history, saved payment methods, favorites
2. **Notifications**: SMS/email when order ready
3. **Real-time Updates**: WebSocket for live order status
4. **Delivery Support**: Address input, delivery zones, fees
5. **Tipping**: Add tip at checkout
6. **Promo Codes**: Discount codes and coupons
7. **Order Scheduling**: Order ahead for future date/time
8. **Kitchen Display System**: Dedicated kitchen view
9. **Receipt Printing**: Integration with receipt printers
10. **Analytics**: Order volume, popular items, peak hours

---

## 10. Open Questions

1. **Tax Calculation**: Should tax be calculated and shown? If yes, what rate?
2. **Refunds**: Process for refunding orders? (Currently out of scope but may need policy)
3. **Order Timeout**: Should unpicked orders auto-cancel after X hours?

---

## Appendix A: Pickup Time Calculation

Pickup time options based on current time:
- 15 minutes from now
- 30 minutes from now
- 45 minutes from now
- 1 hour from now

Round to nearest 5 minutes for cleaner display.
Example: If current time is 5:23 PM, options would be:
- 5:40 PM (15 min)
- 5:55 PM (30 min)
- 6:10 PM (45 min)
- 6:25 PM (1 hr)

---

## Appendix B: Order Items JSON Structure

```typescript
interface OrderItem {
  menuItemId: number
  menuItemName: string
  basePrice: number
  quantity: number
  customizations: {
    groupId: string
    groupName: string
    selections: {
      optionId: string
      optionLabel: string
      priceDelta: number
    }[]
  }[]
  lineTotal: number
}
```

This stores all information needed to display the order without querying menu items (which may change or be deleted).
