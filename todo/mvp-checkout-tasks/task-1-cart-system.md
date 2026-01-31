# Task 1: Cart System

**Reference**: `todo/prd-mvp-checkout.md` Section 3.1
**Dependencies**: None (foundational task)
**Estimated Complexity**: Medium

---

## Overview

Build the cart functionality that allows customers to add menu items, manage quantities, and persist their cart across page refreshes. This is the foundation for the entire checkout flow.

---

## Deliverables

### 1. Cart Context Provider

**File**: `components/cart/CartContext.tsx`

Create a React context that manages cart state globally:

```typescript
interface CartItem {
  menuItemId: number
  menuItemName: string
  basePrice: number
  quantity: number
  customizations: SelectedCustomization[]
  lineTotal: number
}

interface Cart {
  restaurantId: number
  restaurantSlug: string
  restaurantName: string
  items: CartItem[]
  subtotal: number
  specialInstructions: string
}

interface CartContextValue {
  cart: Cart | null
  addItem: (item: CartItem, restaurant: RestaurantInfo) => void
  updateQuantity: (menuItemId: number, customizations: any[], quantity: number) => void
  removeItem: (menuItemId: number, customizations: any[]) => void
  clearCart: () => void
  setSpecialInstructions: (instructions: string) => void
  itemCount: number
}
```

**Requirements**:
- Persist cart to localStorage on every change
- Load cart from localStorage on mount
- Clear cart if restaurant changes (different restaurantId)
- Calculate subtotal automatically when items change
- Provide itemCount for badge display

### 2. Add to Cart Modal

**File**: `components/cart/AddToCartModal.tsx`

Modal that appears when customer clicks "Add to Cart" on an item with customizations:

**Features**:
- Display item name, description, base price
- Show all customization groups from item's `customizations` field
- Radio buttons for `selection_type: 'single'`
- Checkboxes for `selection_type: 'multiple'`
- Mark required groups with asterisk
- Show price delta next to each option (e.g., "+$1.50")
- Quantity selector (default 1)
- "Add to Cart" button showing total price with customizations
- Validate all required customizations selected before allowing add

**For items without customizations**:
- Skip modal, add directly to cart with quantity 1
- Or show simple quantity selector modal

### 3. Cart Item Component

**File**: `components/cart/CartItem.tsx`

Individual cart item display for use in CartDrawer:

**Shows**:
- Item name
- Customizations (comma-separated or bulleted)
- Quantity with +/- controls
- Line total
- Remove button (trash icon)

**Behavior**:
- +/- buttons call `updateQuantity`
- Setting quantity to 0 removes item
- Remove button calls `removeItem`

### 4. Update CartDrawer

**File**: `components/cart/CartDrawer.tsx` (existing)

Enhance existing component:

**Header**:
- "Your Order" title
- Restaurant name (from cart)
- Close button (X)

**Body**:
- If empty: "Your cart is empty" message with "Browse Menu" link
- If has items: Scrollable list of CartItem components

**Footer** (sticky at bottom):
- Subtotal display
- "Checkout" button (full width)
- Checkout button links to `/{restaurantSlug}/checkout`

### 5. Cart Icon in Menu Header

**Location**: `app/[slug]/page.tsx` header area

**Features**:
- Shopping bag/cart icon
- Badge showing item count (hidden if 0)
- Click opens CartDrawer

### 6. Update Menu Item Cards

**Location**: `components/menu/MenuItemCard.tsx` or equivalent on public menu

**Changes**:
- "Add to Cart" button triggers:
  - If item has customizations: Open AddToCartModal
  - If no customizations: Add directly to cart (quantity 1)
- Button should show feedback on add (brief "Added!" state or animation)

---

## Technical Notes

### localStorage Key
Use key: `restaurant-order-cart`

### Cart Identification
When comparing items to increment quantity vs add new line:
- Same menuItemId AND same customization selections = increment quantity
- Same menuItemId but different customizations = new line item

### Line Total Calculation
```typescript
lineTotal = (basePrice + sum(customization.priceDelta)) * quantity
```

---

## Files to Create/Modify

| File | Action |
|------|--------|
| `components/cart/CartContext.tsx` | Create |
| `components/cart/AddToCartModal.tsx` | Create |
| `components/cart/CartItem.tsx` | Create |
| `components/cart/CartDrawer.tsx` | Modify |
| `app/[slug]/page.tsx` | Modify (add cart icon) |
| `components/menu/MenuItemCard.tsx` | Modify (add to cart behavior) |
| `app/layout.tsx` or `app/[slug]/layout.tsx` | Wrap with CartProvider |

---

## Acceptance Criteria

- [x] Cart context provider created and working
- [x] Cart persists in localStorage across page refresh
- [x] Can add item without customizations to cart
- [x] Can add item with customizations via modal
- [x] Required customizations enforced in modal
- [x] Price deltas display correctly in modal
- [x] Cart icon shows in menu header with item count badge
- [x] CartDrawer opens and shows all cart items
- [x] Can increase/decrease quantity in cart
- [x] Can remove items from cart
- [x] Subtotal calculates correctly
- [x] Checkout button links to checkout page
- [x] Cart clears when switching to different restaurant
- [x] Identical item+customizations increments quantity instead of adding new line

---

## Status

**[x] DONE**

## Implementation Notes

Completed on 2026-01-30. See `.claude/cart-system-reference.md` for detailed documentation.

Files created:
- `components/cart/CartContext.tsx` - React context for cart state
- `components/cart/AddToCartModal.tsx` - Modal for item customizations
- `components/cart/CartItem.tsx` - Cart item display component
- `components/cart/CartDrawer.tsx` - Slide-out cart drawer
- `components/cart/index.ts` - Barrel exports
- `app/[slug]/layout.tsx` - CartProvider wrapper for restaurant pages

Files modified:
- `components/menu/MenuSection.tsx` - Added "Add to Cart" buttons and floating cart icon
- `app/[slug]/page.tsx` - Added customizations to MenuItem interface
