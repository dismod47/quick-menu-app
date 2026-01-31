# Dashboard UI Redesign

Professional redesign for Restaurant Portal and Admin dashboards. Target look: Stripe, Linear, Notion - clean, minimal, billion-dollar software quality.

---

## Overall Style

| Property | Value |
|----------|-------|
| Vibe | Clean & minimal |
| Typography | System fonts (Inter, SF Pro, Segoe UI) |
| Accent color | Blue (#3b82f6 or similar) |
| Border radius | Subtle 4-6px |
| Background | Light with very subtle dot/line grid pattern |

---

## Layout Structure

```
┌──────────┬─────────────────────────────────────────────┐
│          │                                             │
│  SIDEBAR │           MAIN CONTENT AREA                 │
│  (fixed) │           (scrollable, full-width)          │
│          │                                             │
│  200px   │                                             │
│          │                                             │
└──────────┴─────────────────────────────────────────────┘
```

- **Sidebar:** Fixed position, doesn't scroll with content
- **Content:** Full-width within remaining space, scrollable
- **No max-width container** - content uses available space

---

## Sidebar Design

### Dimensions
- Width: 200-220px
- Full viewport height
- Fixed position

### Colors
- Background: Dark charcoal `#2d2d2d`
- Text: White/light gray `#e5e5e5`
- Active item: Slightly lighter background `#3d3d3d` with blue left border
- Hover: Subtle background change `#383838`

### Structure (Top to Bottom)

**1. Header (top)**
- Logo placeholder (small icon or first letter of name)
- Restaurant name (restaurant portal) or "Admin" (admin portal)
- Subtle bottom border or spacing to separate from nav

**2. Navigation Items (middle)**
- Each item: Icon (left) + Label (right)
- Icons: 20px, consistent style (Lucide or Heroicons)
- Label: 14px font weight 500
- Vertical padding: 10-12px per item
- Active state: Light background + blue left border accent

**3. User Section (bottom)**
- Pushed to bottom of sidebar
- Small avatar or user icon
- Username or "Logout" text
- Click to logout (or dropdown with logout option)

### Sidebar Nav Items

**Restaurant Portal:**
- Dashboard (home icon)
- Orders (shopping bag icon)
- Menu (utensils icon)
- History (clock icon)

**Admin Portal:**
- Dashboard (home icon)
- Restaurants (building icon)
- (Add more as needed)

---

## Main Content Area

### Header Section

**Greeting Line:**
- Restaurant Portal: "[Restaurant Name] Dashboard"
- Admin Portal: "Admin Dashboard"
- Font: 24-28px, font-weight 600
- Color: Dark gray `#1f2937`

### Stats Row

Horizontal row of 3-4 stat cards below the greeting.

**Stat Card Design:**
```
┌─────────────────────┐
│  Today's Orders     │  ← label (small, muted)
│  24                 │  ← value (large, bold)
└─────────────────────┘
```

- Background: White
- Border: Very subtle `#e5e7eb` or none
- Border-radius: 4-6px
- Padding: 16-20px
- Label: 12-13px, muted gray `#6b7280`
- Value: 28-32px, font-weight 700, dark `#111827`

**Restaurant Portal Stats:**
| Stat | Label |
|------|-------|
| Today's Orders | Total orders placed today |
| Pending | Orders awaiting prep/pickup |
| Completed | Orders marked picked up today |

**Admin Portal Stats:**
| Stat | Label |
|------|-------|
| Total Restaurants | Count of all restaurants |
| Orders Today | Platform-wide orders today |
| Revenue Today | Platform-wide revenue today |

---

## Navigation Cards

Full-width rows below the stats section. These replace the current tile buttons.

### Card Design
```
┌────────────────────────────────────────────────────────────────┐
│  [Icon]   Orders                                          (12) │
│           View and manage incoming customer orders              │
└────────────────────────────────────────────────────────────────┘
```

- Full width of content area
- Background: White
- Border-radius: 4-6px
- Padding: 16-20px vertical, 20-24px horizontal
- Spacing between cards: 12-16px (no divider lines)

### Card Content
- **Icon:** Left side, 24px, muted color `#6b7280`
- **Title:** 16-18px, font-weight 600, dark `#111827`
- **Description:** 13-14px, muted `#6b7280`, below title
- **Count:** Right side, 14-16px, muted or inside subtle badge

### Hover State
- Background changes to very light gray `#f9fafb`
- Cursor: pointer
- Transition: 150ms ease

### Restaurant Portal Cards
| Card | Icon | Description | Count |
|------|------|-------------|-------|
| Orders | shopping-bag | View and manage incoming customer orders | Active order count |
| Menu | utensils | Edit your menu items and categories | Item count |
| History | clock | View past orders and reports | Total historical orders |

### Admin Portal Cards
| Card | Icon | Description | Count |
|------|------|-------------|-------|
| Restaurants | building | Manage all restaurants on the platform | Restaurant count |

---

## Admin: Restaurant Table

Below the navigation cards, show a data table of all restaurants.

### Table Design
- Full width
- Header row: Light gray background `#f9fafb`, font-weight 600
- Body rows: White background, subtle border-bottom `#e5e7eb`
- Row hover: Very light blue `#eff6ff`

### Columns
| Column | Content |
|--------|---------|
| Name | Restaurant name (clickable link) |
| Slug | URL slug |
| Orders Today | Order count for today |
| Created | Date created |
| Actions | Edit, Credentials buttons |

### Table Actions
- Small icon buttons or text links
- Edit → goes to menu editor
- Credentials → goes to credentials page

---

## Empty States

When no data (no orders, no restaurants):

- Center-aligned in the relevant section
- Simple icon (relevant to content, 48px, muted)
- Short message below: "No orders yet today" / "No restaurants created"
- Optional: Action button if applicable ("Create Restaurant")

---

## Mobile Responsive

### Sidebar Behavior
- Below 768px: Sidebar hidden
- Hamburger icon in top-left corner
- Tapping hamburger opens sidebar as full-height overlay
- Overlay has semi-transparent dark backdrop
- X button or tap outside to close

### Content Adjustments
- Stats cards: 2 per row or stack vertically
- Nav cards: Full width, stacked
- Table: Horizontal scroll or convert to card list

---

## Color Reference

| Element | Color |
|---------|-------|
| Sidebar background | `#2d2d2d` |
| Sidebar text | `#e5e5e5` |
| Sidebar hover | `#383838` |
| Sidebar active | `#3d3d3d` + blue left border |
| Content background | `#fafafa` with subtle grid |
| Card background | `#ffffff` |
| Card border | `#e5e7eb` |
| Text primary | `#111827` |
| Text secondary | `#6b7280` |
| Accent blue | `#3b82f6` |
| Hover state | `#f9fafb` |

---

## Typography Reference

| Element | Size | Weight |
|---------|------|--------|
| Page title | 24-28px | 600 |
| Card title | 16-18px | 600 |
| Card description | 13-14px | 400 |
| Stat value | 28-32px | 700 |
| Stat label | 12-13px | 400 |
| Sidebar nav item | 14px | 500 |
| Table header | 13px | 600 |
| Table cell | 14px | 400 |

---

## What This Achieves

- **Professional:** Matches billion-dollar SaaS products
- **Clean:** Whitespace, clear hierarchy, no clutter
- **Functional:** Stats visible at glance, clear navigation
- **Consistent:** Same patterns for restaurant and admin
- **Scalable:** Easy to add more nav items or stats later
