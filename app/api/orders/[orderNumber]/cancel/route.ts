import { NextRequest, NextResponse } from 'next/server'
import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import { prisma } from '@/lib/db'
import { stripe } from '@/lib/stripe'
import { sendOrderNotification } from '@/lib/notifications'

const CANCELLATION_REASONS = [
  'Item out of stock',
  'Kitchen closed early',
  'Unable to fulfill order',
  'Customer requested cancellation',
  'Other',
] as const

export async function POST(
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
    const { reason } = await req.json()

    if (!reason) {
      return NextResponse.json({ error: 'Cancellation reason is required' }, { status: 400 })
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

    // Check if order can be cancelled
    if (order.status === 'cancelled') {
      return NextResponse.json({ error: 'Order is already cancelled' }, { status: 400 })
    }

    if (order.status === 'picked_up') {
      return NextResponse.json({ error: 'Cannot cancel a picked up order' }, { status: 400 })
    }

    // Process refund via Stripe
    let refundId: string | null = null
    let refundStatus: string = 'not_processed'

    if (order.payment_intent_id) {
      try {
        const refund = await stripe.refunds.create({
          payment_intent: order.payment_intent_id,
          reason: 'requested_by_customer',
        })
        refundId = refund.id
        refundStatus = refund.status || 'succeeded'
      } catch (stripeError: any) {
        console.error('Stripe refund error:', stripeError)
        // If refund fails, we still cancel but note the refund failure
        refundStatus = 'failed'
      }
    }

    // Update the order status to cancelled
    const updatedOrder = await prisma.order.update({
      where: { order_number: orderNumber },
      data: {
        status: 'cancelled',
      },
    })

    // Send cancellation notification to customer
    await sendOrderNotification('cancelled', {
      orderNumber: order.order_number,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      customerEmail: order.customer_email,
      smsOptIn: order.sms_opt_in,
      pickupTime: order.pickup_time,
      restaurantName: order.restaurant.name,
      restaurantAddress: order.restaurant.address,
      restaurantPhone: order.restaurant.phone,
      cancellationReason: reason,
    })

    return NextResponse.json({
      success: true,
      order: {
        order_number: updatedOrder.order_number,
        status: updatedOrder.status,
        updated_at: updatedOrder.updated_at,
      },
      refund: {
        id: refundId,
        status: refundStatus,
      },
    })
  } catch (error) {
    console.error('Error cancelling order:', error)
    return NextResponse.json({ error: 'Failed to cancel order' }, { status: 500 })
  }
}

// GET endpoint to fetch valid cancellation reasons
export async function GET() {
  return NextResponse.json({ reasons: CANCELLATION_REASONS })
}
