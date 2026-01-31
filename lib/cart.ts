/**
 * Cart Validation Utilities
 * Server-side validation for cart items before checkout
 */

import { prisma } from './db'

export interface CartItemCustomization {
  groupId: string
  groupName: string
  optionId: string
  optionLabel: string
  priceDelta: number
}

export interface CartItemForValidation {
  menuItemId: number
  menuItemName: string
  quantity: number
  customizations?: CartItemCustomization[]
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
  unavailableItems: number[] // menuItemIds that are out of stock or inactive
}

/**
 * Validate cart items are still available
 * Called before checkout and at checkout page load
 *
 * @param cartItems Array of cart items to validate
 * @param restaurantId Restaurant ID to validate against
 * @returns ValidationResult with validity status and any errors
 */
export async function validateCartItems(
  cartItems: CartItemForValidation[],
  restaurantId: number
): Promise<ValidationResult> {
  const errors: string[] = []
  const unavailableItems: number[] = []

  if (cartItems.length === 0) {
    return {
      valid: false,
      errors: ['Your cart is empty'],
      unavailableItems: []
    }
  }

  // Check if restaurant has paused ordering
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { ordering_paused: true, ordering_paused_message: true }
  })

  if (restaurant?.ordering_paused) {
    const message = restaurant.ordering_paused_message || 'This restaurant is not accepting orders right now.'
    return {
      valid: false,
      errors: [message],
      unavailableItems: []
    }
  }

  // Get menu item IDs from cart
  const menuItemIds = cartItems.map(item => item.menuItemId)

  // Fetch current menu items from database
  const menuItems = await prisma.menuItem.findMany({
    where: {
      id: { in: menuItemIds },
      restaurant_id: restaurantId
    },
    select: {
      id: true,
      name: true,
      is_active: true,
      in_stock: true
    }
  })

  // Create lookup map
  const menuItemMap = new Map(menuItems.map(item => [item.id, item]))

  // Helper to format customization summary
  const formatCustomizations = (customizations?: CartItemCustomization[]): string => {
    if (!customizations || customizations.length === 0) return ''
    const labels = customizations.map(c => c.optionLabel)
    return ` (${labels.join(', ')})`
  }

  // Validate each cart item
  for (const cartItem of cartItems) {
    const menuItem = menuItemMap.get(cartItem.menuItemId)
    const customizationSuffix = formatCustomizations(cartItem.customizations)

    if (!menuItem) {
      // Item doesn't exist or belongs to different restaurant
      errors.push(`"${cartItem.menuItemName}${customizationSuffix}" is no longer available`)
      unavailableItems.push(cartItem.menuItemId)
      continue
    }

    if (!menuItem.is_active) {
      // Item has been hidden from menu
      errors.push(`"${menuItem.name}${customizationSuffix}" is no longer on the menu`)
      unavailableItems.push(cartItem.menuItemId)
      continue
    }

    if (!menuItem.in_stock) {
      // Item is out of stock
      errors.push(`"${menuItem.name}${customizationSuffix}" is currently out of stock`)
      unavailableItems.push(cartItem.menuItemId)
      continue
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    unavailableItems
  }
}

/**
 * Server action to validate cart from client
 * Returns a sanitized result safe for client consumption
 */
export async function validateCart(
  cartItems: CartItemForValidation[],
  restaurantId: number
): Promise<ValidationResult> {
  try {
    return await validateCartItems(cartItems, restaurantId)
  } catch (error) {
    console.error('Cart validation error:', error)
    return {
      valid: false,
      errors: ['Unable to validate cart. Please try again.'],
      unavailableItems: []
    }
  }
}
