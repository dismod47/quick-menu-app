import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { stripe } from '@/lib/stripe'
import { isRestaurantOpen } from '@/lib/hours'

interface CartItemInput {
  menuItemId: number
  quantity: number
  customizations: {
    groupId: string
    optionId: string
    priceDelta: number
  }[]
}

interface RequestBody {
  restaurantId: number
  items: CartItemInput[]
}

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json()
    const { restaurantId, items } = body

    // Validate request
    if (!restaurantId || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request: restaurantId and items are required' },
        { status: 400 }
      )
    }

    // 1. Validate restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { id: true, hours: true }
    })

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      )
    }

    // 2. Validate restaurant is open
    const hours = restaurant.hours as Record<string, string> | null
    if (!isRestaurantOpen(hours)) {
      return NextResponse.json(
        { error: 'Restaurant is currently closed' },
        { status: 400 }
      )
    }

    // 3. Fetch all menu items from DB
    const menuItemIds = items.map(item => item.menuItemId)
    const menuItems = await prisma.menuItem.findMany({
      where: {
        id: { in: menuItemIds },
        restaurant_id: restaurantId
      },
      select: {
        id: true,
        name: true,
        price: true,
        is_active: true,
        in_stock: true,
        customizations: true
      }
    })

    // Create lookup map
    const menuItemMap = new Map(menuItems.map(item => [item.id, item]))

    // 4. Validate all items exist, are active, and in_stock
    const errors: string[] = []
    for (const cartItem of items) {
      const menuItem = menuItemMap.get(cartItem.menuItemId)

      if (!menuItem) {
        errors.push(`Item with ID ${cartItem.menuItemId} not found`)
        continue
      }

      if (!menuItem.is_active) {
        errors.push(`"${menuItem.name}" is no longer available`)
        continue
      }

      if (!menuItem.in_stock) {
        errors.push(`"${menuItem.name}" is out of stock`)
      }
    }

    if (errors.length > 0) {
      return NextResponse.json(
        { error: errors.join(', ') },
        { status: 400 }
      )
    }

    // 5. Recalculate subtotal server-side (don't trust client)
    let subtotal = 0
    for (const cartItem of items) {
      const menuItem = menuItemMap.get(cartItem.menuItemId)!

      // Base price
      let itemPrice = menuItem.price

      // Add customization price deltas (validate against DB)
      const dbCustomizations = menuItem.customizations as Array<{
        id: string
        options: Array<{ id: string; price_delta: number }>
      }> | null

      if (cartItem.customizations && cartItem.customizations.length > 0 && dbCustomizations) {
        for (const customization of cartItem.customizations) {
          const group = dbCustomizations.find(g => g.id === customization.groupId)
          if (group) {
            const option = group.options.find(o => o.id === customization.optionId)
            if (option) {
              itemPrice += option.price_delta
            }
          }
        }
      }

      subtotal += itemPrice * cartItem.quantity
    }

    // Round to 2 decimal places
    subtotal = Math.round(subtotal * 100) / 100

    // Convert to cents for Stripe
    const amountInCents = Math.round(subtotal * 100)

    // 6. Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        restaurantId: restaurantId.toString(),
      }
    })

    // 7. Return response
    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      calculatedTotal: subtotal
    })

  } catch (error) {
    console.error('Create payment intent error:', error)
    return NextResponse.json(
      { error: 'Failed to create payment intent' },
      { status: 500 }
    )
  }
}
