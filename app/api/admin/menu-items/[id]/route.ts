import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { unlink } from 'fs/promises'
import path from 'path'

// PUT - Update menu item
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
    const itemId = parseInt(id)
    const {
      name,
      price,
      image_url,
      description,
      category,
      is_active,
      in_stock,
      customizations,
    } = await req.json()

    // Validate inputs only if provided (allow partial updates)
    const hasNameUpdate = name !== undefined
    const hasPriceUpdate = price !== undefined

    if (hasNameUpdate && (!name || typeof name !== 'string' || name.trim().length === 0)) {
      return NextResponse.json({ error: 'Invalid item name' }, { status: 400 })
    }

    if (hasNameUpdate && name.length > 200) {
      return NextResponse.json({ error: 'Item name too long' }, { status: 400 })
    }

    if (hasPriceUpdate && (typeof price !== 'number' || price <= 0 || price > 9999.99)) {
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

    // Check if item exists
    const existingItem = await prisma.menuItem.findUnique({
      where: { id: itemId },
    })

    if (!existingItem) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 })
    }

    // Build update data (only include provided fields for partial updates)
    const updateData: any = {}

    if (name !== undefined) {
      updateData.name = name.trim()
    }

    if (price !== undefined) {
      updateData.price = price
    }

    if (image_url !== undefined) {
      updateData.image_url = image_url || null
    }

    if (description !== undefined) {
      updateData.description = description || null
    }

    if (category !== undefined) {
      updateData.category = category || null
    }

    if (is_active !== undefined) {
      updateData.is_active = is_active
    }

    if (in_stock !== undefined) {
      updateData.in_stock = in_stock
    }

    if (customizations !== undefined) {
      updateData.customizations = customizations ?? null
    }

    // Update menu item
    const menuItem = await prisma.menuItem.update({
      where: { id: itemId },
      data: updateData,
    })

    return NextResponse.json(menuItem)
  } catch (error) {
    console.error('Error updating menu item:', error)
    return NextResponse.json(
      { error: 'Failed to update menu item' },
      { status: 500 }
    )
  }
}

// DELETE - Delete menu item and its image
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
    const itemId = parseInt(id)

    // Fetch item to get image path
    const item = await prisma.menuItem.findUnique({
      where: { id: itemId },
    })

    if (!item) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 })
    }

    // Delete from database
    await prisma.menuItem.delete({
      where: { id: itemId },
    })

    // Delete image file
    if (item.image_url) {
      const relativeImagePath = item.image_url.replace(/^\/+/, '')
      const imagePath = path.join(process.cwd(), 'public', relativeImagePath)
      try {
        await unlink(imagePath)
      } catch (error) {
        console.error('Failed to delete image file:', error)
        // Don't throw - database deletion succeeded
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting menu item:', error)
    return NextResponse.json(
      { error: 'Failed to delete menu item' },
      { status: 500 }
    )
  }
}
