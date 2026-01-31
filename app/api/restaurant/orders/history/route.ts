import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireRestaurantAuth } from '@/lib/restaurant-auth'

// GET - Fetch order history with filters
export async function GET(req: NextRequest) {
  try {
    const session = await requireRestaurantAuth()
    const restaurantId = session.user.restaurantId

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID not found in session' }, { status: 400 })
    }

    const { searchParams } = new URL(req.url)

    // Filter params
    const fromDate = searchParams.get('from')
    const toDate = searchParams.get('to')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')

    // Build where clause
    const where: any = {
      restaurant_id: restaurantId
    }

    // Date range filter
    if (fromDate || toDate) {
      where.created_at = {}
      if (fromDate) {
        where.created_at.gte = new Date(fromDate)
      }
      if (toDate) {
        // Add 1 day to include the end date
        const endDate = new Date(toDate)
        endDate.setDate(endDate.getDate() + 1)
        where.created_at.lt = endDate
      }
    }

    // Status filter
    if (status && status !== 'all') {
      where.status = status
    }

    // Search filter (order number, customer name, phone)
    // SQLite doesn't support mode: 'insensitive', using contains which is case-insensitive in SQLite
    if (search) {
      where.OR = [
        { order_number: { contains: search } },
        { customer_name: { contains: search } },
        { customer_phone: { contains: search } },
        { customer_email: { contains: search } }
      ]
    }

    // Get total count for pagination
    const total = await prisma.order.count({ where })

    // Fetch orders
    const orders = await prisma.order.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        order_number: true,
        customer_name: true,
        customer_phone: true,
        customer_email: true,
        items: true,
        subtotal: true,
        tax: true,
        total: true,
        special_instructions: true,
        pickup_time: true,
        status: true,
        created_at: true,
        updated_at: true
      }
    })

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized: Restaurant access only') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error fetching order history:', error)
    return NextResponse.json({ error: 'Failed to fetch order history' }, { status: 500 })
  }
}
