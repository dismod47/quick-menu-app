# QA Checklist - Production Readiness v1

## Overview
Manual QA checklist for Restaurant Online Ordering MVP.
**Excluded from MVP:** Phone notifications

---

## Pre-Testing Setup

### Environment
- [ ] `npm install` runs without errors
- [ ] `.env` file has all required variables:
  - `DATABASE_URL`
  - `DIRECT_URL`
  - `NEXTAUTH_URL=http://localhost:3000`
  - `NEXTAUTH_SECRET`
  - `STRIPE_SECRET_KEY` (test key: `sk_test_...`)
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (test key: `pk_test_...`)
- [ ] `npm run dev` starts without errors
- [ ] Database connection works (no Prisma errors on first page load)

### Create Mock Test Data
Create at least 2 restaurants with varied data:

**Restaurant 1: "Test Burger Joint"**
- [ ] Create via admin dashboard
- [ ] Add banner image
- [ ] Add 5+ menu items across 3 categories (Burgers, Sides, Drinks)
- [ ] Include items WITH customizations (e.g., burger toppings - multiple select)
- [ ] Include items WITHOUT customizations (e.g., drinks)
- [ ] Include at least one item with price-affecting customization (e.g., +$2 for extra patty)
- [ ] Set business hours
- [ ] Add address and phone
- [ ] Generate restaurant credentials
- [ ] Mark 2 items as highlights

**Restaurant 2: "Test Sushi Place"**
- [ ] Create via admin dashboard
- [ ] Add 3+ menu items across 2 categories
- [ ] Include REQUIRED customization (e.g., spice level - must select)
- [ ] Generate restaurant credentials
- [ ] Leave some fields empty (no banner, no description) to test empty states

---

## 1. Admin Dashboard Testing

### Login (/admin/login)
- [ ] Page loads correctly
- [ ] Empty form shows validation errors
- [ ] Wrong password shows error message
- [ ] Correct login (admin/admin123) redirects to dashboard
- [ ] Session persists on page refresh
- [ ] Logout button works

### Dashboard (/admin/dashboard)
- [ ] All restaurants display as cards
- [ ] Restaurant count is accurate
- [ ] Each card shows: name, slug, creation date
- [ ] "Create Restaurant" button visible

### Create Restaurant (/admin/restaurants/new)
- [ ] Form validation: name required (2-100 chars)
- [ ] Slug auto-generates from name
- [ ] Duplicate slug shows error
- [ ] Successful creation redirects to dashboard
- [ ] New restaurant appears in list

### Menu Editor (/admin/restaurants/{id}/menu)
- [ ] Page loads with existing menu items
- [ ] **Banner upload:**
  - [ ] Upload works (JPG/PNG/WebP up to 10MB)
  - [ ] Banner displays correctly
  - [ ] Remove banner works
- [ ] **Restaurant info:**
  - [ ] Edit name, address, phone, description (inline edit)
  - [ ] Edit business hours
  - [ ] Changes save successfully
- [ ] **Menu items:**
  - [ ] Add new item - form validates required fields
  - [ ] Edit existing item
  - [ ] Delete item (with confirmation)
  - [ ] Image upload works for items
  - [ ] Drag-drop reorder within category
  - [ ] Category reorder works
- [ ] **Customizations:**
  - [ ] Add customization group to item
  - [ ] Add options to group
  - [ ] Set single vs multiple selection type
  - [ ] Set required vs optional
  - [ ] Set price delta (positive, negative, zero)
  - [ ] Delete customization group
- [ ] **Highlights section:**
  - [ ] Add items to highlights
  - [ ] Remove items from highlights
  - [ ] Highlights display correctly

### Credentials (/admin/restaurants/{id}/credentials)
- [ ] "Generate Credentials" creates username/password
- [ ] Password displays only once with copy button
- [ ] Regenerate password works
- [ ] Delete credentials works
- [ ] Can login with generated credentials at /restaurant/login

