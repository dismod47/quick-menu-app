'use client'

import { useCallback, useRef, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { formatPrice } from '@/lib/utils'
import { getOpenStatus } from '@/lib/hours'
import HighlightsRow from './HighlightsRow'
import CategoryNav from './CategoryNav'
import ScrollToTop from './ScrollToTop'
import { useCart, AddToCartModal, RestaurantInfo, FloatingCartButton } from '@/components/cart'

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

interface MenuItem {
  id: number
  name: string
  price: number
  image_url: string | null
  description: string | null
  category: string | null
  is_active: boolean
  in_stock?: boolean
  sort_order: number
  customizations?: CustomizationGroup[] | null
}

interface CategoryGroup {
  name: string
  items: MenuItem[]
}

interface MenuSectionProps {
  categoryGroups: CategoryGroup[]
  highlightItems: MenuItem[]
  restaurant: RestaurantInfo
  hours?: Record<string, string> | null
  orderingPaused?: boolean
  orderingPausedMessage?: string | null
  orderLeadTimeMinutes?: number
}

// Generate a URL-safe ID from category name
function getCategoryId(categoryName: string): string {
  return `category-${categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`
}

export default function MenuSection({
  categoryGroups,
  highlightItems,
  restaurant,
  hours,
  orderingPaused = false,
  orderingPausedMessage,
  orderLeadTimeMinutes = 15
}: MenuSectionProps) {
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const { cart, addItem, updateQuantity, showToast } = useCart()

  // Get restaurant open status
  const openStatus = useMemo(() => getOpenStatus(hours), [hours])

  // Modal state
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Track recently added items for button feedback
  const [recentlyAdded, setRecentlyAdded] = useState<Set<number>>(new Set())

  // Get cart info for an item (for showing quantity controls)
  const getCartItemInfo = useCallback((menuItemId: number) => {
    if (!cart) return null
    const cartItems = cart.items.filter(item => item.menuItemId === menuItemId)
    if (cartItems.length === 0) return null
    const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0)
    return {
      totalQty,
      singleVariant: cartItems.length === 1 ? cartItems[0] : null
    }
  }, [cart])

  // Build nav items for CategoryNav
  const navItems = useMemo(() => {
    const items: { id: string; label: string }[] = []

    if (highlightItems.length > 0) {
      items.push({ id: 'popular-items', label: 'Popular' })
    }

    categoryGroups.forEach(group => {
      items.push({
        id: getCategoryId(group.name),
        label: group.name
      })
    })

    return items
  }, [categoryGroups, highlightItems])

  const handleHighlightClick = useCallback((item: MenuItem) => {
    const categoryId = getCategoryId(item.category || 'Other')
    const categoryElement = document.getElementById(categoryId)

    if (categoryElement) {
      const offset = 80
      const elementPosition = categoryElement.getBoundingClientRect().top + window.scrollY
      window.scrollTo({
        top: elementPosition - offset,
        behavior: 'smooth'
      })

      setTimeout(() => {
        const itemElement = itemRefs.current.get(item.id)
        if (itemElement) {
          itemElement.classList.add('ring-2', 'ring-neutral-900', 'ring-offset-2')
          setTimeout(() => {
            itemElement.classList.remove('ring-2', 'ring-neutral-900', 'ring-offset-2')
          }, 2000)
        }
      }, 500)
    }
  }, [])

  // Handle add to cart button click
  const handleAddToCart = useCallback((item: MenuItem) => {
    const hasCustomizations = item.customizations && item.customizations.length > 0
    const restaurantWithHours = { ...restaurant, hours, orderLeadTimeMinutes }

    if (hasCustomizations) {
      setSelectedItem(item)
      setIsModalOpen(true)
    } else {
      addItem({
        menuItemId: item.id,
        menuItemName: item.name,
        basePrice: item.price,
        quantity: 1,
        customizations: []
      }, restaurantWithHours)

      setRecentlyAdded(prev => new Set(prev).add(item.id))
      setTimeout(() => {
        setRecentlyAdded(prev => {
          const next = new Set(prev)
          next.delete(item.id)
          return next
        })
      }, 1500)

      showToast('Added to cart')
    }
  }, [addItem, restaurant, hours, showToast, orderLeadTimeMinutes])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    setSelectedItem(null)
  }, [])

  return (
    <>
      {/* Status Banners */}
      {orderingPaused && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="font-medium text-amber-900">Not accepting orders right now</p>
              <p className="text-sm text-amber-700 mt-0.5">
                {orderingPausedMessage || 'Please check back later.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {!orderingPaused && !openStatus.isOpen && (
        <div className="mb-6 bg-neutral-50 border border-neutral-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-neutral-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-medium text-neutral-900">Currently closed</p>
              <p className="text-sm text-neutral-600 mt-0.5">{openStatus.contextText}</p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Cart Button */}
      <FloatingCartButton />

      {/* Scroll to Top */}
      <ScrollToTop />

      {/* Sticky Category Navigation */}
      <CategoryNav navItems={navItems} />

      {/* Popular Items */}
      {highlightItems.length > 0 && (
        <HighlightsRow
          items={highlightItems}
          onItemClick={handleHighlightClick}
        />
      )}

      {/* Menu Categories */}
      <div className="space-y-12">
        {categoryGroups.map((group) => (
          <section
            key={group.name}
            id={getCategoryId(group.name)}
            data-nav-section
            className="scroll-mt-20"
          >
            <h2 className="text-2xl font-semibold text-neutral-900 mb-6">
              {group.name}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => {
                const isAdded = recentlyAdded.has(item.id)
                const hasCustomizations = item.customizations && item.customizations.length > 0
                const isOutOfStock = item.in_stock === false
                const cartInfo = getCartItemInfo(item.id)
                const showQtyControls = cartInfo && !hasCustomizations && cartInfo.singleVariant

                return (
                  <article
                    key={item.id}
                    ref={(el) => {
                      if (el) itemRefs.current.set(item.id, el)
                      else itemRefs.current.delete(item.id)
                    }}
                    className={`group bg-white border border-neutral-200 rounded-xl overflow-hidden transition-all duration-200 ${
                      isOutOfStock ? 'opacity-60' : 'hover:border-neutral-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex gap-4 p-4">
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className={`font-medium leading-tight ${
                            isOutOfStock ? 'text-neutral-500' : 'text-neutral-900'
                          }`}>
                            {item.name}
                          </h3>
                          {hasCustomizations && !isOutOfStock && (
                            <span className="flex-shrink-0 text-xs text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
                              Options
                            </span>
                          )}
                        </div>

                        {item.description && (
                          <p className="mt-1 text-sm text-neutral-500 line-clamp-2">
                            {item.description}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <span className={`text-base font-semibold ${
                            isOutOfStock ? 'text-neutral-400' : 'text-neutral-900'
                          }`}>
                            {formatPrice(item.price)}
                          </span>

                          {isOutOfStock ? (
                            <span className="text-xs text-neutral-400 font-medium">
                              Sold out
                            </span>
                          ) : showQtyControls && cartInfo?.singleVariant ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => updateQuantity(
                                  item.id,
                                  cartInfo.singleVariant!.customizations,
                                  cartInfo.singleVariant!.quantity - 1
                                )}
                                className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-700 font-medium text-sm transition-colors"
                              >
                                −
                              </button>
                              <span className="w-7 text-center font-medium text-sm text-neutral-900">
                                {cartInfo.singleVariant.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(
                                  item.id,
                                  cartInfo.singleVariant!.customizations,
                                  cartInfo.singleVariant!.quantity + 1
                                )}
                                className="w-7 h-7 rounded-full bg-neutral-900 hover:bg-neutral-800 flex items-center justify-center text-white font-medium text-sm transition-colors"
                              >
                                +
                              </button>
                            </div>
                          ) : isAdded ? (
                            <motion.span
                              className="text-xs font-medium text-emerald-600 flex items-center gap-1"
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Added
                            </motion.span>
                          ) : orderingPaused ? (
                            <span className="text-xs text-neutral-400">
                              Unavailable
                            </span>
                          ) : (
                            <button
                              onClick={() => handleAddToCart(item)}
                              className="h-8 px-4 text-sm font-medium rounded-full bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Image */}
                      {item.image_url && (
                        <div className={`flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-neutral-100 ${
                          isOutOfStock ? 'grayscale' : ''
                        }`}>
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className={`w-full h-full object-cover transition-transform duration-300 ${
                              isOutOfStock ? '' : 'group-hover:scale-105'
                            }`}
                          />
                        </div>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Add to Cart Modal */}
      <AddToCartModal
        isOpen={isModalOpen}
        onClose={closeModal}
        item={selectedItem}
        restaurant={{ ...restaurant, hours, orderLeadTimeMinutes }}
      />
    </>
  )
}
