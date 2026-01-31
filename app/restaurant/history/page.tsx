import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import OrderHistoryClient from './OrderHistoryClient'

export default async function RestaurantHistoryPage() {
  const session = await requireRestaurantAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <OrderHistoryClient restaurantName={session.user.restaurantName || 'Restaurant'} />
    </div>
  )
}
