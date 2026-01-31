'use client'

import { ShoppingCart } from 'lucide-react'

export default function RestaurantEmptyState() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-12 mt-8">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingCart className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet today</h3>
        <p className="text-gray-600">
          Your orders will appear here in real-time as customers place them. Make sure your menu is up to date and ready to receive orders!
        </p>
      </div>
    </div>
  )
}
