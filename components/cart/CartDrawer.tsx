'use client'

import { useEffect, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { formatPrice } from '@/lib/utils'
import { getOpenStatus } from '@/lib/hours'
import { drawerVariants, backdropVariants, springPresets } from '@/lib/animations'
import { useCart } from './CartContext'
import CartItem from './CartItem'

export default function CartDrawer() {
  const { cart, isCartOpen, closeCart, clearCart } = useCart()

  // Check if restaurant is currently open
  const openStatus = useMemo(() => {
    if (!cart?.restaurantHours) return { isOpen: true, contextText: '' }
    return getOpenStatus(cart.restaurantHours)
  }, [cart?.restaurantHours])

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        closeCart()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isCartOpen, closeCart])

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isCartOpen])

  const isEmpty = !cart || cart.items.length === 0

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={closeCart}
          />

          {/* Drawer */}
          <motion.div
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col"
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Your Order</h2>
            {cart && (
              <p className="text-sm text-gray-600">{cart.restaurantName}</p>
            )}
          </div>
          <motion.button
            onClick={closeCart}
            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Close cart"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={springPresets.snappy}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </motion.button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <svg className="w-20 h-20 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Your cart is empty</h3>
              <p className="text-gray-500 mb-6">Add some delicious items to get started!</p>
              <motion.button
                onClick={closeCart}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-full shadow-md hover:shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={springPresets.bouncy}
              >
                Browse Menu
              </motion.button>
            </div>
          ) : (
            <div>
              <AnimatePresence mode="popLayout">
                {cart.items.map((item, index) => (
                  <CartItem
                    key={`${item.menuItemId}-${JSON.stringify(item.customizations.map(c => c.optionId).sort())}`}
                    item={item}
                  />
                ))}
              </AnimatePresence>

              {/* Clear Cart Button */}
              <div className="mt-4 pt-4 border-t">
                <motion.button
                  onClick={clearCart}
                  className="text-sm text-red-500 hover:text-red-700"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Clear cart
                </motion.button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!isEmpty && cart && (
          <div className="flex-shrink-0 border-t bg-gray-50 p-4">
            {/* Subtotal */}
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold text-gray-900">Subtotal</span>
              <span className="text-xl font-bold text-orange-600">
                {formatPrice(cart.subtotal)}
              </span>
            </div>

            {/* Closed Notice */}
            {!openStatus.isOpen && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-center">
                <p className="text-sm font-semibold text-amber-800">Restaurant Currently Closed</p>
                <p className="text-xs text-amber-600 mt-1">{openStatus.contextText}</p>
              </div>
            )}

            {/* Checkout Button */}
            {openStatus.isOpen ? (
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={springPresets.snappy}
              >
                <Link
                  href={`/${cart.restaurantSlug}/checkout`}
                  onClick={closeCart}
                  className="block w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold text-lg text-center rounded-xl shadow-lg hover:shadow-xl"
                >
                  Checkout
                </Link>
              </motion.div>
            ) : (
              <button
                disabled
                className="block w-full py-4 bg-gray-300 text-gray-500 font-semibold text-lg text-center rounded-xl cursor-not-allowed"
              >
                Checkout Unavailable
              </button>
            )}

            <p className="text-center text-xs text-gray-500 mt-3">
              {openStatus.isOpen ? 'Taxes and fees calculated at checkout' : 'Checkout available when restaurant opens'}
            </p>
          </div>
        )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
