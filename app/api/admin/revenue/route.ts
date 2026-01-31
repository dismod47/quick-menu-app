import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: Request) {
  const session = await auth()
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const fromParam = searchParams.get('from')
  const toParam = searchParams.get('to')
  const restaurantIdParam = searchParams.get('restaurantId')

  // Default to today if no dates provided
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const from = fromParam ? new Date(fromParam) : today
  from.setHours(0, 0, 0, 0)

  const to = toParam ? new Date(toParam) : new Date(today)
  to.setHours(23, 59, 59, 999)

  // Build where clause
  const where: {
    created_at: { gte: Date; lte: Date }
    status: { not: string }
    restaurant_id?: number
  } = {
    created_at: {
      gte: from,
      lte: to
    },
    status: { not: 'cancelled' }  // Exclude cancelled orders
  }

  if (restaurantIdParam) {
    where.restaurant_id = parseInt(restaurantIdParam, 10)
  }

  try {
    // Get all orders in date range
    const orders = await prisma.order.findMany({
      where,
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            commission_rate: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    })

    // Get all restaurants for the filter dropdown
    const restaurants = await prisma.restaurant.findMany({
      select: {
        id: true,
        name: true
      },
      orderBy: { name: 'asc' }
    })

    // Calculate totals
    let totalRevenue = 0
    let totalCommission = 0
    let orderCount = 0

    const byRestaurant: Record<number, {
      name: string
      orderCount: number
      revenue: number
      commission: number
    }> = {}

    for (const order of orders) {
      const revenue = order.total
      // Use stored commission if available, otherwise calculate from restaurant rate
      const commission = order.commission_amount > 0
        ? order.commission_amount
        : revenue * (order.restaurant.commission_rate / 100)

      totalRevenue += revenue
      totalCommission += commission
      orderCount++

      if (!byRestaurant[order.restaurant_id]) {
        byRestaurant[order.restaurant_id] = {
          name: order.restaurant.name,
          orderCount: 0,
          revenue: 0,
          commission: 0
        }
      }

      byRestaurant[order.restaurant_id].orderCount++
      byRestaurant[order.restaurant_id].revenue += revenue
      byRestaurant[order.restaurant_id].commission += commission
    }

    // Convert to array and sort by revenue
    const restaurantBreakdown = Object.entries(byRestaurant)
      .map(([id, data]) => ({
        id: parseInt(id, 10),
        ...data
      }))
      .sort((a, b) => b.revenue - a.revenue)

    return NextResponse.json({
      summary: {
        totalOrders: orderCount,
        totalRevenue,
        totalCommission,
        dateRange: {
          from: from.toISOString(),
          to: to.toISOString()
        }
      },
      byRestaurant: restaurantBreakdown,
      restaurants
    })
  } catch (error) {
    console.error('Failed to fetch revenue data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch revenue data' },
      { status: 500 }
    )
  }
}
