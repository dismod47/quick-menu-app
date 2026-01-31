import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import { unlink } from 'fs/promises'
import path from 'path'

// PUT - Update menu item (only if owned by restaurant)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRestaurantAuth()
    const restaurantId = session.user.restaurantId

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID not found in session' }, { status: 400 })
    }

    const { id } = await params
    const itemId = parseInt(id)

    // Check if item exists and belongs to this restaurant
    const existingItem = await prisma.menuItem.findUnique({
      where: { id: itemId },
    })

    if (!existingItem) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 })
    }

    if (existingItem.restaurant_id !== restaurantId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const {
      name,
      price,
      image_url,
      description,
      category,
      is_active,
      in_stock,
      customizations,
      sort_order,
    } = await req.json()

    // Validate inputs only if provided
    if (name !== undefined && (!name || typeof name !== 'string' || name.trim().length === 0)) {
      return NextResponse.json({ error: 'Invalid item name' }, { status: 400 })
    }

    if (name !== undefined && name.length > 200) {
      return NextResponse.json({ error: 'Item name too long' }, { status: 400 })
    }

    if (price !== undefined && (typeof price !== 'number' || price <= 0 || price > 9999.99)) {
      return NextResponse.json({ error: 'Invalid price' }, { status: 400 })
    }

    if (description !== undefined && description !== null) {
      if (typeof description !== 'string') {
        return NextResponse.json({ error: 'Invalid description' }, { status: 400 })
      }
      if (description.length > 2000) {
        return NextResponse.json({ error: 'Description too long' }, { status: 400 })
      }
    }

    if (category !== undefined && category !== null) {
      if (typeof category !== 'string') {
        return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
      }
      if (category.length > 100) {
        return NextResponse.json({ error: 'Category too long' }, { status: 400 })
      }
    }

    if (image_url !== undefined && image_url !== null) {
      if (typeof image_url !== 'string') {
        return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 })
      }
      if (image_url.length > 1000) {
        return NextResponse.json({ error: 'Image URL too long' }, { status: 400 })
      }
    }

    if (is_active !== undefined && typeof is_active !== 'boolean') {
      return NextResponse.json({ error: 'Invalid active flag' }, { status: 400 })
    }

    if (in_stock !== undefined && typeof in_stock !== 'boolean') {
      return NextResponse.json({ error: 'Invalid stock flag' }, { status: 400 })
    }

    if (customizations !== undefined && customizations !== null) {
      if (typeof customizations !== 'object') {
        return NextResponse.json({ error: 'Invalid customizations' }, { status: 400 })
      }
    }

    // Build update data
    const updateData: Record<string, unknown> = {}

    if (name !== undefined) updateData.name = name.trim()
    if (price !== undefined) updateData.price = price
    if (image_url !== undefined) updateData.image_url = image_url || null
    if (description !== undefined) updateData.description = description || null
    if (category !== undefined) updateData.category = category || null
    if (is_active !== undefined) updateData.is_active = is_active
    if (in_stock !== undefined) updateData.in_stock = in_stock
    if (customizations !== undefined) updateData.customizations = customizations ?? null
    if (sort_order !== undefined) updateData.sort_order = sort_order

    const menuItem = await prisma.menuItem.update({
      where: { id: itemId },
      data: updateData,
    })

    return NextResponse.json(menuItem)
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized: Restaurant access only') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error updating menu item:', error)
    return NextResponse.json({ error: 'Failed to update menu item' }, { status: 500 })
  }
}

// DELETE - Delete menu item (only if owned by restaurant)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRestaurantAuth()
    const restaurantId = session.user.restaurantId

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID not found in session' }, { status: 400 })
    }

    const { id } = await params
    const itemId = parseInt(id)

    // Check if item exists and belongs to this restaurant
    const item = await prisma.menuItem.findUnique({
      where: { id: itemId },
    })

    if (!item) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 })
    }

    if (item.restaurant_id !== restaurantId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Delete from database
    await prisma.menuItem.delete({
      where: { id: itemId },
    })

    // Delete image file if exists
    if (item.image_url) {
      const relativeImagePath = item.image_url.replace(/^\/+/, '')
      const imagePath = path.join(process.cwd(), 'public', relativeImagePath)
      try {
        await unlink(imagePath)
      } catch (error) {
        console.error('Failed to delete image file:', error)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized: Restaurant access only') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error deleting menu item:', error)
    return NextResponse.json({ error: 'Failed to delete menu item' }, { status: 500 })
  }
}
