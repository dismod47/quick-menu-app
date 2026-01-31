import { requireRestaurantAuth } from '@/lib/restaurant-auth'
import { prisma } from '@/lib/db'
import SettingsClient from './SettingsClient'

export default async function SettingsPage() {
  const session = await requireRestaurantAuth()
  const restaurantId = session.user.restaurantId

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId! },
    select: {
      name: true,
      phone: true,
      email: true,
      address: true,
      hours: true,
      ordering_paused: true,
      ordering_paused_message: true,
      notification_sound: true,
      notification_browser: true,
      order_lead_time_minutes: true
    }
  })

  if (!restaurant) {
    return <div>Restaurant not found</div>
  }

  return (
    <SettingsClient
      restaurantName={session.user.restaurantName || 'Restaurant'}
      username={session.user.name || 'Staff'}
      initialSettings={{
        name: restaurant.name,
        phone: restaurant.phone || '',
        email: restaurant.email || '',
        address: restaurant.address || '',
        hours: (restaurant.hours as Record<string, string>) || {},
        ordering_paused: restaurant.ordering_paused,
        ordering_paused_message: restaurant.ordering_paused_message || '',
        notification_sound: restaurant.notification_sound,
        notification_browser: restaurant.notification_browser,
        order_lead_time_minutes: restaurant.order_lead_time_minutes
      }}
    />
  )
}
