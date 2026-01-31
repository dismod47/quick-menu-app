# Settings & Analytics Reference

## Settings Page

**Route:** `/restaurant/settings`

### New Schema Fields (Restaurant model)
```prisma
email                     String?
ordering_paused           Boolean  @default(false)
ordering_paused_message   String?
notification_sound        Boolean  @default(true)
notification_browser      Boolean  @default(true)
order_lead_time_minutes   Int      @default(15)
```

### Settings API
`PUT /api/restaurant/info` - accepts all settings fields

### Features
- **Pause Ordering**: Toggle to stop accepting orders. Shows banner on customer menu, disables add-to-cart buttons, blocks checkout.
- **Contact Info**: Phone, email, address
- **Business Hours**: Day-by-day hours editing
- **Order Lead Time**: 0-120 minutes, enforced at checkout pickup time selection
- **Notifications**: Sound and browser notification toggles (synced across devices)

### Key Files
| File | Purpose |
|------|---------|
| `app/restaurant/settings/page.tsx` | Server component |
| `app/restaurant/settings/SettingsClient.tsx` | UI component |

---

## Analytics Dashboard

**Route:** `/restaurant` (landing page after login)

### Analytics API
`GET /api/restaurant/analytics`

**Response:**
```json
{
  "today": {
    "revenue": 1234.56,
    "orderCount": 42,
    "avgOrderValue": 29.39
  },
  "comparison": {
    "revenueChange": 12.5,
    "orderCountChange": -5.2,
    "vsLabel": "vs last Tuesday"
  },
  "trends": {
    "ordersByHour": [0, 0, 0, 0, 0, 0, 2, 5, 8, ...],
    "revenueByDay": [
      { "day": "Mon", "date": "2024-01-22", "revenue": 850, "orders": 28 }
    ],
    "busiestDay": { "day": "Sat", "orders": 65 }
  }
}
```

### Charts (recharts)
- **Orders by Hour**: Bar chart, 6 AM - 10 PM
- **Revenue 7 Days**: Line chart with tooltips

### Key Files
| File | Purpose |
|------|---------|
| `app/restaurant/page.tsx` | Server component |
| `components/dashboard/RestaurantDashboardClient.tsx` | Analytics UI |
| `app/api/restaurant/analytics/route.ts` | Data aggregation |

---

## Ordering Paused Flow

1. Restaurant toggles pause in Settings
2. Customer menu shows banner: "Not Accepting Orders Right Now"
3. "Add to Cart" buttons show "Ordering Paused" (disabled)
4. Cart validation blocks checkout with custom message
5. Restaurant dashboard shows "Ordering Paused" badge

### Customer-side Files
| File | Change |
|------|--------|
| `app/[slug]/page.tsx` | Passes `ordering_paused` to MenuSection |
| `components/menu/MenuSection.tsx` | Shows banner, disables buttons |
| `lib/cart.ts` | `validateCartItems()` blocks if paused |

---

## Order Lead Time Flow

1. Restaurant sets lead time in Settings (0 = ASAP allowed)
2. Value stored in cart context when adding items
3. Checkout passes to PickupTimeSelect
4. Time options calculated from lead time

### Files
| File | Change |
|------|--------|
| `components/cart/CartContext.tsx` | Stores `orderLeadTimeMinutes` |
| `components/checkout/PickupTimeSelect.tsx` | Uses `leadTimeMinutes` prop |
| `components/checkout/CheckoutForm.tsx` | Passes lead time |
| `app/[slug]/checkout/page.tsx` | Passes from cart |

---

## Sidebar Navigation

Updated `components/dashboard/RestaurantSidebar.tsx`:
- Dashboard (analytics)
- Orders
- Menu
- History
- Settings (new)
