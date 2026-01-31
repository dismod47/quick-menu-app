import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import { prisma } from '@/lib/db'
import { RestaurantDashboardClient } from '@/components/dashboard'

export default async function RestaurantHome() {
  const session = await requireRestaurantAuth()
  const restaurantName = session.user.restaurantName || 'Restaurant'
  const restaurantId = session.user.restaurantId

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId! },
    select: { hours: true, ordering_paused: true }
  })

  return (
    <RestaurantDashboardClient
      restaurantName={restaurantName}
      username={session.user.name || 'Staff'}
      hours={restaurant?.hours as Record<string, string> | null}
      orderingPaused={restaurant?.ordering_paused || false}
    />
  )
}
