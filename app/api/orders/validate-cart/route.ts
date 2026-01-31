import { NextRequest, NextResponse } from 'next/server'
import { validateCartItems, type CartItemForValidation } from '@/lib/cart'

interface RequestBody {
  restaurantId: number
  items: CartItemForValidation[]
}

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json()
    const { restaurantId, items } = body

    if (!restaurantId || !items) {
      return NextResponse.json(
        { valid: false, errors: ['Invalid request'], unavailableItems: [] },
        { status: 400 }
      )
    }

    const result = await validateCartItems(items, restaurantId)
    return NextResponse.json(result)

  } catch (error) {
    console.error('Cart validation error:', error)
    return NextResponse.json(
      { valid: false, errors: ['Validation failed'], unavailableItems: [] },
      { status: 500 }
    )
  }
}
