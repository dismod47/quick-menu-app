'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import HighlightPickerModal from './HighlightPickerModal'
import { MenuItem } from './types'
import { formatPrice } from '@/lib/utils'

interface HighlightsSectionProps {
  allItems: MenuItem[]
  highlightIds: number[]
  onUpdateHighlights: (ids: number[]) => void
  onEditItem: (item: MenuItem) => void
}

export default function HighlightsSection({
  allItems,
  highlightIds,
  onUpdateHighlights,
  onEditItem
}: HighlightsSectionProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Get highlight items in order
  const highlightItems = useMemo(() => {
    return highlightIds
      .map(id => allItems.find(item => item.id === id))
      .filter((item): item is MenuItem => item !== undefined)
  }, [allItems, highlightIds])

  const removeHighlight = (id: number) => {
    onUpdateHighlights(highlightIds.filter(hid => hid !== id))
  }

  // Scroll state management
  const updateScrollState = () => {
    const container = scrollRef.current
    if (!container) return
    const { scrollLeft, scrollWidth, clientWidth } = container
    setCanScrollLeft(scrollLeft > 0)
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1)
  }

  useEffect(() => {
    updateScrollState()
    const container = scrollRef.current
    if (container) {
      container.addEventListener('scroll', updateScrollState)
      window.addEventListener('resize', updateScrollState)
    }
    return () => {
      if (container) container.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [highlightItems])

  const scroll = (direction: 'left' | 'right') => {
    const container = scrollRef.current
    if (!container) return
    container.scrollBy({
      left: direction === 'left' ? -280 : 280,
      behavior: 'smooth'
    })
  }

  return (
    <>
      <section className="mb-12">
        {/* Header - matches live "Popular" style */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-neutral-900">Popular</h2>
          <button
            onClick={() => setIsPickerOpen(true)}
            className="h-8 px-4 text-sm font-medium rounded-full bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
          >
            {highlightItems.length > 0 ? 'Edit' : '+ Add Highlights'}
          </button>
        </div>

        {/* Highlights Row - matches live style */}
        {highlightItems.length > 0 ? (
          <div className="relative group/scroll">
            {/* Left Arrow */}
            {canScrollLeft && (
              <button
                onClick={() => scroll('left')}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border border-neutral-200 rounded-full shadow-sm flex items-center justify-center text-neutral-600 hover:text-neutral-900 hover:border-neutral-300 transition-all -ml-5 opacity-0 group-hover/scroll:opacity-100"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}

            {/* Right Arrow */}
            {canScrollRight && (
              <button
                onClick={() => scroll('right')}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border border-neutral-200 rounded-full shadow-sm flex items-center justify-center text-neutral-600 hover:text-neutral-900 hover:border-neutral-300 transition-all -mr-5 opacity-0 group-hover/scroll:opacity-100"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}

            {/* Scrollable Row */}
            <div
              ref={scrollRef}
              className="flex gap-4 overflow-x-auto pb-2 -mb-2 scroll-smooth"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {highlightItems.map((item) => (
                <div
                  key={item.id}
                  className="relative flex-shrink-0 w-64 bg-white border border-neutral-200 rounded-xl overflow-hidden hover:border-neutral-300 hover:shadow-sm transition-all group"
                >
                  {/* Remove button */}
                  <button
                    onClick={() => removeHighlight(item.id)}
                    className="absolute top-2 right-2 z-10 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                    title="Remove from highlights"
                  >
                    <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  {/* Click to edit */}
                  <button
                    onClick={() => onEditItem(item)}
                    className="w-full text-left"
                  >
                    {/* Image */}
                    {item.image_url ? (
                      <div className="h-36 bg-neutral-100 overflow-hidden">
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="h-36 bg-neutral-100 flex items-center justify-center">
                        <svg className="w-10 h-10 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-medium text-neutral-900 line-clamp-1">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="mt-1 text-sm text-neutral-500 line-clamp-2">{item.description}</p>
                      )}
                      <p className="mt-2 font-semibold text-neutral-900">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-12 text-center border-2 border-dashed border-neutral-200 rounded-xl">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-neutral-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <p className="text-neutral-500 mb-4">No popular items selected</p>
            <button
              onClick={() => setIsPickerOpen(true)}
              className="h-8 px-4 text-sm font-medium rounded-full bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
            >
              + Select Items
            </button>
          </div>
        )}
      </section>

      {/* Picker Modal */}
      <HighlightPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        allItems={allItems}
        selectedIds={highlightIds}
        onSave={onUpdateHighlights}
      />
    </>
  )
}
