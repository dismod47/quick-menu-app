'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatPrice } from '@/lib/utils'
import { listItemVariants, springPresets } from '@/lib/animations'
import { CartItem as CartItemType, useCart } from './CartContext'

interface CartItemProps {
  item: CartItemType
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCart()
  const [quantityKey, setQuantityKey] = useState(0)

  // Trigger animation when quantity changes
  useEffect(() => {
    setQuantityKey(prev => prev + 1)
  }, [item.quantity])

  const handleIncrement = () => {
    updateQuantity(item.menuItemId, item.customizations, item.quantity + 1)
  }

  const handleDecrement = () => {
    if (item.quantity <= 1) {
      removeItem(item.menuItemId, item.customizations)
    } else {
      updateQuantity(item.menuItemId, item.customizations, item.quantity - 1)
    }
  }

  const handleRemove = () => {
    removeItem(item.menuItemId, item.customizations)
  }

  return (
    <motion.div
      className="flex gap-4 py-4 border-b border-gray-100 last:border-0"
      variants={listItemVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      layout
    >
      {/* Item Details */}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-gray-900 truncate">{item.menuItemName}</h4>

        {/* Customizations */}
        {item.customizations.length > 0 && (
          <p className="text-sm text-gray-500 mt-1">
            {item.customizations.map(c => c.optionLabel).join(', ')}
          </p>
        )}

        {/* Price per item */}
        <p className="text-sm text-gray-600 mt-1">
          {formatPrice(item.basePrice + item.customizations.reduce((sum, c) => sum + c.priceDelta, 0))} each
        </p>
      </div>

      {/* Right side: Quantity controls and total */}
      <div className="flex flex-col items-end gap-2">
        {/* Line Total */}
        <span className="font-semibold text-orange-600">
          {formatPrice(item.lineTotal)}
        </span>

        {/* Quantity Controls */}
        <div className="flex items-center gap-2">
          <motion.button
            onClick={handleDecrement}
            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-orange-400 hover:text-orange-600"
            aria-label={item.quantity <= 1 ? 'Remove item' : 'Decrease quantity'}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.85 }}
            transition={springPresets.snappy}
          >
            {item.quantity <= 1 ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            )}
          </motion.button>

          {/* Animated quantity number */}
          <AnimatePresence mode="wait">
            <motion.span
              key={quantityKey}
              className="w-6 text-center font-medium"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {item.quantity}
            </motion.span>
          </AnimatePresence>

          <motion.button
            onClick={handleIncrement}
            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-orange-400 hover:text-orange-600"
            aria-label="Increase quantity"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.85 }}
            transition={springPresets.snappy}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </motion.button>
        </div>

        {/* Remove button */}
        <motion.button
          onClick={handleRemove}
          className="text-xs text-red-500 hover:text-red-700"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Remove
        </motion.button>
      </div>
    </motion.div>
  )
}
