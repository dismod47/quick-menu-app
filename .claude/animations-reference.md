# Animations Reference

UI polish micro-interactions implementation using Framer Motion and react-loading-skeleton.

---

## Dependencies

```bash
npm install framer-motion react-loading-skeleton
```

---

## Animation Config

**File:** `lib/animations.ts`

Contains shared spring presets and animation variants:
- `springPresets` - bouncy, soft, snappy, gentle
- `buttonVariants` - idle, hover, tap, disabled
- `badgeVariants` - cart badge pop animation
- `cartButtonVariants` - floating cart button bounce
- `drawerVariants` - slide-in drawer animation
- `modalVariants` - modal entrance/exit
- `backdropVariants` - fade backdrop
- `listItemVariants` - cart item list animations
- `skeletonConfig` - skeleton loader colors/duration

---

## Components

### Animated Cart Components

| Component | File | Animations |
|-----------|------|------------|
| FloatingCartButton | `components/cart/FloatingCartButton.tsx` | Bounces on item add, badge pops |
| CartDrawer | `components/cart/CartDrawer.tsx` | Slide-in/out, button hover/tap |
| CartItem | `components/cart/CartItem.tsx` | Quantity pop, remove slide-out |
| AddToCartModal | `components/cart/AddToCartModal.tsx` | Modal scale/fade, button feedback |

### Animation Trigger

`CartContext.tsx` exposes `lastItemAddedAt` timestamp - watch this value to trigger animations when items are added.

```tsx
const { lastItemAddedAt } = useCart()

useEffect(() => {
  if (lastItemAddedAt > 0) {
    // Trigger your animation
  }
}, [lastItemAddedAt])
```

### Skeleton Loaders

**File:** `components/menu/MenuSkeleton.tsx`

Auto-loaded via `app/[slug]/loading.tsx` while menu page fetches data.

Exports:
- `MenuSkeleton` - Full page skeleton
- `HighlightCardSkeleton` - Individual highlight card
- `MenuItemCardSkeleton` - Individual menu item card

---

## Usage Patterns

### Button with bounce

```tsx
import { motion } from 'framer-motion'
import { springPresets } from '@/lib/animations'

<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  transition={springPresets.bouncy}
>
  Click me
</motion.button>
```

### AnimatePresence for exit animations

```tsx
import { motion, AnimatePresence } from 'framer-motion'

<AnimatePresence>
  {isVisible && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      Content
    </motion.div>
  )}
</AnimatePresence>
```

### List with staggered animation

```tsx
<AnimatePresence mode="popLayout">
  {items.map(item => (
    <motion.div
      key={item.id}
      variants={listItemVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      layout
    >
      {item.name}
    </motion.div>
  ))}
</AnimatePresence>
```

---

## Style Direction

**Playful & bouncy** - Uses spring physics with:
- High stiffness (300-500)
- Moderate damping (17-25)
- Scale transforms on hover/tap

Avoid linear easing for interactive elements.
