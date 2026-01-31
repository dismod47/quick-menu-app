import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { logAudit, getClientIP } from '@/lib/audit'

// GET - Fetch single restaurant by ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const restaurantId = parseInt(id)

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    return NextResponse.json(restaurant)
  } catch (error) {
    console.error('Error fetching restaurant:', error)
    return NextResponse.json(
      { error: 'Failed to fetch restaurant' },
      { status: 500 }
    )
  }
}

// PUT - Update restaurant by ID
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const restaurantId = parseInt(id)
    const body = await req.json()

    // Check if restaurant exists
    const existing = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    // Validate and sanitize update fields
    const allowedFields = [
      'name', 'address', 'phone', 'description', 'hours',
      'banner_image_url', 'highlight_item_ids', 'category_order',
      'status', 'commission_rate'
    ]

    const updateData: Record<string, unknown> = {}

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        // Validate specific fields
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
        } else if (field === 'status') {
          if (!['active', 'suspended'].includes(body.status)) {
            return NextResponse.json({ error: 'Status must be "active" or "suspended"' }, { status: 400 })
          }
          updateData.status = body.status
        } else if (field === 'commission_rate') {
          const rate = parseFloat(body.commission_rate)
          if (isNaN(rate) || rate < 0 || rate > 100) {
            return NextResponse.json({ error: 'Commission rate must be between 0 and 100' }, { status: 400 })
          }
          updateData.commission_rate = rate
        } else {
          updateData[field] = body[field]
        }
      }
    }

    // Update restaurant
    const restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: updateData,
    })

    // Audit logging for important changes
    const userId = session.user.id ? parseInt(session.user.id, 10) : null
    const ipAddress = getClientIP(req)

    if (body.status !== undefined && body.status !== existing.status) {
      await logAudit({
        userId,
        action: body.status === 'suspended' ? 'restaurant_suspended' : 'restaurant_activated',
        entityType: 'restaurant',
        entityId: restaurantId,
        details: {
          restaurant_name: restaurant.name,
          previous_status: existing.status,
          new_status: body.status
        },
        ipAddress
      })
    }

    if (body.commission_rate !== undefined && body.commission_rate !== existing.commission_rate) {
      await logAudit({
        userId,
        action: 'commission_updated',
        entityType: 'restaurant',
        entityId: restaurantId,
        details: {
          restaurant_name: restaurant.name,
          previous_rate: existing.commission_rate,
          new_rate: body.commission_rate
        },
        ipAddress
      })
    }

    return NextResponse.json(restaurant)
  } catch (error) {
    console.error('Error updating restaurant:', error)
    return NextResponse.json(
      { error: 'Failed to update restaurant' },
      { status: 500 }
    )
  }
}

// DELETE - Delete restaurant by ID
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const restaurantId = parseInt(id)

    // Check if restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    // Delete related records first (cascade delete)
    // Delete restaurant users
    await prisma.user.deleteMany({
      where: { restaurant_id: restaurantId }
    })

    // Delete menu items
    await prisma.menuItem.deleteMany({
      where: { restaurant_id: restaurantId }
    })

    // Delete orders
    await prisma.order.deleteMany({
      where: { restaurant_id: restaurantId }
    })

    // Finally delete the restaurant
    await prisma.restaurant.delete({
      where: { id: restaurantId }
    })

    return NextResponse.json({
      success: true,
      message: 'Restaurant deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting restaurant:', error)
    return NextResponse.json(
      { error: 'Failed to delete restaurant' },
      { status: 500 }
    )
  }
}
