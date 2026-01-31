# Story 6 Instructions: Real-Time Order Updates (SSE)

## What This Story Should Contain

Implement Server-Sent Events (SSE) to push real-time order updates to the restaurant dashboard. Create an SSE endpoint at `/api/restaurant/orders/stream` that maintains an open connection and pushes new orders to connected restaurant clients. Update the restaurant dashboard to establish SSE connection on page load and display new orders instantly when they arrive. Include browser notification sound/alert when new order appears. Implement proper connection handling (reconnection on disconnect, cleanup on logout). This story makes the dashboard truly live and reactive to incoming orders.

## Key Deliverables
- SSE API endpoint at `/api/restaurant/orders/stream`
- Client-side SSE connection in restaurant dashboard
- Real-time order display when new order created
- Browser notification/sound alert on new order
- Connection management (reconnect, cleanup)
- Restaurant-scoped SSE (only their orders)
