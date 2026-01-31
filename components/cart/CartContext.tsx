'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'

// Types
export interface SelectedCustomization {
  groupId: string
  groupName: string
  optionId: string
  optionLabel: string
  priceDelta: number
}

export interface CartItem {
  menuItemId: number
  menuItemName: string
  basePrice: number
  quantity: number
  customizations: SelectedCustomization[]
  lineTotal: number
}

export interface Cart {
  restaurantId: number
  restaurantSlug: string
  restaurantName: string
  items: CartItem[]
  subtotal: number
  specialInstructions: string
  restaurantHours?: Record<string, string> | null
  orderLeadTimeMinutes?: number
}

export interface RestaurantInfo {
  id: number
  slug: string
  name: string
  hours?: Record<string, string> | null
  orderLeadTimeMinutes?: number
}

interface CartContextValue {
  cart: Cart | null
  addItem: (item: Omit<CartItem, 'lineTotal'>, restaurant: RestaurantInfo) => void
  updateQuantity: (menuItemId: number, customizations: SelectedCustomization[], quantity: number) => void
  removeItem: (menuItemId: number, customizations: SelectedCustomization[]) => void
  clearCart: () => void
  setSpecialInstructions: (instructions: string) => void
  itemCount: number
  isCartOpen: boolean
  openCart: () => void
  closeCart: () => void
  // Animation trigger - timestamp updates when item is added
  lastItemAddedAt: number
  // Toast notification
  toastMessage: string | null
  showToast: (message: string) => void
  hideToast: () => void
}

const STORAGE_KEY = 'restaurant-order-cart'

const CartContext = createContext<CartContextValue | null>(null)

// Helper to check if two customization arrays are identical
function customizationsMatch(a: SelectedCustomization[], b: SelectedCustomization[]): boolean {
  if (a.length !== b.length) return false

  const sortedA = [...a].sort((x, y) => `${x.groupId}-${x.optionId}`.localeCompare(`${y.groupId}-${y.optionId}`))
  const sortedB = [...b].sort((x, y) => `${x.groupId}-${x.optionId}`.localeCompare(`${y.groupId}-${y.optionId}`))

  return sortedA.every((item, index) =>
    item.groupId === sortedB[index].groupId &&
    item.optionId === sortedB[index].optionId
  )
}

// Calculate line total
function calculateLineTotal(basePrice: number, customizations: SelectedCustomization[], quantity: number): number {
  const customizationTotal = customizations.reduce((sum, c) => sum + c.priceDelta, 0)
  return (basePrice + customizationTotal) * quantity
}

// Calculate cart subtotal
function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.lineTotal, 0)
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [lastItemAddedAt, setLastItemAddedAt] = useState(0)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as Cart
        setCart(parsed)
      }
    } catch (e) {
      console.error('Failed to load cart from localStorage:', e)
    }
    setIsInitialized(true)
  }, [])

  // Save cart to localStorage on every change
  useEffect(() => {
    if (!isInitialized) return

    try {
      if (cart) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch (e) {
      console.error('Failed to save cart to localStorage:', e)
    }
  }, [cart, isInitialized])

  const addItem = useCallback((item: Omit<CartItem, 'lineTotal'>, restaurant: RestaurantInfo) => {
    setCart(prevCart => {
      // If cart exists for different restaurant, clear it
      if (prevCart && prevCart.restaurantId !== restaurant.id) {
        // Clear cart for different restaurant
        const lineTotal = calculateLineTotal(item.basePrice, item.customizations, item.quantity)
        return {
          restaurantId: restaurant.id,
          restaurantSlug: restaurant.slug,
          restaurantName: restaurant.name,
          items: [{ ...item, lineTotal }],
          subtotal: lineTotal,
          specialInstructions: '',
          restaurantHours: restaurant.hours,
          orderLeadTimeMinutes: restaurant.orderLeadTimeMinutes
        }
      }

      // If no cart exists, create new one
      if (!prevCart) {
        const lineTotal = calculateLineTotal(item.basePrice, item.customizations, item.quantity)
        return {
          restaurantId: restaurant.id,
          restaurantSlug: restaurant.slug,
          restaurantName: restaurant.name,
          items: [{ ...item, lineTotal }],
          subtotal: lineTotal,
          specialInstructions: '',
          restaurantHours: restaurant.hours,
          orderLeadTimeMinutes: restaurant.orderLeadTimeMinutes
        }
      }

      // Check if same item with same customizations exists
      const existingIndex = prevCart.items.findIndex(
        existing =>
          existing.menuItemId === item.menuItemId &&
          customizationsMatch(existing.customizations, item.customizations)
      )

      let newItems: CartItem[]

      if (existingIndex >= 0) {
        // Increment quantity of existing item
        newItems = prevCart.items.map((existing, index) => {
          if (index === existingIndex) {
            const newQuantity = existing.quantity + item.quantity
            return {
              ...existing,
              quantity: newQuantity,
              lineTotal: calculateLineTotal(existing.basePrice, existing.customizations, newQuantity)
            }
          }
          return existing
        })
      } else {
        // Add new line item
        const lineTotal = calculateLineTotal(item.basePrice, item.customizations, item.quantity)
        newItems = [...prevCart.items, { ...item, lineTotal }]
      }

      return {
        ...prevCart,
        items: newItems,
        subtotal: calculateSubtotal(newItems)
      }
    })
    // Trigger animation
    setLastItemAddedAt(Date.now())
  }, [])

  const updateQuantity = useCallback((menuItemId: number, customizations: SelectedCustomization[], quantity: number) => {
    setCart(prevCart => {
      if (!prevCart) return null

      if (quantity <= 0) {
        // Remove the item
        const newItems = prevCart.items.filter(
          item => !(item.menuItemId === menuItemId && customizationsMatch(item.customizations, customizations))
        )

        if (newItems.length === 0) {
          return null // Clear cart if no items left
        }

        return {
          ...prevCart,
          items: newItems,
          subtotal: calculateSubtotal(newItems)
        }
      }

      // Update quantity
      const newItems = prevCart.items.map(item => {
        if (item.menuItemId === menuItemId && customizationsMatch(item.customizations, customizations)) {
          return {
            ...item,
            quantity,
            lineTotal: calculateLineTotal(item.basePrice, item.customizations, quantity)
          }
        }
        return item
      })

      return {
        ...prevCart,
        items: newItems,
        subtotal: calculateSubtotal(newItems)
      }
    })
  }, [])

  const removeItem = useCallback((menuItemId: number, customizations: SelectedCustomization[]) => {
    updateQuantity(menuItemId, customizations, 0)
  }, [updateQuantity])

  const clearCart = useCallback(() => {
    setCart(null)
  }, [])

  const setSpecialInstructions = useCallback((instructions: string) => {
    setCart(prevCart => {
      if (!prevCart) return null
      return {
        ...prevCart,
        specialInstructions: instructions
      }
    })
  }, [])

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  const openCart = useCallback(() => setIsCartOpen(true), [])
  const closeCart = useCallback(() => setIsCartOpen(false), [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    setTimeout(() => setToastMessage(null), 3000)
  }, [])
  const hideToast = useCallback(() => setToastMessage(null), [])

  return (
    <CartContext.Provider value={{
      cart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      setSpecialInstructions,
      itemCount,
      isCartOpen,
      openCart,
      closeCart,
      lastItemAddedAt,
      toastMessage,
      showToast,
      hideToast
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
