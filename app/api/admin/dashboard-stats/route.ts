import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

export async function GET() {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get today's date range (midnight to midnight)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Get total orders today and revenue
    const ordersToday = await prisma.order.findMany({
      where: {
        created_at: {
          gte: today,
          lt: tomorrow,
        },
      },
      select: {
        restaurant_id: true,
        total: true,
      },
    })

    const totalOrdersToday = ordersToday.length
    const totalRevenueToday = ordersToday.reduce((sum, order) => sum + order.total, 0)

    // Calculate orders per restaurant
    const ordersByRestaurant = ordersToday.reduce((acc, order) => {
      acc[order.restaurant_id] = (acc[order.restaurant_id] || 0) + 1
      return acc
    }, {} as Record<number, number>)

    return NextResponse.json({
      totalOrdersToday,
      totalRevenueToday,
      ordersByRestaurant,
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
}
