# Cart System Reference

Reference for the shopping cart implementation in the Restaurant Online Ordering project.

---

## Overview

The cart system allows customers to:
- Add menu items to cart (with or without customizations)
- Manage quantities
- View cart in a slide-out drawer
- Persist cart across page refreshes via localStorage
- Navigate to checkout

---

## Files Created

| File | Purpose |
|------|---------|
| `components/cart/CartContext.tsx` | React context for global cart state management |
| `components/cart/AddToCartModal.tsx` | Modal for selecting customizations before adding to cart |
| `components/cart/CartItem.tsx` | Individual cart item display with quantity controls |
| `components/cart/CartDrawer.tsx` | Slide-out drawer showing cart contents |
| `components/cart/index.ts` | Barrel exports for cart components |
| `app/[slug]/layout.tsx` | Client layout that wraps restaurant pages with CartProvider |

## Files Modified

| File | Changes |
|------|---------|
| `components/menu/MenuSection.tsx` | Added cart functionality, floating cart button, "Add to Cart" buttons |
| `app/[slug]/page.tsx` | Added customizations to MenuItem interface, pass restaurant info to MenuSection |

---

## Key Types

### CartItem
```typescript
interface CartItem {
  menuItemId: number
  menuItemName: string
  basePrice: number
  quantity: number
  customizations: SelectedCustomization[]
  lineTotal: number
}
```

### Cart
```typescript
interface Cart {
  restaurantId: number
  restaurantSlug: string
  restaurantName: string
  items: CartItem[]
  subtotal: number
  specialInstructions: string
}
```

### SelectedCustomization
```typescript
interface SelectedCustomization {
  groupId: string
  groupName: string
  optionId: string
  optionLabel: string
  priceDelta: number
}
```

---

## Usage

### Using the Cart Context

```typescript
import { useCart } from '@/components/cart'

function MyComponent() {
  const {
    cart,           // Current cart state (null if empty)
    addItem,        // Add item to cart
    updateQuantity, // Update item quantity
    removeItem,     // Remove item from cart
    clearCart,      // Clear entire cart
    itemCount,      // Total items in cart
    isCartOpen,     // Whether drawer is open
    openCart,       // Open cart drawer
    closeCart       // Close cart drawer
  } = useCart()
}
```

### Adding an Item

```typescript
addItem({
  menuItemId: 123,
  menuItemName: "Kung Pao Chicken",
  basePrice: 14.99,
  quantity: 1,
  customizations: [
    {
      groupId: "spice-level",
      groupName: "Spice Level",
      optionId: "hot",
      optionLabel: "Hot",
      priceDelta: 0
    }
  ]
}, {
  id: 1,
  slug: "golden-dragon-kitchen",
  name: "Golden Dragon Kitchen"
})
```

---

## localStorage

Cart is persisted to localStorage with key: `restaurant-order-cart`

Cart clears automatically when:
- User adds item from a different restaurant
- User manually clears cart
- Cart becomes empty (all items removed)

---

## Cart Item Identification

When comparing items to increment quantity vs add new line:
- Same `menuItemId` AND same customization selections = increment quantity
- Same `menuItemId` but different customizations = new line item

---

## Line Total Calculation

```typescript
lineTotal = (basePrice + sum(customization.priceDelta)) * quantity
```

---

## Components

### AddToCartModal
Opens when user clicks "Add to Cart" on an item with customizations.

Features:
- Displays item info (name, description, base price)
- Shows all customization groups
- Radio buttons for single-select groups
- Checkboxes for multi-select groups
- Required groups marked with asterisk
- Price delta shown next to each option
- Quantity selector
- Total price updates in real-time

### CartDrawer
Slide-out drawer showing cart contents.

Features:
- Header with restaurant name
- Scrollable list of CartItem components
- Empty state with "Browse Menu" button
- Sticky footer with subtotal and checkout button
- Checkout links to `/{restaurantSlug}/checkout`

### Floating Cart Button
Fixed position button in bottom-right corner.

Features:
- Shows cart icon
- Badge with item count (hidden if 0)
- Opens CartDrawer on click

---

## Testing

To test the cart system:

1. Navigate to a restaurant menu page (e.g., `/golden-dragon-kitchen`)
2. Click "Add to Cart" on an item without customizations - should add directly
3. Click "Add to Cart" on an item with customizations - should open modal
4. Select customizations and add to cart
5. Verify cart drawer opens showing items
6. Test quantity +/- controls
7. Test remove item
8. Refresh page - cart should persist
9. Navigate to a different restaurant - cart should clear when adding item

---

## Next Steps (Task 3: Checkout)

The checkout button links to `/{restaurantSlug}/checkout` which needs to be implemented in Task 3. The checkout page should:
- Display cart items (read-only)
- Collect customer info (name, phone, address)
- Calculate total with taxes/fees
- Process payment
- Create order in database
