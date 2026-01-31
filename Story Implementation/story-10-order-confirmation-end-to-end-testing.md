# Story 10: Order Confirmation & End-to-End Testing

Status: ready-for-dev

## Story

As a **development team**,
I want **to complete the order confirmation flow and perform comprehensive end-to-end testing**,
so that **the MVP system works cohesively from admin setup through customer order to restaurant notification**.

## Acceptance Criteria

1. **Order Confirmation Page Enhancement**
   - Confirmation page at `/[restaurant-slug]/confirmation` displays complete order details
   - Shows order number, customer name, phone, delivery address, items ordered, and total amount
   - Professional success styling with clear visual feedback
   - "Back to Menu" link for customers to place additional orders

2. **SSE Order Notification Integration**
   - When webhook creates order, trigger SSE event to notify restaurant dashboard
   - Restaurant dashboard receives real-time notification within 2 seconds
   - Order appears in dashboard feed immediately after payment success
   - Browser notification/sound alert working (reuse Story 6 implementation)

3. **End-to-End Flow Testing**
   - **Admin Flow:** Create restaurant → Build menu → Generate credentials (all working)
   - **Restaurant Flow:** Login → View empty dashboard → Receive order notification
   - **Customer Flow:** Visit order page → Place order → Pay with Stripe → See confirmation
   - **Integration:** Order appears on restaurant dashboard within 2 seconds of payment
   - Document any bugs discovered and fix them

4. **Database Seed Script**
   - Create `prisma/seed.ts` with test data
   - Include 1 admin user, 1-2 test restaurants, 2-3 menu items per restaurant
   - Include 2-3 sample orders for testing dashboard display
   - Document how to run seed: `npx prisma db seed`

5. **Basic README Documentation**
   - Installation instructions
   - Environment setup (`.env.local` template)
   - Database setup and seeding
   - Running dev server
   - Stripe CLI webhook testing
   - Test credentials for all user types

## Tasks / Subtasks

