# Menu Page Hero Redesign

Spec for the customer-facing menu page hero/banner section.

---

## Current Problem
Hero section looks plain and bland without a banner. Even with a banner, lacks the polished feel of professional food ordering platforms.

---

## Industry Standard Pattern

### Hero Structure (Top to Bottom)

**1. Banner Image Area**
- Full-width banner image (restaurant uploads)
- Height: 200-280px on desktop, 150-180px on mobile
- Dark gradient overlay (bottom 50%) for text readability
- Fallback: Subtle branded gradient or pattern when no image uploaded

**2. Restaurant Info Overlay**
- Positioned at bottom of banner, over the gradient
- Restaurant name: Large, bold, white text
- Cuisine type / short tagline: Smaller text below name
- Rating + review count (if available): Star icons with number

**3. Info Bar (Below Banner)**
- Light background, sits below the banner image
- Horizontal layout with key details:
  - Address (with small map pin icon)
  - Phone (with phone icon)
  - Hours: "Open until 9 PM" or "Closed - Opens at 11 AM" (with clock icon)
  - Delivery/Pickup indicator (if applicable)

---

## Visual Details

### Banner With Image
```
┌─────────────────────────────────────────────┐
│                                             │
│         [Restaurant Photo/Banner]           │
│                                             │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │ ← gradient overlay
│  Golden Dragon Kitchen                      │ ← white text
│  Chinese • Asian Fusion                     │
└─────────────────────────────────────────────┘
│ 📍 123 Main St  │  📞 555-1234  │  🕐 Open until 9 PM │
└─────────────────────────────────────────────┘
```

### Banner Without Image (Fallback)
```
┌─────────────────────────────────────────────┐
│                                             │
│    [Subtle gradient: warm food colors]      │
│    [Optional: faded utensil/food pattern]   │
│                                             │
│  Golden Dragon Kitchen                      │
│  Chinese • Asian Fusion                     │
└─────────────────────────────────────────────┘
│ 📍 123 Main St  │  📞 555-1234  │  🕐 Open until 9 PM │
└─────────────────────────────────────────────┘
```

---

## Gradient Overlay Spec
- Type: Linear gradient, bottom to top
- Colors: `rgba(0,0,0,0)` at top → `rgba(0,0,0,0.7)` at bottom
- Covers bottom 50-60% of banner
- Ensures white text is always readable regardless of image

---

## Fallback Design (No Banner Uploaded)
When restaurant hasn't uploaded a banner:
- Background: Warm gradient (e.g., deep orange to amber, or restaurant's brand color if set)
- Optional: Very subtle food-related pattern at 5-10% opacity (utensils, plates, abstract shapes)
- Should still look intentional and professional, not "missing image"

---

## Info Bar Details

### Open/Closed Logic
- If currently open: "Open until [closing time]" in green text
- If currently closed: "Closed • Opens [day] at [time]" in muted text
- If no hours set: Hide hours, don't show "Hours not available"

### Icons
- Use consistent icon set (Lucide, Heroicons, or similar)
- Icons should be subtle, not dominant
- Color: Muted gray, not black

### Mobile Layout
- Stack info items vertically or wrap to 2 rows
- Maintain readability on small screens

---

## What This Achieves

**For Customers:**
- Immediate visual identity of the restaurant
- Key info (hours, location) visible without scrolling
- Professional feel builds trust

**For Restaurants:**
- Their brand is front and center
- Looks good even without uploading a banner
- Encourages banner upload to personalize

---

## Implementation Notes
- Banner image should lazy-load
- Gradient overlay is CSS, not baked into image
- Info bar is separate component, not part of banner
- Test with: long restaurant names, missing fields, various image aspect ratios
