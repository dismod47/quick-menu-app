# Real-Time Orders & Status Management

## Real-Time Updates
Use WebSockets for fastest possible updates. Every browser tab on the orders page should receive updates.

### What Triggers Updates
- New order placed
- Order status changed (by any user)
- Order cancelled

### New Order Notifications (Restaurant Side)
When new order comes in:
- Play sound alert
- Browser push notification (request permission on first visit)
- Visual highlight/flash on the new order
- Order list updates automatically (no refresh needed)

### Multi-Device Sync
- Multiple restaurant staff can be logged in simultaneously
- All see the same orders
- All see status changes in real-time
- If one person marks "ready", everyone sees it update instantly

## Order Statuses
Simple flow:
```
confirmed → ready → picked_up
    ↓
cancelled
```

- **confirmed** - default when order is placed
- **ready** - restaurant clicks when food is ready
- **cancelled** - restaurant cancels (triggers refund)
- **picked_up** - customer picked up their order

## Orders Screen UI
Each order card should have:
- Order number
- Customer name
- Customer phone (click to call)
- Customer email
- Items ordered
- Special instructions
- Pickup time
- Total amount
- Current status
- Status action buttons

### Status Buttons
- If confirmed: show "Mark Ready" button
- If ready: show "Mark Picked Up" button
- Always show "Cancel Order" button (except if already cancelled or picked up)

## Cancel Order Flow
1. Restaurant clicks "Cancel Order"
2. Modal appears with preset cancellation reasons:
   - "Item out of stock"
   - "Kitchen closed early"
   - "Unable to fulfill order"
   - "Customer requested cancellation"
   - "Other"
3. Restaurant selects reason
4. System processes full refund via Stripe API
5. Customer gets notification (SMS if opted in, email if provided)
6. Order status updates to "cancelled"

## Stripe Refund
- Use Stripe API to issue full refund
- Store refund status on order
- Order has `payment_intent_id` - use this for refund

## Files to Check/Create
- `app/restaurant/dashboard/page.tsx` - current orders page
- Need WebSocket server setup (or use Supabase Realtime, Pusher, etc.)
- `app/api/orders/[orderNumber]/status/route.ts` - new endpoint for status updates
- `app/api/orders/[orderNumber]/cancel/route.ts` - new endpoint for cancellation + refund
