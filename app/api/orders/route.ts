import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { stripe } from '@/lib/stripe'
import { sendOrderNotification } from '@/lib/notifications'
import type { Prisma } from '@prisma/client'

interface OrderItem {
  menuItemId: number
  menuItemName: string
  basePrice: number
  quantity: number
  customizations: {
    groupId: string
    groupName: string
    optionId: string
    optionLabel: string
    priceDelta: number
  }[]
  lineTotal: number
}

interface RequestBody {
  restaurantId: number
  paymentIntentId: string
  customerName: string
  customerPhone?: string
  customerEmail?: string
  smsOptIn?: boolean
  items: OrderItem[]
  subtotal: number
  total: number
  specialInstructions?: string
  pickupTime: string // ISO datetime
}

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json()
    const {
      restaurantId,
      paymentIntentId,
      customerName,
      customerPhone,
      customerEmail,
      smsOptIn,
      items,
      subtotal,
      total,
      specialInstructions,
      pickupTime
    } = body

    // Validate required fields
    if (!restaurantId || !paymentIntentId || !customerName || !items || !pickupTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate contact info (at least one required)
    if (!customerPhone && !customerEmail) {
      return NextResponse.json(
        { error: 'Either phone or email is required' },
        { status: 400 }
      )
    }

    // 1. Verify PaymentIntent exists and succeeded
    let paymentIntent
    try {
      paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    } catch {
      return NextResponse.json(
        { error: 'Invalid payment intent' },
        { status: 400 }
      )
    }

    if (paymentIntent.status !== 'succeeded') {
      return NextResponse.json(
        { error: 'Payment has not been completed' },
        { status: 400 }
      )
    }

    // 2. Verify PaymentIntent hasn't been used for another order
    const existingOrder = await prisma.order.findFirst({
      where: { payment_intent_id: paymentIntentId }
    })

    if (existingOrder) {
      return NextResponse.json(
        { error: 'This payment has already been used for an order' },
        { status: 400 }
      )
    }

    // 3. Get restaurant info for notification and commission
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { name: true, address: true, phone: true, status: true, commission_rate: true }
    })

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      )
    }

    // Check if restaurant is suspended
    if (restaurant.status === 'suspended') {
      return NextResponse.json(
        { error: 'This restaurant is not currently accepting orders' },
        { status: 403 }
      )
    }

    // Calculate commission
    const commissionRate = restaurant.commission_rate
    const commissionAmount = total * (commissionRate / 100)

    // 4. Generate order number (ORD-XXXX daily sequential per restaurant)
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const todayOrderCount = await prisma.order.count({
      where: {
        restaurant_id: restaurantId,
        created_at: { gte: todayStart }
      }
    })

    const orderNumber = `ORD-${String(todayOrderCount + 1).padStart(4, '0')}`

    // 5. Create Order record with commission tracking
    const order = await prisma.order.create({
      data: {
        restaurant_id: restaurantId,
        order_number: orderNumber,
        customer_name: customerName,
        customer_phone: customerPhone || null,
        customer_email: customerEmail || null,
        sms_opt_in: smsOptIn ?? false,
        items: items as unknown as Prisma.InputJsonValue,
        subtotal: subtotal,
        tax: 0, // No tax for now
        total: total,
        special_instructions: specialInstructions || null,
        pickup_time: new Date(pickupTime),
        status: 'confirmed',
        payment_intent_id: paymentIntentId,
        commission_rate: commissionRate,
        commission_amount: commissionAmount
      }
    })

    // 6. Send order confirmed notification (async, don't block response)
    sendOrderNotification('confirmed', {
      orderNumber: order.order_number,
      customerName: customerName,
      customerPhone: customerPhone,
      customerEmail: customerEmail,
      smsOptIn: smsOptIn ?? false,
      pickupTime: order.pickup_time,
      restaurantName: restaurant.name,
      restaurantAddress: restaurant.address,
      restaurantPhone: restaurant.phone
    }).catch(err => console.error('Failed to send notification:', err))

    // 7. Return order details
    return NextResponse.json({
      orderNumber: order.order_number,
      status: order.status,
      pickupTime: order.pickup_time.toISOString()
    })

  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
