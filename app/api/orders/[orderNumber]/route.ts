import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

interface RouteParams {
  params: Promise<{ orderNumber: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { orderNumber } = await params

    if (!orderNumber) {
      return NextResponse.json(
        { error: 'Order number is required' },
        { status: 400 }
      )
    }

    const order = await prisma.order.findUnique({
      where: { order_number: orderNumber },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            slug: true,
            address: true,
            phone: true
          }
        }
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Return sanitized order (no payment details)
    return NextResponse.json({
      orderNumber: order.order_number,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      customerEmail: order.customer_email,
      items: order.items,
      subtotal: order.subtotal,
      tax: order.tax,
      total: order.total,
      specialInstructions: order.special_instructions,
      pickupTime: order.pickup_time.toISOString(),
      status: order.status,
      createdAt: order.created_at.toISOString(),
      restaurant: order.restaurant
    })

  } catch (error) {
    console.error('Get order error:', error)
    return NextResponse.json(
      { error: 'Failed to retrieve order' },
      { status: 500 }
    )
  }
}
