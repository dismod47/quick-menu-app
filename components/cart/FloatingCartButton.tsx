'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence, useAnimationControls } from 'framer-motion'
import { useCart } from './CartContext'
import { springPresets, cartButtonVariants, badgeVariants } from '@/lib/animations'

export default function FloatingCartButton() {
  const { openCart, itemCount, lastItemAddedAt } = useCart()
  const controls = useAnimationControls()
  const prevCountRef = useRef(itemCount)

  // Bounce animation when item is added
  useEffect(() => {
    if (lastItemAddedAt > 0) {
      controls.start('bounce')
    }
  }, [lastItemAddedAt, controls])

  // Badge pop animation when count changes
  const countChanged = prevCountRef.current !== itemCount
  useEffect(() => {
    prevCountRef.current = itemCount
  }, [itemCount])

  return (
    <motion.button
      onClick={openCart}
      className="fixed bottom-6 right-6 z-40 w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full shadow-lg flex items-center justify-center"
      variants={cartButtonVariants}
      initial="idle"
      animate={controls}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={springPresets.bouncy}
      aria-label={`View cart with ${itemCount} items`}
    >
      {/* Cart Icon */}
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>

      {/* Badge */}
      <AnimatePresence mode="wait">
        {itemCount > 0 && (
          <motion.span
            key={itemCount}
            className="absolute -top-1 -right-1 w-6 h-6 bg-white text-orange-600 rounded-full text-sm font-bold flex items-center justify-center shadow-md"
            variants={badgeVariants}
            initial="initial"
            animate={countChanged ? 'pop' : 'animate'}
            exit="exit"
            transition={springPresets.snappy}
          >
            {itemCount > 99 ? '99+' : itemCount}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
