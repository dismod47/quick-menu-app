import { requireAdmin, auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { AdminDashboardClient } from '@/components/dashboard'

export default async function AdminDashboard() {
  await requireAdmin()
  const session = await auth()

  // Get today's date range
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  // Fetch restaurants and today's orders in parallel
  const [restaurants, ordersToday] = await Promise.all([
    prisma.restaurant.findMany({
      orderBy: { created_at: 'desc' }
    }),
    prisma.order.findMany({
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
    }),
  ])

  // Calculate orders per restaurant
  const ordersByRestaurant = ordersToday.reduce((acc, order) => {
    acc[order.restaurant_id] = (acc[order.restaurant_id] || 0) + 1
    return acc
  }, {} as Record<number, number>)

  // Calculate totals
  const totalOrdersToday = ordersToday.length
  const totalRevenueToday = ordersToday.reduce((sum, order) => sum + order.total, 0)

  // Add credential status and orders today to each restaurant
  const restaurantsWithData = await Promise.all(
    restaurants.map(async (restaurant) => {
      const user = await prisma.user.findFirst({
        where: {
          restaurant_id: restaurant.id,
          role: 'restaurant'
        }
      })
      return {
        ...restaurant,
        status: restaurant.status,
        hasCredentials: !!user,
        ordersToday: ordersByRestaurant[restaurant.id] || 0
      }
    })
  )

  return (
    <AdminDashboardClient
      restaurants={restaurantsWithData}
      totalCount={restaurantsWithData.length}
      totalOrdersToday={totalOrdersToday}
      totalRevenueToday={totalRevenueToday}
      username={session?.user?.name || 'Admin'}
    />
  )
}
