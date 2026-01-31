# Task 2: Stock Management & Restaurant Hours

**Reference**: `todo/prd-mvp-checkout.md` Sections 3.3 and 3.4
**Dependencies**: None (can be done in parallel with Task 1)
**Estimated Complexity**: Low-Medium

---

## Overview

Add the ability for restaurants to mark items as out of stock, and enforce restaurant operating hours for ordering. These are validation layers that prevent customers from ordering unavailable items or ordering when the restaurant is closed.

---

## Deliverables

### 1. Database Schema Change

**File**: `prisma/schema.prisma`

Add to MenuItem model:
```prisma
model MenuItem {
  // ... existing fields ...
  in_stock      Boolean   @default(true)
}
```

**After change, run**:
```bash
npx prisma db push
```

### 2. Menu Editor: Stock Toggle

**Location**: `components/admin/menu-editor/MenuItemCard.tsx`

Add an "In Stock" toggle switch to each menu item card in the editor:

**UI**:
- Toggle switch near the existing visibility (is_active) toggle
- Label: "In Stock"
- When OFF, show visual indicator (e.g., red "Out of Stock" badge)

**Behavior**:
- Toggle calls API to update item's `in_stock` status
- Optimistic update in UI

**API**: Use existing `PUT /api/admin/menu-items/[id]` endpoint - just include `in_stock` in the update payload.

### 3. Public Menu: Out of Stock Display

**Location**: `app/[slug]/page.tsx` and/or `components/menu/MenuItemCard.tsx`

**Changes**:
- Items with `in_stock: false` show:
  - Grayed out / reduced opacity
  - "Out of Stock" badge overlay
  - "Add to Cart" button disabled
- Out of stock items remain visible (not hidden)

### 4. Hours Utility Functions

**File**: `lib/hours.ts` (create new)

```typescript
interface RestaurantHours {
  monday?: string
  tuesday?: string
  wednesday?: string
  thursday?: string
  friday?: string
  saturday?: string
  sunday?: string
}

/**
 * Parse hours string like "9:00 AM - 9:00 PM" into start/end times
 */
function parseHoursString(hoursStr: string): { open: Date, close: Date } | null

/**
 * Check if restaurant is currently open
 */
function isRestaurantOpen(hours: RestaurantHours): boolean

/**
 * Get next opening time if currently closed
 */
function getNextOpenTime(hours: RestaurantHours): { day: string, time: string } | null

/**
 * Get today's hours string
 */
function getTodayHours(hours: RestaurantHours): string | null
```

**Handle edge cases**:
- "Closed" as a value means closed all day
- Missing day means closed
- Handle 24-hour format or AM/PM format
- Handle midnight crossover (e.g., "11:00 AM - 2:00 AM")

### 5. Public Menu: Hours Display & Enforcement

**Location**: `app/[slug]/page.tsx`

**When restaurant is OPEN**:
- Show today's hours somewhere visible (e.g., near restaurant info)
- Normal ordering flow

**When restaurant is CLOSED**:
- Show prominent "Currently Closed" banner at top
- Show today's hours (or "Closed Today")
- Show next opening time (e.g., "Opens tomorrow at 9:00 AM")
- Customer can still browse menu and add to cart
- Cart drawer "Checkout" button is disabled
- Show message: "Ordering available when restaurant opens"

### 6. Cart Validation Utility

**File**: `lib/cart.ts` (create new)

```typescript
interface ValidationResult {
  valid: boolean
  errors: string[]
  unavailableItems: number[]  // menuItemIds that are out of stock
}

/**
 * Validate cart items are still available
 * Called before checkout and at checkout page load
 */
async function validateCartItems(
  cartItems: CartItem[],
  restaurantId: number
): Promise<ValidationResult>
```

This will be used by Task 3 (Checkout) but define it here.

---

## Files to Create/Modify

| File | Action |
|------|--------|
| `prisma/schema.prisma` | Modify (add in_stock field) |
| `components/admin/menu-editor/MenuItemCard.tsx` | Modify (add stock toggle) |
| `app/[slug]/page.tsx` | Modify (hours display, closed state) |
| `components/menu/MenuItemCard.tsx` | Modify (out of stock display) |
| `lib/hours.ts` | Create |
| `lib/cart.ts` | Create |

---

## Acceptance Criteria

### Stock Management
- [x] `in_stock` field added to MenuItem schema
- [x] Database migrated successfully
- [x] Menu editor shows "In Stock" toggle on each item
- [x] Toggling stock status persists to database
- [x] Out of stock items show badge/overlay on public menu
- [x] Out of stock items have disabled "Add to Cart" button
- [x] Out of stock items are NOT hidden from menu

### Restaurant Hours
- [x] Hours utility functions created and working
- [x] Correctly parses various hour formats
- [x] Correctly determines if restaurant is open/closed
- [x] Public menu shows "Currently Closed" banner when closed
- [x] Shows next opening time when closed
- [x] Cart checkout button disabled when closed
- [x] Shows explanatory message when checkout disabled
- [x] Customer can still browse and add to cart when closed

---

## Testing Notes

**Test scenarios for hours**:
- Restaurant open during current time
- Restaurant closed (outside hours)
- Restaurant closed all day (e.g., Sunday = "Closed")
- Edge case: Hours span midnight
- Missing hours data (treat as closed)

**Test scenarios for stock**:
- Toggle item out of stock, verify public menu updates
- Toggle item back in stock
- Verify out of stock items can't be added to cart

---

## Status

**[x] DONE**

## Implementation Notes

Completed on 2026-01-30.

Files created:
- `lib/cart.ts` - Cart validation utilities for checkout

Files modified:
- `prisma/schema.prisma` - Added `in_stock` field to MenuItem model
- `components/admin/menu-editor/types.ts` - Added `in_stock` to MenuItem interface
- `components/admin/menu-editor/MenuItemCard.tsx` - Added stock toggle button and badge
- `components/menu/MenuSection.tsx` - Out of stock display, closed banner, hours integration
- `components/cart/CartContext.tsx` - Added restaurantHours to Cart interface
- `components/cart/CartDrawer.tsx` - Disabled checkout when restaurant closed
- `app/[slug]/page.tsx` - Added in_stock to MenuItem interface, pass hours to MenuSection
- `lib/hours.ts` - Added isRestaurantOpen, getTodayHours, getNextOpenTime wrapper functions
