# Dashboard UI Reference

## Layout Structure

### Admin Dashboard (Light Theme)
```
┌──────────┬─────────────────────────────────────────────┐
│          │  Greeting + Stats (3 cols with icons)       │
│  SIDEBAR │  Quick Access (2x2 grid)                    │
│  (white) │  Restaurants Table (search + sort)          │
│  256px   │                                             │
└──────────┴─────────────────────────────────────────────┘
```

### Restaurant Dashboard (Dark Theme)
```
┌──────────┬─────────────────────────────────────────────┐
│          │                                             │
│  SIDEBAR │           MAIN CONTENT AREA                 │
│  (dark)  │           (scrollable, full-width)          │
│  220px   │                                             │
└──────────┴─────────────────────────────────────────────┘
```

## Key Files

| File | Purpose |
|------|---------|
| `components/dashboard/DashboardSidebar.tsx` | Sidebar with light/dark variants |
| `components/dashboard/StatCard.tsx` | Stats card with optional icon |
| `components/dashboard/NavCard.tsx` | Navigation card (grid or legacy) |
| `components/dashboard/RestaurantsTable.tsx` | Searchable, sortable table |
| `components/dashboard/EmptyState.tsx` | Empty state for no restaurants |
| `components/dashboard/AdminDashboardClient.tsx` | Admin dashboard UI |
| `components/dashboard/RestaurantDashboardClient.tsx` | Restaurant dashboard UI |
| `components/dashboard/index.ts` | Barrel exports |
| `app/api/admin/dashboard-stats/route.ts` | Orders/revenue stats API |
| `app/admin/dashboard/page.tsx` | Admin dashboard page (server) |

## DashboardSidebar

Supports two variants:

```tsx
// Light theme (Admin)
<DashboardSidebar
  title="Admin"
  brandIcon={Store}       // LucideIcon
  navItems={navItems}     // LucideIcon or JSX
  username={username}
  onLogout={handleLogout}
  variant="light"
/>

// Dark theme (Restaurant) - default
<DashboardSidebar
  title={restaurantName}
  navItems={navItems}
  username={username}
  onLogout={handleLogout}
/>
```

## StatCard

```tsx
// With icon (Admin style)
<StatCard
  icon={Store}
  label="Total Restaurants"
  value="12"
  iconColor="bg-blue-100 text-blue-600"
/>

// Without icon (legacy)
<StatCard label="Today's Orders" value={42} />
```

## NavCard

```tsx
// Grid style with colored icon (Admin)
<NavCard
  href="/admin/restaurants/new"
  icon={Plus}
  title="Add Restaurant"
  description="Create a new restaurant"
  iconColor="bg-blue-50 text-blue-600 border-blue-200"
  disabled={false}
/>

// Legacy style (Restaurant)
<NavCard
  href="/restaurant/orders"
  icon={<svg>...</svg>}
  title="Orders"
  description="View incoming orders"
  count={5}
/>
```

## RestaurantsTable

Features:
- Search by name or slug
- Sort by: name, slug, ordersToday, created_at
- Action buttons: Edit Menu, Credentials
- Create Restaurant button

```tsx
<RestaurantsTable restaurants={[
  { id: 1, name: "...", slug: "...", ordersToday: 5, created_at: new Date(), hasCredentials: true }
]} />
```

## Colors

### Admin (Light Theme)
| Element | Class |
|---------|-------|
| Sidebar bg | `bg-white border-gray-200` |
| Active nav | `bg-blue-600 text-white` |
| Content bg | `bg-gray-50` |
| Card bg | `bg-white border-gray-200` |
| Icon colors | `bg-blue-100 text-blue-600` etc |

### Restaurant (Dark Theme)
| Element | Color |
|---------|-------|
| Sidebar bg | `#2d2d2d` |
| Sidebar text | `#e5e5e5` / `#a3a3a3` |
| Active nav | `#3d3d3d` + blue border |
| Content bg | `#fafafa` |

## API: Dashboard Stats

`GET /api/admin/dashboard-stats`

Returns:
```json
{
  "totalOrdersToday": 156,
  "totalRevenueToday": 8450.75,
  "ordersByRestaurant": { "1": 45, "2": 32 }
}
```

## Mobile Behavior
- Below 768px: Sidebar hidden, hamburger button appears
- Hamburger opens sidebar as overlay with backdrop
- X button or tap outside to close

## Adding Nav Items (Admin)

```tsx
// components/dashboard/AdminDashboardClient.tsx
const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/restaurants', label: 'Restaurants', icon: Store },
]
```

## Dependencies
- `lucide-react` - Icon library
