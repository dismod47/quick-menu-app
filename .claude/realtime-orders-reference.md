# Real-Time Orders Reference

## Overview
Real-time order management for restaurant dashboard with SSE streaming, status updates, and notifications.

## Files

### API Routes
| Path | Method | Purpose |
|------|--------|---------|
| `app/api/restaurant/orders/route.ts` | GET | Fetch all orders for restaurant |
| `app/api/restaurant/orders/stream/route.ts` | GET | SSE stream for real-time updates |
| `app/api/orders/[orderNumber]/status/route.ts` | PUT | Update order status |
| `app/api/orders/[orderNumber]/cancel/route.ts` | POST, GET | Cancel order + refund, get reasons |

### Components
| Path | Purpose |
|------|---------|
| `components/restaurant/DashboardClient.tsx` | Main dashboard with notification support |
| `components/restaurant/OrderList.tsx` | Order list with status buttons |
| `components/restaurant/CancelOrderModal.tsx` | Cancellation reason selector |
| `components/restaurant/ConnectionStatus.tsx` | SSE connection indicator |

## Order Status Flow
```
confirmed -> ready -> picked_up
    |
    v
cancelled
```

## Status Update API
```
PUT /api/orders/{orderNumber}/status
Body: { status: "ready" | "picked_up" }
Response: { success: true, order: { order_number, status, updated_at } }
```

## Cancel Order API
```
POST /api/orders/{orderNumber}/cancel
Body: { reason: string }
Response: { success: true, order: {...}, refund: { id, status } }

GET /api/orders/{orderNumber}/cancel
Response: { reasons: string[] }
```

## SSE Event Types
| Type | Payload | When |
|------|---------|------|
| `connected` | `{ timestamp }` | On connection |
| `new_order` | Full order object | New order placed |
| `status_update` | `{ id, order_number, status, updated_at }` | Status changed |

## Cancellation Reasons
- Item out of stock
- Kitchen closed early
- Unable to fulfill order
- Customer requested cancellation
- Other (custom text)

## Notifications
- **Sound**: Plays `/notification.mp3` on new order
- **Browser**: Push notification via Notification API
- **Customer**: SMS/Email via `lib/notifications.ts`

## Key Implementation Notes
- SSE polls every 3 seconds for new orders and status changes
- Refunds processed via Stripe API using `payment_intent_id`
- Multi-device sync via SSE broadcasting status changes
- Browser notification permission requested on first dashboard visit
