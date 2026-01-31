import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { isValidSlug } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, slug } = await req.json()

    // Validate name
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Restaurant name is required' }, { status: 400 })
    }

    if (name.length < 2) {
      return NextResponse.json({ error: 'Name too short' }, { status: 400 })
    }

    if (name.length > 100) {
      return NextResponse.json({ error: 'Name too long' }, { status: 400 })
    }

    // Validate slug
    if (!slug || typeof slug !== 'string' || !isValidSlug(slug)) {
      return NextResponse.json({ error: 'Invalid URL slug' }, { status: 400 })
    }

    // Check for duplicate slug
    const existing = await prisma.restaurant.findUnique({
      where: { slug },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Restaurant with this name already exists' },
        { status: 400 }
      )
    }

    // Create restaurant
    const restaurant = await prisma.restaurant.create({
      data: {
        name: name.trim(),
        slug,
        created_at: new Date(),
      },
    })

    return NextResponse.json({
      id: restaurant.id,
      slug: restaurant.slug,
    })
  } catch (error) {
    console.error('Error creating restaurant:', error)
    return NextResponse.json(
      { error: 'Failed to create restaurant' },
      { status: 500 }
    )
  }
}
