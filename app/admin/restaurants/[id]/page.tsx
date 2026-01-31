import { requireAdmin, auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { notFound } from 'next/navigation'
import RestaurantDetailClient from './RestaurantDetailClient'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function RestaurantDetailPage({ params }: PageProps) {
  await requireAdmin()
  const session = await auth()
  const { id } = await params

  const restaurantId = parseInt(id, 10)
  if (isNaN(restaurantId)) {
    notFound()
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    include: {
      _count: {
        select: {
          orders: true,
          menu_items: true
        }
      }
    }
  })

  if (!restaurant) {
    notFound()
  }

  // Get today's orders count
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const ordersToday = await prisma.order.count({
    where: {
      restaurant_id: restaurantId,
      created_at: {
        gte: today,
        lt: tomorrow
      }
    }
  })

  // Check if credentials exist
  const credentialsUser = await prisma.user.findFirst({
    where: {
      restaurant_id: restaurantId,
      role: 'restaurant'
    }
  })

  return (
    <RestaurantDetailClient
      restaurant={{
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        status: restaurant.status,
        commission_rate: restaurant.commission_rate,
        address: restaurant.address,
        phone: restaurant.phone,
        email: restaurant.email,
        description: restaurant.description,
        created_at: restaurant.created_at.toISOString(),
        totalOrders: restaurant._count.orders,
        totalMenuItems: restaurant._count.menu_items,
        ordersToday,
        hasCredentials: !!credentialsUser
      }}
      username={session?.user?.name || 'Admin'}
    />
  )
}
