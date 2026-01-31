import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export async function requireRestaurantAuth() {
  const session = await auth()

  if (!session) {
    redirect('/restaurant/login')
  }

  if (session.user.role !== 'restaurant') {
    throw new Error('Unauthorized: Restaurant access only')
  }

  return session
}

export async function getRestaurantId() {
  const session = await requireRestaurantAuth()
  return session.user.restaurantId
}

export function scopeToRestaurant<T extends { restaurant_id: number }>(
  restaurantId: number,
  query: any
): any {
  return {
    ...query,
    where: {
      ...query.where,
      restaurant_id: restaurantId
    }
  }
}
