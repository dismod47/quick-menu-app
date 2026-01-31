import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: Request) {
  const session = await auth()
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')?.trim() || ''
  const restaurantId = searchParams.get('restaurantId')
  const status = searchParams.get('status')
  const page = parseInt(searchParams.get('page') || '1', 10)
  const limit = parseInt(searchParams.get('limit') || '50', 10)

  try {
    // Build where clause
    const where: {
      restaurant_id?: number
      status?: string
      OR?: Array<{
        order_number?: { contains: string }
        customer_name?: { contains: string }
        customer_phone?: { contains: string }
        customer_email?: { contains: string }
      }>
    } = {}

    if (restaurantId) {
      where.restaurant_id = parseInt(restaurantId, 10)
    }

    if (status) {
      where.status = status
    }

    if (search) {
      where.OR = [
        { order_number: { contains: search } },
        { customer_name: { contains: search } },
        { customer_phone: { contains: search } },
        { customer_email: { contains: search } }
      ]
    }

    // Get total count
    const total = await prisma.order.count({ where })

    // Get orders with pagination
    const orders = await prisma.order.findMany({
      where,
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      },
      orderBy: { created_at: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    // Get all restaurants for filter dropdown
    const restaurants = await prisma.restaurant.findMany({
      select: {
        id: true,
        name: true
      },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json({
      orders: orders.map(order => ({
        id: order.id,
        order_number: order.order_number,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        customer_email: order.customer_email,
        total: order.total,
        status: order.status,
        pickup_time: order.pickup_time,
        created_at: order.created_at,
        restaurant: order.restaurant
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      restaurants
    })
  } catch (error) {
    console.error('Failed to fetch orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}
