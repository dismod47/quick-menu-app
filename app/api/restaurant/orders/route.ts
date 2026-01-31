import { NextRequest, NextResponse } from 'next/server';
import { requireRestaurantAuth } from '@/lib/restaurant-auth';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    // Verify authentication and get restaurant ID
    const session = await requireRestaurantAuth();
    const restaurantId = session.user.restaurantId;

    if (!restaurantId) {
      return NextResponse.json(
        { error: 'Restaurant ID not found' },
        { status: 400 }
      );
    }

    // Fetch orders for this restaurant
    const orders = await prisma.order.findMany({
      where: {
        restaurant_id: restaurantId,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
