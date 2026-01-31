'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatPrice } from '@/lib/utils'
import { modalVariants, backdropVariants, springPresets } from '@/lib/animations'
import { useCart, SelectedCustomization, RestaurantInfo } from './CartContext'

interface CustomizationOption {
  id: string
  label: string
  price_delta: number
}

interface CustomizationGroup {
  id: string
  name: string
  selection_type: 'single' | 'multiple'
  required: boolean
  options: CustomizationOption[]
}

export interface CartMenuItem {
  id: number
  name: string
  price: number
  image_url: string | null
  description: string | null
  customizations?: CustomizationGroup[] | null
}

interface AddToCartModalProps {
  isOpen: boolean
  onClose: () => void
  item: CartMenuItem | null
  restaurant: RestaurantInfo
}

export default function AddToCartModal({ isOpen, onClose, item, restaurant }: AddToCartModalProps) {
  const { addItem, showToast } = useCart()

  // Selection state: groupId -> optionId(s)
  const [selections, setSelections] = useState<Record<string, string[]>>({})
  const [quantity, setQuantity] = useState(1)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [showAdded, setShowAdded] = useState(false)

  // Reset state when item changes or modal opens
  useEffect(() => {
    if (isOpen && item) {
      setSelections({})
      setQuantity(1)
      setValidationErrors([])
      setShowAdded(false)
    }
  }, [isOpen, item?.id])

  const customizations = item?.customizations || []

  // Handle single selection (radio)
  const handleSingleSelect = useCallback((groupId: string, optionId: string) => {
    setSelections(prev => ({
      ...prev,
      [groupId]: [optionId]
    }))
    setValidationErrors([])
  }, [])

  // Handle multiple selection (checkbox)
  const handleMultipleSelect = useCallback((groupId: string, optionId: string, checked: boolean) => {
    setSelections(prev => {
      const current = prev[groupId] || []
      if (checked) {
        return { ...prev, [groupId]: [...current, optionId] }
      } else {
        return { ...prev, [groupId]: current.filter(id => id !== optionId) }
      }
    })
    setValidationErrors([])
  }, [])

  // Calculate total price with customizations
  const calculateTotalPrice = useCallback(() => {
    if (!item) return 0

    let total = item.price

    customizations.forEach(group => {
      const selectedOptions = selections[group.id] || []
      selectedOptions.forEach(optionId => {
        const option = group.options.find(o => o.id === optionId)
        if (option) {
          total += option.price_delta
        }
      })
    })

    return total * quantity
  }, [item, customizations, selections, quantity])

  // Validate required selections
  const validate = useCallback((): boolean => {
    const errors: string[] = []

    customizations.forEach(group => {
      if (group.required) {
        const selected = selections[group.id] || []
        if (selected.length === 0) {
          errors.push(`Please select ${group.name}`)
        }
      }
    })

    setValidationErrors(errors)
    return errors.length === 0
  }, [customizations, selections])

  // Handle add to cart
  const handleAddToCart = useCallback(() => {
    if (!item) return

    if (!validate()) return

    // Build selected customizations array
    const selectedCustomizations: SelectedCustomization[] = []

    customizations.forEach(group => {
      const selectedOptionIds = selections[group.id] || []
      selectedOptionIds.forEach(optionId => {
        const option = group.options.find(o => o.id === optionId)
        if (option) {
          selectedCustomizations.push({
            groupId: group.id,
            groupName: group.name,
            optionId: option.id,
            optionLabel: option.label,
            priceDelta: option.price_delta
          })
        }
      })
    })

    addItem({
      menuItemId: item.id,
      menuItemName: item.name,
      basePrice: item.price,
      quantity,
      customizations: selectedCustomizations
    }, restaurant)

    // Show feedback
    setShowAdded(true)
    setTimeout(() => {
      onClose()
      showToast('Added to cart')
    }, 500)
  }, [item, validate, customizations, selections, quantity, addItem, restaurant, onClose, showToast])

  const totalPrice = calculateTotalPrice()

  return (
    <AnimatePresence>
      {isOpen && item && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
          />

          {/* Modal */}
          <div className="flex min-h-full items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              className="relative w-full sm:max-w-lg bg-white sm:rounded-2xl shadow-2xl max-h-[90vh] flex flex-col"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit">
          {/* Header with Image */}
          <div className="relative flex-shrink-0">
            {item.image_url ? (
              <div className="h-48 bg-gradient-to-br from-orange-100 to-red-100">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="h-32 bg-gradient-to-br from-orange-200 to-red-200 flex items-center justify-center">
                <svg className="w-16 h-16 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}

            {/* Close button */}
            <motion.button
              onClick={onClose}
              className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-white shadow-md"
              aria-label="Close"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={springPresets.snappy}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Item Info */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">{item.name}</h2>
              {item.description && (
                <p className="text-gray-600">{item.description}</p>
              )}
              <p className="text-xl font-semibold text-orange-600 mt-2">
                {formatPrice(item.price)}
              </p>
            </div>

            {/* Validation Errors */}
            {validationErrors.length > 0 && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                {validationErrors.map((error, i) => (
                  <p key={i} className="text-sm text-red-600">{error}</p>
                ))}
              </div>
            )}

            {/* Customization Groups */}
            {customizations.map(group => (
              <div key={group.id} className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="font-semibold text-gray-900">{group.name}</h3>
                  {group.required && (
                    <span className="text-red-500 text-sm">*Required</span>
                  )}
                  {group.selection_type === 'multiple' && (
                    <span className="text-gray-500 text-sm">(Select multiple)</span>
                  )}
                </div>

                <div className="space-y-2">
                  {group.options.map(option => (
                    <label
                      key={option.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-orange-300 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {group.selection_type === 'single' ? (
                          <input
                            type="radio"
                            name={group.id}
                            checked={(selections[group.id] || [])[0] === option.id}
                            onChange={() => handleSingleSelect(group.id, option.id)}
                            className="w-4 h-4 text-orange-500 focus:ring-orange-500"
                          />
                        ) : (
                          <input
                            type="checkbox"
                            checked={(selections[group.id] || []).includes(option.id)}
                            onChange={(e) => handleMultipleSelect(group.id, option.id, e.target.checked)}
                            className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
                          />
                        )}
                        <span className="text-gray-900">{option.label}</span>
                      </div>
                      {option.price_delta !== 0 && (
                        <span className={`text-sm font-medium ${option.price_delta > 0 ? 'text-gray-600' : 'text-green-600'}`}>
                          {option.price_delta > 0 ? '+' : ''}{formatPrice(option.price_delta)}
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity Selector */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b">
              <span className="font-semibold text-gray-900">Quantity</span>
              <div className="flex items-center gap-3">
                <motion.button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-orange-400 hover:text-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={quantity > 1 ? { scale: 1.1 } : {}}
                  whileTap={quantity > 1 ? { scale: 0.9 } : {}}
                  transition={springPresets.snappy}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </motion.button>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={quantity}
                    className="w-8 text-center font-semibold text-lg"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    {quantity}
                  </motion.span>
                </AnimatePresence>
                <motion.button
                  onClick={() => setQuantity(q => q + 1)}
                  className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-orange-400 hover:text-orange-600"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={springPresets.snappy}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </motion.button>
              </div>
            </div>
          </div>

          {/* Footer with Add Button */}
          <div className="flex-shrink-0 p-6 pt-0">
            <motion.button
              onClick={handleAddToCart}
              disabled={showAdded}
              className={`w-full py-4 rounded-xl font-semibold text-lg ${
                showAdded
                  ? 'bg-green-500 text-white'
                  : 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl'
              }`}
              whileHover={!showAdded ? { scale: 1.02 } : {}}
              whileTap={!showAdded ? { scale: 0.98 } : {}}
              transition={springPresets.bouncy}
            >
              {showAdded ? (
                <motion.span
                  className="flex items-center justify-center gap-2"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                >
                  <motion.svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </motion.svg>
                  Added!
                </motion.span>
              ) : (
                `Add to Cart - ${formatPrice(totalPrice)}`
              )}
            </motion.button>
          </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  )
}
