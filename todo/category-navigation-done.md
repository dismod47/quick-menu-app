# Category Navigation - Implementation Spec

## Overview

Add a sticky category navigation bar to the public menu page (`app/[slug]/page.tsx`). This horizontal pill bar appears after scrolling past the hero, allowing users to quickly jump to any menu section and see where they are as they scroll.

---

## Appearance Behavior

- **Initial state**: Hidden (not rendered in DOM or visually hidden)
- **Trigger**: Appears when hero section scrolls out of viewport
- **Animation**: Subtle slide-down or fade-in (150-200ms ease-out)
- **Sticky position**: Once visible, sticks to `top: 0`

Implementation approach:
```typescript
// Track hero visibility with Intersection Observer
const [showNav, setShowNav] = useState(false);

useEffect(() => {
  const heroEl = document.getElementById('hero-section');
  const observer = new IntersectionObserver(
    ([entry]) => setShowNav(!entry.isIntersecting),
    { threshold: 0 }
  );
  if (heroEl) observer.observe(heroEl);
  return () => observer.disconnect();
}, []);
```

---

## Visual Design

### Container
- **Background**: `bg-white/95 backdrop-blur-sm` (semi-transparent with blur)
- **Shadow**: `shadow-sm` (subtle bottom shadow for separation)
- **Padding**: `py-3 px-4` or similar
- **Z-index**: `z-50` (above all content)
- **Full width**: Spans viewport, content constrained to `max-w-6xl mx-auto`

### Pills Container
- **Layout**: Horizontal flex with `gap-2` or `gap-3`
- **Overflow**: `overflow-x-auto` with hidden scrollbar
- **Scroll behavior**: `scroll-smooth`

### Individual Pills
- **Base style**:
  - `px-4 py-2 rounded-full text-sm font-medium`
  - `whitespace-nowrap` (prevent text wrap)
  - `cursor-pointer`
  - `transition-all duration-200`

- **Inactive state**:
  - `bg-gray-100 text-gray-600`
  - `hover:bg-gray-200`

- **Active state**:
  - `bg-orange-500 text-white`
  - `shadow-md`

---

## Navigation Items

### Order of Pills
1. **"Popular Items"** (only if highlights section exists and has items)
2. **Category names** in the order defined by `restaurant.category_order`

### Data Structure
```typescript
interface NavItem {
  id: string;        // Scroll target ID, e.g., "popular-items" or "category-appetizers"
  label: string;     // Display text, e.g., "Popular Items" or "Appetizers"
}

// Build nav items
const navItems: NavItem[] = [];

if (highlightItems.length > 0) {
  navItems.push({ id: 'popular-items', label: 'Popular Items' });
}

categoryGroups.forEach(group => {
  navItems.push({
    id: `category-${group.name.toLowerCase().replace(/\s+/g, '-')}`,
    label: group.name
  });
});
```

---

## Scroll Spy (Active State Tracking)

As the user scrolls, the active pill should update to reflect which section is currently in view.

### Implementation
Use Intersection Observer on each section:

```typescript
const [activeSection, setActiveSection] = useState<string>('');

useEffect(() => {
  const sections = document.querySelectorAll('[data-nav-section]');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    },
    {
      rootMargin: '-80px 0px -70% 0px', // Trigger when section is near top
      threshold: 0
    }
  );

  sections.forEach(section => observer.observe(section));
  return () => observer.disconnect();
}, []);
```

### Root Margin Explanation
- `-80px` top: Accounts for sticky nav height
- `-70%` bottom: Section becomes "active" when it's in the top 30% of viewport
- This creates natural-feeling transitions as user scrolls

---

## Click Behavior

When user clicks a pill:

1. **Smooth scroll** to the target section
2. **Offset** for sticky nav height (so header isn't hidden)
3. **Update active state** immediately (don't wait for scroll spy)

```typescript
function scrollToSection(sectionId: string) {
  const element = document.getElementById(sectionId);
  if (!element) return;

  const navHeight = 64; // Adjust based on actual nav height
  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - navHeight - 16;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });

  setActiveSection(sectionId);
}
```

---

## Section ID Requirements

Each scrollable section needs an `id` attribute and `data-nav-section` attribute:

```tsx
{/* Popular Items section */}
{highlightItems.length > 0 && (
  <section id="popular-items" data-nav-section>
    {/* ... */}
  </section>
)}

{/* Category sections */}
{categoryGroups.map(group => (
  <section
    key={group.name}
    id={`category-${group.name.toLowerCase().replace(/\s+/g, '-')}`}
    data-nav-section
  >
    {/* ... */}
  </section>
))}
```

---

## Mobile Behavior

### Touch Scrolling
- Pills container scrolls horizontally via touch/swipe
- Native momentum scrolling (`-webkit-overflow-scrolling: touch`)
- No visible scrollbar (`scrollbar-hide` utility or CSS)

### Auto-Scroll Active Pill Into View
When active section changes (via scroll spy), ensure the active pill is visible:

```typescript
useEffect(() => {
  const activePill = document.querySelector(`[data-nav-pill="${activeSection}"]`);
  const container = document.getElementById('nav-pills-container');

  if (activePill && container) {
    const pillRect = activePill.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    if (pillRect.left < containerRect.left || pillRect.right > containerRect.right) {
      activePill.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }
}, [activeSection]);
```

---

## Responsive Considerations

### Desktop (md+)
- All pills likely visible without scrolling (depends on category count)
- Hover states active
- Consider subtle left/right fade gradients if overflow exists

### Mobile
- Horizontal scroll expected
- Larger touch targets (`py-2.5` minimum)
- Active pill auto-centers when possible

---

## Accessibility

- **Role**: `<nav role="navigation" aria-label="Menu sections">`
- **Pills**: `<button>` elements (not divs or spans)
- **Active state**: `aria-current="true"` on active pill
- **Keyboard navigation**:
  - Tab through pills
  - Enter/Space to activate
  - Arrow keys to move between pills (optional enhancement)
- **Focus visible**: Clear focus ring on keyboard navigation

---

## Edge Cases

### Few Categories (1-2)
- Still show the nav bar (consistent experience)
- Pills will be centered or left-aligned

### Many Categories (10+)
- Horizontal scroll handles overflow gracefully
- Active pill auto-scrolls into view
- Consider truncating very long category names (max 20 chars with ellipsis)

### No Categories (Empty Menu)
- Don't show the nav bar at all
- This state should be rare (matches "Coming Soon" empty state)

---

## Implementation Checklist

- [x] Add `id="hero-section"` to hero element
- [x] Create CategoryNav component (or inline in page)
- [x] Implement hero visibility observer (show/hide nav)
- [x] Add `id` and `data-nav-section` to Popular Items section
- [x] Add `id` and `data-nav-section` to each category section
- [x] Build nav items array from highlights + categories
- [x] Style pill container with blur background and shadow
- [x] Style pills with active/inactive states
- [x] Implement click-to-scroll with offset
- [x] Implement scroll spy with Intersection Observer
- [x] Add auto-scroll active pill into view (mobile)
- [x] Hide scrollbar on pills container
- [ ] Test with 1, 5, and 15+ categories
- [ ] Test keyboard navigation
- [ ] Verify accessibility attributes
