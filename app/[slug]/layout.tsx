'use client'

import { ReactNode } from 'react'
import { CartProvider, CartDrawer, Toast } from '@/components/cart'

export default function RestaurantLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      {children}
      <CartDrawer />
      <Toast />
    </CartProvider>
  )
}
