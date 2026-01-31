# UI Polish & Micro-interactions Spec

## Overview
Add life to the app with animations, loading feedback, and responsive interactions. Make it feel fast and playful - not static.

## Style Direction
**Playful & bouncy** - Energetic, personality-driven animations. Good for casual dining vibes.

## Scope
Full app - all screens get the polish treatment.

---

## Loading Patterns

### Skeleton Loaders
Use for page/section loads (menu lists, order history, etc.). Grey placeholder shapes that shimmer while content loads.

### Spinners
Use for quick actions - add to cart, apply promo code, small updates. Keep them brief.

---

## Micro-interactions

### Buttons
- Subtle scale-up on hover
- Bouncy press feedback on click
- Disabled state should feel "dead" (no response)

### Add to Cart
- Icon bounces/pops when item added
- Cart badge animates the count change
- Brief success feedback (checkmark flash or color pulse)

### Form Inputs
- Smooth focus transitions
- Validation feedback animates in (shake on error, checkmark on valid)

### Navigation
- Page transitions should feel smooth, not instant cuts
- Pull-to-refresh with playful loading animation

---

## Optimistic Updates

### USE optimistic updates for:
- Add/remove cart items
- Update quantities
- Favorite/unfavorite items
- UI preference changes

### DO NOT use optimistic updates for:
- Payment processing
- Order submission
- Anything involving money

For financial actions: show clear loading state, wait for server confirmation, then update UI.

---

## Priority Order
1. Cart interactions (most used)
2. Menu browsing & loading
3. Checkout flow feedback
4. Everything else
