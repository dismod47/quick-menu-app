import { NextRequest, NextResponse } from 'next/server'
import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import { prisma } from '@/lib/db'
import { sendOrderNotification } from '@/lib/notifications'

const VALID_STATUSES = ['confirmed', 'ready', 'picked_up', 'cancelled'] as const
const VALID_TRANSITIONS: Record<string, string[]> = {
  confirmed: ['ready', 'cancelled'],
  ready: ['picked_up', 'cancelled'],
  picked_up: [], // terminal state
  cancelled: [], // terminal state
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const session = await requireRestaurantAuth()
    const restaurantId = session.user.restaurantId

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID not found' }, { status: 400 })
    }

    const { orderNumber } = await params
    const { status } = await req.json()

    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` },
        { status: 400 }
      )
    }

    // Fetch the order
    const order = await prisma.order.findUnique({
      where: { order_number: orderNumber },
      include: { restaurant: true },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Verify order belongs to this restaurant
    if (order.restaurant_id !== restaurantId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Validate status transition
    const allowedTransitions = VALID_TRANSITIONS[order.status] || []
    if (!allowedTransitions.includes(status)) {
      return NextResponse.json(
        { error: `Cannot transition from '${order.status}' to '${status}'` },
        { status: 400 }
      )
    }

    // Update the order status
    const updatedOrder = await prisma.order.update({
      where: { order_number: orderNumber },
      data: { status },
    })

    // Send notification for 'ready' status
    if (status === 'ready') {
      await sendOrderNotification('ready', {
        orderNumber: order.order_number,
        customerName: order.customer_name,
        customerPhone: order.customer_phone,
        customerEmail: order.customer_email,
        smsOptIn: order.sms_opt_in,
        pickupTime: order.pickup_time,
        restaurantName: order.restaurant.name,
        restaurantAddress: order.restaurant.address,
        restaurantPhone: order.restaurant.phone,
      })
    }

    return NextResponse.json({
      success: true,
      order: {
        order_number: updatedOrder.order_number,
        status: updatedOrder.status,
        updated_at: updatedOrder.updated_at,
      },
    })
  } catch (error) {
    console.error('Error updating order status:', error)
    return NextResponse.json({ error: 'Failed to update order status' }, { status: 500 })
  }
}
