import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireRestaurantAuth } from '@/lib/restaurant-auth'

// GET - Fetch restaurant info for authenticated restaurant
export async function GET() {
  try {
    const session = await requireRestaurantAuth()
    const restaurantId = session.user.restaurantId

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID not found in session' }, { status: 400 })
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    return NextResponse.json(restaurant)
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized: Restaurant access only') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error fetching restaurant:', error)
    return NextResponse.json({ error: 'Failed to fetch restaurant' }, { status: 500 })
  }
}

// PUT - Update restaurant info (cannot change slug)
export async function PUT(req: NextRequest) {
  try {
    const session = await requireRestaurantAuth()
    const restaurantId = session.user.restaurantId

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID not found in session' }, { status: 400 })
    }

    const body = await req.json()

    // Check if restaurant exists
    const existing = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    // Restaurant can update these fields but NOT slug
    const allowedFields = [
      'name', 'address', 'phone', 'email', 'description', 'hours',
      'banner_image_url', 'highlight_item_ids', 'category_order',
      'ordering_paused', 'ordering_paused_message',
      'notification_sound', 'notification_browser', 'order_lead_time_minutes'
    ]

    const updateData: Record<string, unknown> = {}

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (field === 'name') {
          if (typeof body.name !== 'string' || body.name.trim().length < 2) {
            return NextResponse.json({ error: 'Name must be at least 2 characters' }, { status: 400 })
          }
          updateData.name = body.name.trim()
        } else if (field === 'phone' && body.phone !== null) {
          if (typeof body.phone === 'string' && body.phone.length > 50) {
            return NextResponse.json({ error: 'Phone number too long' }, { status: 400 })
          }
          updateData.phone = body.phone || null
        } else if (field === 'address' && body.address !== null) {
          if (typeof body.address === 'string' && body.address.length > 500) {
            return NextResponse.json({ error: 'Address too long' }, { status: 400 })
          }
          updateData.address = body.address || null
        } else if (field === 'description' && body.description !== null) {
          if (typeof body.description === 'string' && body.description.length > 2000) {
            return NextResponse.json({ error: 'Description too long' }, { status: 400 })
          }
          updateData.description = body.description || null
        } else if (field === 'email' && body.email !== null) {
          if (typeof body.email === 'string' && body.email.length > 0) {
            // Basic email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!emailRegex.test(body.email)) {
              return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
            }
            if (body.email.length > 255) {
              return NextResponse.json({ error: 'Email too long' }, { status: 400 })
            }
          }
          updateData.email = body.email || null
        } else if (field === 'ordering_paused') {
          updateData.ordering_paused = Boolean(body.ordering_paused)
        } else if (field === 'ordering_paused_message' && body.ordering_paused_message !== null) {
          if (typeof body.ordering_paused_message === 'string' && body.ordering_paused_message.length > 500) {
            return NextResponse.json({ error: 'Pause message too long' }, { status: 400 })
          }
          updateData.ordering_paused_message = body.ordering_paused_message || null
        } else if (field === 'notification_sound') {
          updateData.notification_sound = Boolean(body.notification_sound)
        } else if (field === 'notification_browser') {
          updateData.notification_browser = Boolean(body.notification_browser)
        } else if (field === 'order_lead_time_minutes') {
          const leadTime = parseInt(body.order_lead_time_minutes, 10)
          if (isNaN(leadTime) || leadTime < 0 || leadTime > 120) {
            return NextResponse.json({ error: 'Lead time must be between 0 and 120 minutes' }, { status: 400 })
          }
          updateData.order_lead_time_minutes = leadTime
        } else {
          updateData[field] = body[field]
        }
      }
    }

    const restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: updateData,
    })

    return NextResponse.json(restaurant)
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized: Restaurant access only') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error updating restaurant:', error)
    return NextResponse.json({ error: 'Failed to update restaurant' }, { status: 500 })
  }
}