- [ ] **Task 1: Enhance Confirmation Page** (AC: #1)
  - [ ] Verify confirmation page exists from Story 9
  - [ ] Ensure all order details display correctly
  - [ ] Add professional styling and success message
  - [ ] Test with various order scenarios

- [ ] **Task 2: Connect Webhook to SSE** (AC: #2)
  - [ ] In `/api/stripe/webhook/route.ts`, after creating order, trigger SSE event
  - [ ] Import SSE broadcasting mechanism (from Story 6)
  - [ ] Broadcast new order event to restaurant's SSE channel
  - [ ] Test real-time delivery to dashboard

- [ ] **Task 3: Create Database Seed Script** (AC: #4)
  - [ ] Create `/prisma/seed.ts` file
  - [ ] Add admin user: username "admin", password "admin123"
  - [ ] Add test restaurant: "Test Pizza Place" with slug "test-pizza"
  - [ ] Add 2-3 menu items with realistic data
  - [ ] Add sample orders for visual testing
  - [ ] Update `package.json` with prisma seed config
  - [ ] Test: `npx prisma db seed`

- [ ] **Task 4: End-to-End Manual Testing** (AC: #3)
  - [ ] Reset database: `npx prisma migrate reset`
  - [ ] Run seed script
  - [ ] Test Admin Flow:
    - [ ] Login as admin
    - [ ] Create new restaurant "Test Restaurant 2"
    - [ ] Add menu item with image
    - [ ] Generate restaurant credentials
  - [ ] Test Restaurant Flow:
    - [ ] Login with generated credentials
    - [ ] Verify dashboard loads
    - [ ] Keep dashboard open in one browser tab
  - [ ] Test Customer Flow:
    - [ ] Open restaurant order page in separate browser
    - [ ] Add item to cart
    - [ ] Fill checkout form
    - [ ] Complete Stripe payment (test card 4242...)
    - [ ] Verify confirmation page shows
  - [ ] Test Real-Time Integration:
    - [ ] Verify order appears on restaurant dashboard immediately
    - [ ] Check notification sound/alert triggers
    - [ ] Verify order details are complete
  - [ ] Document any bugs found

- [ ] **Task 5: Bug Fixes** (AC: #3)
  - [ ] Fix any issues discovered during testing
  - [ ] Verify fixes work end-to-end
  - [ ] Re-test complete flow after fixes

- [ ] **Task 6: Create README Documentation** (AC: #5)
  - [ ] Create or update `/README.md`
  - [ ] Add installation steps
  - [ ] Document environment variables needed
  - [ ] Add database setup instructions
  - [ ] Document Stripe CLI webhook forwarding
  - [ ] List test credentials for all user types
  - [ ] Add troubleshooting section

## Dev Notes

### SSE Integration Point

**File:** `/app/api/stripe/webhook/route.ts` (modify existing)

After successfully creating the order, broadcast SSE event:

```typescript
// After order creation in webhook handler:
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

// Trigger SSE broadcast to restaurant dashboard
// Import your SSE broadcast mechanism from Story 6
const restaurantId = parseInt(metadata.restaurant_id);
broadcastToRestaurant(restaurantId, {
  type: 'new_order',
  order: {
    id: order.id,
    customer_name: metadata.customer_name,
    customer_phone: metadata.customer_phone,
    customer_address: metadata.customer_address,
    items: metadata.item_name,
    total_amount: metadata.total_amount,
    created_at: new Date().toISOString(),
  }
});
```

### Database Seed Script

**File:** `/prisma/seed.ts`

```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password_hash: adminPassword,
      role: 'admin',
    },
  });
  console.log('✅ Admin user created');

  // Create test restaurant
  const restaurant = await prisma.restaurant.upsert({
    where: { slug: 'test-pizza' },
    update: {},
    create: {
      name: 'Test Pizza Place',
      slug: 'test-pizza',
    },
  });
  console.log('✅ Test restaurant created');

  // Create restaurant user
  const restaurantPassword = await bcrypt.hash('pizza123', 10);
  const restaurantUser = await prisma.user.upsert({
    where: { username: 'testpizza' },
    update: {},
    create: {
      username: 'testpizza',
      password_hash: restaurantPassword,
      role: 'restaurant',
      restaurant_id: restaurant.id,
    },
  });
  console.log('✅ Restaurant user created');

  // Create menu items
  const menuItems = await Promise.all([
    prisma.menuItem.create({
      data: {
        restaurant_id: restaurant.id,
        name: 'Margherita Pizza',
        price: 12.99,
        image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002',
      },
    }),
    prisma.menuItem.create({
      data: {
        restaurant_id: restaurant.id,
        name: 'Pepperoni Pizza',
        price: 14.99,
        image_url: 'https://images.unsplash.com/photo-1628840042765-356cda07504e',
      },
    }),
  ]);
  console.log('✅ Menu items created');

  // Create sample orders
  await prisma.order.create({
    data: {
      restaurant_id: restaurant.id,
      customer_name: 'John Doe',
      customer_phone: '555-0100',
      customer_address: '123 Main St, Anytown, USA',
      items: JSON.stringify([{
        item_id: menuItems[0].id,
        name: 'Margherita Pizza',
        quantity: 2,
      }]),
      total_amount: 25.98,
      payment_intent_id: 'pi_test_' + Date.now(),
      status: 'paid',
    },
  });
  console.log('✅ Sample orders created');

  console.log('🎉 Seed complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

**Update `package.json`:**

```json
{
  "prisma": {
    "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
  }
}
```

### README Template

**File:** `/README.md`

```markdown
# Restaurant Online Ordering System - MVP

Fixed-fee online ordering platform for restaurants.

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Stripe account (test mode)
- Stripe CLI (for webhook testing)

## Installation

1. Clone repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create `.env.local` file:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/restaurant_ordering"

   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...

   NEXTAUTH_SECRET=your-secret-key-here
   NEXTAUTH_URL=http://localhost:3000
   ```

4. Set up database:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. Start Stripe webhook forwarding (separate terminal):
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

6. Start development server:
   ```bash
   npm run dev
   ```

7. Open http://localhost:3000

## Test Credentials

**Admin:**
- URL: http://localhost:3000/admin/login
- Username: `admin`
- Password: `admin123`

**Test Restaurant:**
- URL: http://localhost:3000/restaurant/login
- Username: `testpizza`
- Password: `pizza123`

**Customer Order Page:**
- URL: http://localhost:3000/test-pizza

**Stripe Test Card:**
- Card: `4242 4242 4242 4242`
- Expiry: Any future date
- CVC: Any 3 digits

## Testing End-to-End Flow

1. Login as admin → Create restaurant → Build menu → Generate credentials
2. Login as restaurant user → Keep dashboard open
3. Visit customer order page → Place order → Pay with test card
4. Verify order appears on restaurant dashboard in real-time

## Troubleshooting

**Database Issues:**
```bash
npx prisma migrate reset
npx prisma db seed
```

**Stripe Webhooks Not Working:**
- Verify Stripe CLI is running: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
- Copy webhook secret to `.env.local`
- Restart Next.js dev server

## Tech Stack

- Next.js 15
- TypeScript
- Prisma + PostgreSQL
- Stripe Payment Processing
- Server-Sent Events (SSE)
- Next-Auth
```

### Testing Checklist

**Pre-Testing Setup:**
- [ ] Database reset and seeded
- [ ] Stripe CLI forwarding webhooks
- [ ] Dev server running
- [ ] Three browser windows ready (admin, restaurant, customer)

**Admin Flow Test:**
- [ ] Can login to admin portal
- [ ] Can create new restaurant
- [ ] Can add menu items with images
- [ ] Can generate restaurant credentials
- [ ] Restaurant URL is accessible

**Restaurant Flow Test:**
- [ ] Can login with generated credentials
- [ ] Dashboard loads successfully
- [ ] Dashboard shows empty state or seed orders
- [ ] SSE connection established (check network tab)

**Customer Flow Test:**
- [ ] Restaurant order page loads
- [ ] Menu item displays correctly
- [ ] Can click "Order Now"
- [ ] Checkout form accepts input
- [ ] "Place Order" redirects to Stripe
- [ ] Test card payment succeeds
- [ ] Confirmation page shows order details

**Integration Test:**
- [ ] Order appears on restaurant dashboard within 2 seconds
- [ ] Order details are accurate and complete
- [ ] Notification sound/alert triggers
- [ ] Multiple restaurant users all receive notification

**Error Handling:**
- [ ] Cancel Stripe payment → Returns to checkout with error
- [ ] Invalid Stripe card → Shows error message
- [ ] Missing webhook → Still works with session verification

### Known Integration Points

**Dependencies:**
- Story 1: Database schema (tables exist)
- Story 2: Admin authentication (admin portal works)
- Story 5: Restaurant authentication (restaurant portal works)
- Story 6: SSE real-time updates (broadcasting mechanism)
- Story 7: Customer order page (displays menu)
- Story 8: Checkout form (collects customer info)
- Story 9: Stripe payment integration (webhook creates orders)

**This Story Completes:**
- Full MVP functionality
- End-to-end order flow
- All three user types working together
- Real-time notifications functioning
- System ready for pilot restaurant testing

### Success Criteria Summary

**This story is complete when:**
1. Confirmation page displays complete order information
2. Webhook successfully triggers SSE broadcast to restaurant
3. Order appears on restaurant dashboard in real-time after payment
4. Database seed script creates test data successfully
5. README documents all setup and testing procedures
6. Complete end-to-end flow tested and working
7. All bugs discovered during testing are fixed
8. System is ready for first pilot restaurant deployment

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

- [ ] Confirmation page verified and enhanced
- [ ] SSE broadcast integrated into webhook handler
- [ ] Database seed script created and tested
- [ ] `package.json` updated with seed config
- [ ] README.md created with complete documentation
- [ ] End-to-end testing completed successfully
- [ ] All three user flows working cohesively
- [ ] Real-time order notification verified (< 2 sec latency)
- [ ] Test credentials documented
- [ ] All bugs fixed and retested
- [ ] System validated as ready for pilot deployment

### File List

_To be filled by dev agent with actual files created/modified_

**Expected files:**
- `prisma/seed.ts` - Database seed script (NEW)
- `package.json` - Updated with prisma seed config (MODIFIED)
- `README.md` - Complete setup and testing documentation (NEW or MODIFIED)
- `app/api/stripe/webhook/route.ts` - SSE trigger added (MODIFIED)
- `app/[restaurant-slug]/confirmation/page.tsx` - Enhanced if needed (VERIFY/MODIFY)
- Testing documentation with bugs found and fixed
