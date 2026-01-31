import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

// GET - Fetch all menu items for a restaurant
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const restaurantId = searchParams.get('restaurantId')

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID is required' }, { status: 400 })
    }

    const menuItems = await prisma.menuItem.findMany({
      where: { restaurant_id: parseInt(restaurantId) },
      // Keep ordering stable across schema changes; some environments may not yet support ordering by `category`.
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    })

    return NextResponse.json(menuItems)
  } catch (error) {
    console.error('Error fetching menu items:', error)
    return NextResponse.json(
      { error: 'Failed to fetch menu items' },
      { status: 500 }
    )
  }
}

// POST - Create new menu item
export async function POST(req: NextRequest) {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      restaurant_id,
      name,
      price,
      image_url,
      description,
      category,
      is_active,
      customizations,
    } = await req.json()

    // Validate inputs
    if (!restaurant_id || !name || price === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Invalid item name' }, { status: 400 })
    }

    if (name.length > 200) {
      return NextResponse.json({ error: 'Item name too long' }, { status: 400 })
    }

    if (typeof price !== 'number' || price <= 0 || price > 9999.99) {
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

    if (customizations !== undefined && customizations !== null) {
      if (typeof customizations !== 'object') {
        return NextResponse.json({ error: 'Invalid customizations' }, { status: 400 })
      }
    }

    // Verify restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurant_id },
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    // Create menu item
    const menuItem = await prisma.menuItem.create({
      data: {
        restaurant_id,
        name: name.trim(),
        price,
        image_url: image_url || null,
        description: description || null,
        category: category || null,
        is_active: is_active ?? true,
        customizations: customizations ?? null,
      },
    })

    return NextResponse.json(menuItem)
  } catch (error) {
    console.error('Error creating menu item:', error)
    return NextResponse.json(
      { error: 'Failed to create menu item' },
      { status: 500 }
    )
  }
}
