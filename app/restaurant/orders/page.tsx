import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import { prisma } from '@/lib/db'
import OrdersClient from './OrdersClient'

export default async function RestaurantOrders() {
  const session = await requireRestaurantAuth()
  const restaurantId = session.user.restaurantId

  // Fetch restaurant hours
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId! },
    select: { hours: true }
  })

  // Get today's hours
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const today = days[new Date().getDay()]
  const hours = restaurant?.hours as Record<string, string> | null
  const todayHours = hours?.[today] || null

  return (
    <div className="min-h-screen bg-gray-50">
      <OrdersClient
        restaurantName={session.user.restaurantName || 'Restaurant'}
        todayHours={todayHours}
      />
    </div>
  )
}
