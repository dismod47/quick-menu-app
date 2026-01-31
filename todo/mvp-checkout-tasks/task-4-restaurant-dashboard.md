# Task 4: Restaurant Order Dashboard

**Reference**: `todo/prd-mvp-checkout.md` Section 3.7
**Dependencies**: Task 3 (Checkout & Payment)
**Estimated Complexity**: Medium

---

## Overview

Enhance the restaurant dashboard to display incoming orders and allow staff to manage order status through the fulfillment flow: confirmed → preparing → ready → picked_up.

---

## Deliverables

### 1. API: Get Restaurant Orders

**File**: `app/api/restaurant/orders/route.ts`

**GET** - Returns orders for the authenticated restaurant

**Authentication**: Requires restaurant role, uses session's restaurantId

**Query params**:
- `status` (optional): Filter by status (comma-separated for multiple)
- `date` (optional): Filter by date (default: today)

**Response**:
```typescript
{
  orders: Order[]
  counts: {
    confirmed: number
    preparing: number
    ready: number
    picked_up: number
  }
}
```

**Default behavior**: Returns today's orders, sorted by pickup_time ascending

### 2. API: Update Order Status

**File**: `app/api/restaurant/orders/[id]/status/route.ts`

**PUT** - Updates order status

**Authentication**: Requires restaurant role, order must belong to restaurant

**Request body**:
```typescript
{
  status: 'confirmed' | 'preparing' | 'ready' | 'picked_up'
}
```

**Validation**:
- Status must be valid value
- Optional: Enforce status flow (can't go backwards, can't skip steps)

**Response**:
```typescript
{
  id: number
  status: string
  updated_at: string
}
```

### 3. Order Card Component

**File**: `components/restaurant/OrderCard.tsx`

Detailed card display for a single order:

```
┌─────────────────────────────────────────────────┐
│  ORD-0042                        ● Confirmed    │
│                                                 │
│  📞 John Doe                    Pickup: 5:45 PM │
│     555-123-4567                (in 12 min)     │
│                                                 │
│  ─────────────────────────────────────────────  │
│                                                 │
│  2x  Kung Pao Chicken                   $24.00  │
│      → Spice Level: Hot                         │
│      → Rice: Fried Rice (+$2)                   │
│                                                 │
│  1x  Spring Rolls                        $6.50  │
│                                                 │
│  ─────────────────────────────────────────────  │
│                                                 │
│  📝 "No peanuts please - allergy"               │
│                                                 │
│  ─────────────────────────────────────────────  │
│  Total: $30.50                                  │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │         START PREPARING                 │   │
│  └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

**Sections**:
1. **Header**: Order number + status badge
2. **Customer info**: Name, phone/email, pickup time with countdown
3. **Items list**: Each item with quantity, name, customizations, line total
4. **Special instructions**: Highlighted if present
5. **Total**: Order total
6. **Action button**: Based on current status

**Status badge colors**:
- Confirmed: Blue
- Preparing: Orange/Yellow
- Ready: Green
- Picked Up: Gray

**Pickup time countdown**:
- Show "in X min" or "X min ago" relative to current time
- Highlight/warn if overdue

### 4. Status Action Button

**File**: `components/restaurant/StatusButton.tsx`

Dynamic button based on current order status:

| Current Status | Button Text | Next Status |
|----------------|-------------|-------------|
| confirmed | "Start Preparing" | preparing |
| preparing | "Mark Ready" | ready |
| ready | "Mark Picked Up" | picked_up |
| picked_up | (no button) | - |

**Behavior**:
- Click calls status update API
- Show loading state during update
- Optimistic UI update

### 5. Order List Component

**File**: `components/restaurant/OrderList.tsx`

Container that displays multiple OrderCards:

**Features**:
- Groups or filters by status
- Empty state message per section
- Auto-refresh every 30 seconds (simple polling)

**Layout options**:
- Single column of cards
- Or split into columns by status (Kanban-style)

Recommend: Simple single column sorted by pickup time, with status filter tabs.

### 6. Update Restaurant Dashboard Page

**File**: `app/restaurant/dashboard/page.tsx`

**Enhance existing page**:

**Header**:
- Restaurant name
- Current date/time
- Refresh button (manual refresh)

**Filter tabs**:
- "Active" (confirmed + preparing + ready) - default
- "Completed" (picked_up)
- Or individual status tabs

**Stats bar** (optional but nice):
- Count badges: "3 Confirmed | 2 Preparing | 1 Ready"

**Main content**:
- OrderList component with filtered orders

**Empty state**:
- "No orders yet today" with friendly message

### 7. Auto-Refresh (Polling)

Simple polling approach for MVP:

```typescript
useEffect(() => {
  const interval = setInterval(() => {
    refetchOrders()
  }, 30000) // 30 seconds

  return () => clearInterval(interval)
}, [])
```

Future improvement: Replace with WebSocket/Supabase Realtime

### 8. Sound Notification (Optional Enhancement)

Play a sound when new order arrives:

```typescript
const playNewOrderSound = () => {
  const audio = new Audio('/sounds/new-order.mp3')
  audio.play()
}
```

Add a simple chime/bell sound file to `public/sounds/`

---

## Files to Create/Modify

| File | Action |
|------|--------|
| `app/api/restaurant/orders/route.ts` | Create |
| `app/api/restaurant/orders/[id]/status/route.ts` | Create |
| `components/restaurant/OrderCard.tsx` | Create |
| `components/restaurant/OrderList.tsx` | Create |
| `components/restaurant/StatusButton.tsx` | Create |
| `app/restaurant/dashboard/page.tsx` | Modify (major enhancement) |
| `public/sounds/new-order.mp3` | Create (optional) |

---

## Acceptance Criteria

### API
- [ ] GET /api/restaurant/orders returns orders for authenticated restaurant
- [ ] Orders filtered to today by default
- [ ] Status filter works
- [ ] PUT /api/restaurant/orders/[id]/status updates status
- [ ] Status update validates order belongs to restaurant
- [ ] Returns 401 if not authenticated as restaurant

### Order Display
- [ ] Order cards show all required information
- [ ] Order number prominent
- [ ] Customer contact info visible
- [ ] Pickup time shown with countdown
- [ ] All items listed with customizations
- [ ] Special instructions highlighted
- [ ] Status badge color-coded

### Status Management
- [ ] Correct action button shown for each status
- [ ] Clicking button updates status
- [ ] UI updates immediately (optimistic)
- [ ] Status progresses: confirmed → preparing → ready → picked_up

### Dashboard
- [ ] Dashboard loads orders on mount
- [ ] Filter tabs work (Active vs Completed)
- [ ] Orders sorted by pickup time
- [ ] Auto-refresh every 30 seconds
- [ ] Empty state shown when no orders
- [ ] Manual refresh button works

---

## Testing Scenarios

1. **New order appears**: Place order from customer flow, verify it shows in dashboard
2. **Status progression**: Walk an order through all statuses
3. **Multiple orders**: Verify sorting and filtering with 5+ orders
4. **Different statuses**: Have orders in different statuses, verify display
5. **Overdue orders**: Set pickup time in past, verify visual warning
6. **Empty state**: Clear all orders, verify empty message

---

## Future Enhancements (Out of Scope)

- Real-time updates via WebSocket
- Kitchen display mode (larger, simpler view)
- Print ticket functionality
- Order history beyond today
- Search/filter by customer name or order number

---

## Status

**[ ] NOT-DONE**