---

## 2. Restaurant Portal Testing

### Login (/restaurant/login)
- [ ] Page loads correctly
- [ ] Wrong credentials show error
- [ ] Correct credentials redirect to /restaurant
- [ ] Cannot access /restaurant/* pages without login

### Landing Page (/restaurant)
- [ ] Shows restaurant name
- [ ] Navigation tiles display: Orders, Menu, History
- [ ] Logout button works
- [ ] Tiles navigate to correct pages

### Live Orders (/restaurant/orders)
- [ ] Page loads with today's orders
- [ ] **Connection status indicator** shows connected (green)
- [ ] **Order display:**
  - [ ] Order number visible
  - [ ] Customer name visible
  - [ ] Items list with customizations
  - [ ] Pickup time displayed
  - [ ] Order total displayed
  - [ ] Special instructions visible (if any)
- [ ] **Status actions:**
  - [ ] "Mark Ready" button works on confirmed orders
  - [ ] "Mark Picked Up" button works on ready orders
  - [ ] Status updates reflect immediately (no refresh needed)
- [ ] **Cancel order:**
  - [ ] Cancel button opens modal
  - [ ] Reason selection works
  - [ ] "Other" allows custom reason
  - [ ] Cancel triggers refund (check Stripe dashboard)
  - [ ] Cancelled orders show cancelled status
- [ ] **Real-time updates:**
  - [ ] New order appears automatically (test by placing order in another tab)
  - [ ] Sound plays on new order
  - [ ] Browser notification appears (if permitted)

### Menu Editor (/restaurant/menu)
- [ ] Only shows OWN restaurant's menu
- [ ] All editing features work (same as admin menu editor)
- [ ] Cannot change restaurant slug
- [ ] Cannot delete restaurant

### Order History (/restaurant/history)
- [ ] Page loads with historical orders
- [ ] **Filters work:**
  - [ ] Date range filter
  - [ ] Status filter (confirmed, ready, picked_up, cancelled)
  - [ ] Search by order number
  - [ ] Search by customer name
  - [ ] Search by phone/email
- [ ] **Pagination:**
  - [ ] Next/previous page buttons work
  - [ ] Page size respected
- [ ] Orders display all relevant info

---

## 3. Customer Flow Testing

### Landing Page (/)
- [ ] Page loads
- [ ] Restaurant list or welcome content displays

### Menu Page (/{restaurant-slug})
- [ ] Page loads with restaurant info
- [ ] Banner image displays (if set)
- [ ] Restaurant name, address, phone display
- [ ] Business hours display correctly
- [ ] **Highlights section:**
  - [ ] Highlighted items appear at top
  - [ ] Horizontal scroll works
- [ ] **Category navigation:**
  - [ ] Sticky nav appears on scroll
  - [ ] Clicking category scrolls to section
- [ ] **Menu items:**
  - [ ] All active items display
  - [ ] Inactive items hidden
  - [ ] Item images display
  - [ ] Prices formatted correctly ($X.XX)
  - [ ] Descriptions display
- [ ] **Add to cart (no customizations):**
  - [ ] Click "Add to Cart" adds directly
  - [ ] Cart count updates
  - [ ] Toast/feedback shown
- [ ] **Add to cart (with customizations):**
  - [ ] Modal opens
  - [ ] Item details shown
  - [ ] Customization groups display
  - [ ] Single-select shows radio buttons
  - [ ] Multi-select shows checkboxes
  - [ ] Required groups marked
  - [ ] Cannot add without required selection
  - [ ] Price updates as options selected
  - [ ] Quantity selector works
  - [ ] "Add to Cart" adds item with selections

### Cart Drawer
- [ ] Floating cart button visible (when items in cart)
- [ ] Badge shows item count
- [ ] Click opens drawer
- [ ] **Cart contents:**
  - [ ] Restaurant name shown
  - [ ] All items listed
  - [ ] Customizations shown per item
  - [ ] Item prices correct (base + customizations)
  - [ ] Quantity shown
- [ ] **Quantity controls:**
  - [ ] + increases quantity
  - [ ] - decreases quantity
  - [ ] Hitting 0 removes item (or shows remove button)
- [ ] **Remove item** works
- [ ] **Subtotal** calculates correctly
- [ ] **Clear cart** button works
- [ ] **Close drawer** works (X button, click outside)
- [ ] **Checkout button** navigates to checkout

### Cart Persistence
- [ ] Add items to cart
- [ ] Refresh page - cart persists
- [ ] Close browser, reopen - cart persists
- [ ] Navigate to different restaurant
- [ ] Add item from new restaurant - old cart clears (or warns)

### Checkout (/{restaurant-slug}/checkout)
- [ ] Page loads with cart items
- [ ] Order summary displays all items correctly
- [ ] **Customer form:**
  - [ ] Name field (required)
  - [ ] Phone field
  - [ ] Email field
  - [ ] Form validation works
- [ ] **Pickup time:**
  - [ ] Dropdown shows available times
  - [ ] Times are in the future
  - [ ] Selection works
- [ ] **Special instructions:**
  - [ ] Text area accepts input
- [ ] **Payment (Stripe):**
  - [ ] Card element loads
  - [ ] Test cards work:
    - [ ] `4242 4242 4242 4242` - Success
    - [ ] `4000 0000 0000 0002` - Decline (shows error)
    - [ ] `4000 0025 0000 3155` - 3D Secure (shows auth modal)
  - [ ] Expiry and CVC fields work
  - [ ] Invalid card shows error
- [ ] **Submit order:**
  - [ ] Loading state shown during processing
  - [ ] Success redirects to confirmation page
  - [ ] Cart clears after successful order
  - [ ] Order appears in restaurant dashboard

### Order Confirmation (/{restaurant-slug}/order/{orderNumber})
- [ ] Page loads with order details
- [ ] Order number displayed
- [ ] Status displayed
- [ ] Items list correct
- [ ] Total correct
- [ ] Pickup time shown
- [ ] Customer info shown

---

## 4. Payment Testing (Stripe)

### Test Cards
| Card Number | Expected Result |
|-------------|-----------------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Decline |
| 4000 0025 0000 3155 | Requires 3D Secure |
| 4000 0000 0000 9995 | Insufficient funds |

Use any future expiry (e.g., 12/28) and any 3-digit CVC.

### Payment Flow
- [ ] Payment intent created with correct amount
- [ ] Successful payment creates order
- [ ] Failed payment shows error, no order created
- [ ] 3D Secure flow completes successfully
- [ ] Payment appears in Stripe test dashboard

### Refunds
- [ ] Cancel order triggers refund
- [ ] Refund shows in Stripe dashboard
- [ ] Partial refunds work (if applicable)

### Price Integrity
- [ ] Cart total matches payment amount
- [ ] Customization prices included correctly
- [ ] Tax calculated correctly (if applicable)
- [ ] Server-side validation prevents price tampering

---

## 5. Cross-Browser/Device Testing

### Desktop Browsers
| Browser | Test Areas |
|---------|------------|
| **Chrome** | Full functionality |
| **Firefox** | Full functionality |
| **Safari** | Full functionality, especially payments |

### Mobile Devices
| Device | Test Areas |
|--------|------------|
| **iOS Safari** | Menu browsing, cart, checkout, payments |
| **Android Chrome** | Menu browsing, cart, checkout, payments |

### Responsive Design Checks
- [ ] **Menu page:**
  - [ ] Items stack properly on mobile
  - [ ] Horizontal scroll works for highlights
  - [ ] Category nav usable on small screens
  - [ ] Images scale correctly
- [ ] **Cart drawer:**
  - [ ] Full-screen on mobile
  - [ ] Scrollable item list
  - [ ] Checkout button reachable
- [ ] **Checkout form:**
  - [ ] All fields accessible
  - [ ] Keyboard doesn't obscure form
  - [ ] Submit button visible
- [ ] **Restaurant portal:**
  - [ ] Orders readable on tablet/phone
  - [ ] Buttons tappable
  - [ ] Menu editor functional (or desktop-only warning)
- [ ] **Admin dashboard:**
  - [ ] Acceptable on tablet
  - [ ] May be desktop-focused

---

## 6. Edge Cases & Error Handling

### Empty States
- [ ] Empty cart shows helpful message
- [ ] Restaurant with no menu items shows message
- [ ] No orders today shows empty state
- [ ] Order history with no results shows message

### Validation
- [ ] Checkout without required customer info blocked
- [ ] Add to cart without required customization blocked
- [ ] Admin forms validate all required fields

### Error Messages
- [ ] Network error shows friendly message
- [ ] Payment failure shows specific error
- [ ] Invalid slug (/{bad-slug}) shows 404
- [ ] Invalid order number shows error

### Session Handling
- [ ] Expired session redirects to login
- [ ] Accessing protected routes without login redirects
- [ ] Restaurant user cannot access admin routes
- [ ] Admin cannot access restaurant-specific data

### Cart Edge Cases
- [ ] Add same item twice with SAME customizations = quantity increases
- [ ] Add same item twice with DIFFERENT customizations = two line items
- [ ] Item removed from menu while in cart = handled gracefully at checkout
- [ ] Cart validation runs before payment

### Real-Time Edge Cases
- [ ] SSE reconnects after network interruption
- [ ] Connection status updates on disconnect/reconnect
- [ ] Multiple browser tabs stay in sync

---

## 7. Security Basics

### Authentication
- [ ] Cannot access /admin/* without admin login
- [ ] Cannot access /restaurant/* without restaurant login
- [ ] Passwords not exposed in API responses
- [ ] Session cookies are httpOnly

### Authorization
- [ ] Restaurant A cannot see Restaurant B's orders
- [ ] Restaurant A cannot edit Restaurant B's menu
- [ ] API endpoints check ownership before operations

### Input Validation
- [ ] SQL injection attempts rejected
- [ ] XSS attempts in text fields sanitized
- [ ] File uploads validate type and size
- [ ] Price tampering prevented (server validates)

### Sensitive Data
- [ ] Payment details not logged
- [ ] Customer data not exposed in public APIs
- [ ] Error messages don't leak system info

---

## 8. Performance Basics

### Page Load
- [ ] Menu page loads under 3 seconds (reasonable menu size)
- [ ] Images lazy-load or are optimized
- [ ] No console errors on load

### Interactions
- [ ] Add to cart responds immediately
- [ ] Cart updates feel instant
- [ ] Status changes are snappy

### Large Data
- [ ] Restaurant with 50+ items loads acceptably
- [ ] Order history with 100+ orders paginates correctly
- [ ] Image-heavy menu doesn't freeze browser

---

## 9. Final Go-Live Checklist

### Before Production
- [ ] All checklist items above pass
- [ ] Test data cleaned up or reset
- [ ] Production Stripe keys configured
- [ ] Production database configured
- [ ] Environment variables set for production
- [ ] Default admin password CHANGED from admin123
- [ ] Error monitoring in place (optional but recommended)

### Post-Deploy Verification
- [ ] Landing page loads
- [ ] Can create test order with real payment
- [ ] Restaurant receives order in real-time
- [ ] Refund works on test order
- [ ] Cancel test order and verify cleanup

---

## QA Sign-Off

| Area | Tester | Date | Pass/Fail |
|------|--------|------|-----------|
| Admin Dashboard | | | |
| Restaurant Portal | | | |
| Customer Flow | | | |
| Payments | | | |
| Cross-Browser | | | |
| Security | | | |

**Overall Status:** [ ] READY FOR PRODUCTION / [ ] NEEDS FIXES
