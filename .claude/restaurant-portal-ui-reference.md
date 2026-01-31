# Restaurant Portal UI Components

## New Components (Jan 2026)

### RestaurantSidebar
`components/dashboard/RestaurantSidebar.tsx`

Light-themed sidebar for restaurant portal.

**Props:**
```typescript
{
  restaurantName: string
  username: string
  onLogout: () => void
}
```

**Features:**
- White background, blue accent color
- Mobile responsive with hamburger menu
- Nav items: Dashboard, Orders, Menu, History
- User section with avatar + role + logout

### OperatingHoursIndicator
`components/dashboard/OperatingHoursIndicator.tsx`

Displays open/closed status badge.

**Props:**
```typescript
{
  hours: Record<string, string> | null  // from Restaurant.hours
}
```

**Behavior:**
- Green badge when open: "Open today: 9:00 AM - 9:00 PM"
- Gray badge when closed with next open time
- Updates every minute
- Uses `lib/hours.ts` utilities

### RestaurantEmptyState
`components/dashboard/RestaurantEmptyState.tsx`

Empty state shown when no orders today.

**No props required.**

## Updated Components

### RestaurantDashboardClient
`components/dashboard/RestaurantDashboardClient.tsx`

Now uses:
- `RestaurantSidebar` (light theme)
- `StatCard` with Lucide icons and colors
- `OperatingHoursIndicator`
- `RestaurantEmptyState` when `todayOrders === 0`

**New prop:**
```typescript
hours: Record<string, string> | null
```

## Data Flow

```
app/restaurant/page.tsx
  |-- Fetches: session, order counts, restaurant.hours
  |-- Passes all to RestaurantDashboardClient
```

## Styling

- Sidebar: 256px wide (w-64)
- Main content: `md:ml-64`
- Stat cards: colored icons (blue/orange/green)
- Nav cards: colored icon backgrounds with borders
