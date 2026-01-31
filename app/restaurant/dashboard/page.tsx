import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import DashboardClient from '@/components/restaurant/DashboardClient'

export default async function RestaurantDashboard() {
  const session = await requireRestaurantAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardClient restaurantName={session.user.restaurantName || 'Restaurant'} />
    </div>
  )
}
