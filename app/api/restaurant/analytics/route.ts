import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireRestaurantAuth } from '@/lib/restaurant-auth'

interface OrderItem {
  quantity: number
  unitPrice: number
}

export async function GET() {
  try {
    const session = await requireRestaurantAuth()
    const restaurantId = session.user.restaurantId

    if (!restaurantId) {
      return NextResponse.json({ error: 'Restaurant ID not found' }, { status: 400 })
    }

    const now = new Date()
    const today = new Date(now)
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Same day last week
    const lastWeekSameDay = new Date(today)
    lastWeekSameDay.setDate(lastWeekSameDay.getDate() - 7)
    const lastWeekSameDayEnd = new Date(lastWeekSameDay)
    lastWeekSameDayEnd.setDate(lastWeekSameDayEnd.getDate() + 1)

    // 7 days ago start
    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)

    // Fetch all relevant orders in parallel
    const [todayOrders, lastWeekOrders, weekOrders] = await Promise.all([
      // Today's orders (exclude cancelled)
      prisma.order.findMany({
        where: {
          restaurant_id: restaurantId,
          created_at: { gte: today, lt: tomorrow },
          status: { not: 'cancelled' }
        },
        select: { total: true, created_at: true }
      }),
      // Same day last week orders
      prisma.order.findMany({
        where: {
          restaurant_id: restaurantId,
          created_at: { gte: lastWeekSameDay, lt: lastWeekSameDayEnd },
          status: { not: 'cancelled' }
        },
        select: { total: true }
      }),
      // Last 7 days orders (for trends)
      prisma.order.findMany({
        where: {
          restaurant_id: restaurantId,
          created_at: { gte: sevenDaysAgo, lt: tomorrow },
          status: { not: 'cancelled' }
        },
        select: { total: true, created_at: true }
      })
    ])

    // Today's stats
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0)
    const todayOrderCount = todayOrders.length
    const todayAvgOrderValue = todayOrderCount > 0 ? todayRevenue / todayOrderCount : 0

    // Last week same day stats
    const lastWeekRevenue = lastWeekOrders.reduce((sum, o) => sum + o.total, 0)
    const lastWeekOrderCount = lastWeekOrders.length

    // Calculate percentage changes
    const revenueChange = lastWeekRevenue > 0
      ? ((todayRevenue - lastWeekRevenue) / lastWeekRevenue) * 100
      : todayRevenue > 0 ? 100 : 0
    const orderCountChange = lastWeekOrderCount > 0
      ? ((todayOrderCount - lastWeekOrderCount) / lastWeekOrderCount) * 100
      : todayOrderCount > 0 ? 100 : 0

    // Orders by hour (0-23)
    const ordersByHour: number[] = new Array(24).fill(0)
    todayOrders.forEach(order => {
      const hour = new Date(order.created_at).getHours()
      ordersByHour[hour]++
    })

    // Revenue by day (last 7 days)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const revenueByDay: { day: string; date: string; revenue: number; orders: number }[] = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const dayName = dayNames[date.getDay()]

      const dayOrders = weekOrders.filter(o => {
        const orderDate = new Date(o.created_at).toISOString().split('T')[0]
        return orderDate === dateStr
      })

      revenueByDay.push({
        day: dayName,
        date: dateStr,
        revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
        orders: dayOrders.length
      })
    }

    // Busiest day of the week (aggregate all week data)
    const ordersByDayOfWeek: { [key: string]: number } = {
      Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0
    }
    weekOrders.forEach(order => {
      const dayName = dayNames[new Date(order.created_at).getDay()]
      ordersByDayOfWeek[dayName]++
    })

    const busiestDay = Object.entries(ordersByDayOfWeek)
      .sort((a, b) => b[1] - a[1])[0]

    return NextResponse.json({
      // Revenue & Orders (The Money View)
      today: {
        revenue: Math.round(todayRevenue * 100) / 100,
        orderCount: todayOrderCount,
        avgOrderValue: Math.round(todayAvgOrderValue * 100) / 100
      },
      comparison: {
        revenueChange: Math.round(revenueChange * 10) / 10,
        orderCountChange: Math.round(orderCountChange * 10) / 10,
        vsLabel: 'vs last ' + dayNames[today.getDay()]
      },
      // Trends (The Patterns View)
      trends: {
        ordersByHour,
        revenueByDay,
        busiestDay: {
          day: busiestDay[0],
          orders: busiestDay[1]
        }
      }
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized: Restaurant access only') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
