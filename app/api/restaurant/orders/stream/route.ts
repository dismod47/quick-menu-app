import { NextRequest } from 'next/server';
import { requireRestaurantAuth } from '@/lib/restaurant-auth';
import { prisma } from '@/lib/db';

export const runtime = 'nodejs'; // Required for SSE
export const dynamic = 'force-dynamic';

// Track order statuses for change detection
interface OrderSnapshot {
  id: number;
  status: string;
  updated_at: Date;
}

export async function GET(req: NextRequest) {
  try {
    // Verify authentication and get restaurant ID
    const session = await requireRestaurantAuth();
    const restaurantId = session.user.restaurantId;

    if (!restaurantId) {
      return new Response(JSON.stringify({ error: 'Restaurant ID not found' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Create SSE stream
    const stream = new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        let lastCheckTime = new Date();
        let orderSnapshots: Map<number, OrderSnapshot> = new Map();

        // Initialize order snapshots
        const initSnapshots = async () => {
          const orders = await prisma.order.findMany({
            where: { restaurant_id: restaurantId },
            select: { id: true, status: true, updated_at: true },
          });
          orders.forEach((order) => {
            orderSnapshots.set(order.id, {
              id: order.id,
              status: order.status,
              updated_at: order.updated_at,
            });
          });
        };
        initSnapshots();

        // Send initial connection success message
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })}\n\n`)
        );

        // Heartbeat to keep connection alive (every 30 seconds)
        const heartbeat = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(': heartbeat\n\n'));
          } catch (error) {
            clearInterval(heartbeat);
            clearInterval(pollOrders);
          }
        }, 30000);

        // Poll for new orders and status changes every 3 seconds
        const pollOrders = setInterval(async () => {
          try {
            // Fetch orders created since last check (new orders)
            const newOrders = await prisma.order.findMany({
              where: {
                restaurant_id: restaurantId,
                created_at: {
                  gte: lastCheckTime,
                },
              },
              orderBy: {
                created_at: 'desc',
              },
            });

            // Send each new order as an SSE event
            for (const order of newOrders) {
              const orderData = {
                ...order,
                items: typeof order.items === 'string' ? JSON.parse(order.items) : order.items,
                type: 'new_order',
              };

              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify(orderData)}\n\n`)
              );

              // Add to snapshots
              orderSnapshots.set(order.id, {
                id: order.id,
                status: order.status,
                updated_at: order.updated_at,
              });
            }

            // Check for status changes on existing orders
            const existingOrderIds = Array.from(orderSnapshots.keys());
            if (existingOrderIds.length > 0) {
              const currentOrders = await prisma.order.findMany({
                where: {
                  restaurant_id: restaurantId,
                  id: { in: existingOrderIds },
                },
                select: { id: true, order_number: true, status: true, updated_at: true },
              });

              for (const order of currentOrders) {
                const snapshot = orderSnapshots.get(order.id);
                if (snapshot && snapshot.status !== order.status) {
                  // Status changed - broadcast update
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({
                      type: 'status_update',
                      id: order.id,
                      order_number: order.order_number,
                      status: order.status,
                      updated_at: order.updated_at,
                    })}\n\n`)
                  );

                  // Update snapshot
                  orderSnapshots.set(order.id, {
                    id: order.id,
                    status: order.status,
                    updated_at: order.updated_at,
                  });
                }
              }
            }

            // Update last check time
            if (newOrders.length > 0) {
              lastCheckTime = new Date();
            }
          } catch (error) {
            console.error('Error polling orders:', error);
            // Continue polling even if there's an error
          }
        }, 3000);

        // Cleanup when client disconnects
        req.signal.addEventListener('abort', () => {
          clearInterval(heartbeat);
          clearInterval(pollOrders);
          try {
            controller.close();
          } catch (error) {
            // Controller may already be closed
          }
        });
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no', // Disable buffering in nginx
      },
    });
  } catch (error) {
    console.error('SSE endpoint error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
