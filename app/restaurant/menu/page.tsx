import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import RestaurantMenuEditor from './RestaurantMenuEditor'

export default async function RestaurantMenuPage() {
  const session = await requireRestaurantAuth()

  return (
    <RestaurantMenuEditor
      restaurantId={session.user.restaurantId!}
      restaurantName={session.user.restaurantName || 'Restaurant'}
    />
  )
}
