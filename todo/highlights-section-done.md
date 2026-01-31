# Highlights Section - Implementation Spec

## Overview

Add a "Popular Items" highlights section to the public menu page (`app/[slug]/page.tsx`). This section displays restaurant-curated featured items in a prominent horizontal scroll row.

---

## Position

- **Location**: Below the hero/banner section, above the first menu category
- **Visibility**: Only shown if restaurant has selected at least one highlight item
- **Full width**: Spans the content container (max-w-6xl)

---

## Section Title

- **Text**: "Popular Items"
- **Styling**: Match category header styling (text-3xl font-bold) but consider a subtle accent (icon, emoji, or different color) to differentiate from regular categories

---

## Layout

- **Type**: Horizontal scroll row (single row)
- **Scroll behavior**:
  - Desktop: Left/right arrow buttons on hover (like the editor's HorizontalScroller)
  - Mobile: Native horizontal swipe
- **Item spacing**: Consistent gap between cards (gap-4 or gap-6)
- **Overflow**: Scroll handles any number of items, no max enforced in display

---

## Card Design (Elevated Style)

Highlight cards should feel special compared to regular category cards:

### Differences from regular MenuItemCard:
- **Larger image height**: 56 (h-56) vs regular 48 (h-48)
- **Subtle shadow/glow**: Slightly more prominent shadow (shadow-xl) or soft colored glow
- **Optional badge**: Small "Popular" or star icon in corner (subtle, not overwhelming)

### Card contents:
- Image (or gradient placeholder if none)
- Item name
- Price
- Brief description (truncated, 1-2 lines max)
- No "Order" button in highlights (click behavior handles interaction)

---

## Click Behavior

When a user clicks a highlight card:

1. **Find the item's category section** on the page
2. **Smooth scroll** to that category
3. **Optional**: Briefly highlight/pulse the specific item card so user can spot it

Implementation notes:
- Each category section needs an `id` attribute for scroll targeting (e.g., `id="category-appetizers"`)
- Use `scrollIntoView({ behavior: 'smooth', block: 'start' })` or similar
- Add offset for any sticky headers (if category nav is added later)

---

## Empty State

- **If no highlights selected**: Do not render the section at all
- **No auto-population**: Never auto-fill with random items
- **No placeholder text**: Clean page, section simply doesn't exist

---

## Data Source

The highlight item IDs come from `restaurant.highlight_item_ids` (JSON array of menu item IDs).

```typescript
// Filter menu items to get highlights
const highlightIds = restaurant.highlight_item_ids || [];
const highlightItems = restaurant.menu_items.filter(item =>
  highlightIds.includes(item.id) && item.is_active !== false
);
```

Preserve the order from `highlight_item_ids` (restaurant owner's chosen order).

---

## Responsive Behavior

### Desktop (md+)
- Arrow buttons appear on container hover
- Cards sized for comfortable viewing (w-72 or similar)
- Partial next card visible to hint at scroll

### Mobile
- Native touch scroll
- No arrow buttons
- Full-width friendly sizing
- Momentum scrolling enabled

---

## Accessibility

- Arrow buttons should be keyboard accessible
- Cards should be focusable and clickable via keyboard
- Scroll container should have `role="region"` and `aria-label="Popular items"`
- Each card needs descriptive `aria-label` with item name and price

---

## Implementation Checklist

- [ ] Create HighlightsRow component (or inline in page)
- [ ] Add section below hero, conditionally rendered
- [ ] Implement horizontal scroll with arrow navigation
- [ ] Style cards with elevated design (larger image, enhanced shadow)
- [ ] Wire up click-to-scroll behavior
- [ ] Add `id` attributes to category sections for scroll targets
- [ ] Test empty state (no highlights = no section)
- [ ] Test responsive behavior (desktop arrows, mobile swipe)
- [ ] Verify highlight order matches `highlight_item_ids` order
