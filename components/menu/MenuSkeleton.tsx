'use client'

import Skeleton from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { skeletonConfig } from '@/lib/animations'

/**
 * MenuSkeleton - Loading placeholder for menu page
 * Shows shimmer animation while menu content loads
 */
export default function MenuSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Hero Skeleton */}
      <div className="relative h-64 md:h-80 mb-8">
        <Skeleton
          height="100%"
          baseColor={skeletonConfig.baseColor}
          highlightColor={skeletonConfig.highlightColor}
          duration={skeletonConfig.duration}
          borderRadius={0}
        />
      </div>

      {/* Restaurant Info Skeleton */}
      <div className="mb-8 px-4">
        <Skeleton
          width={200}
          height={32}
          baseColor={skeletonConfig.baseColor}
          highlightColor={skeletonConfig.highlightColor}
        />
        <div className="mt-2">
          <Skeleton
            width={300}
            height={20}
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
        </div>
      </div>

      {/* Highlights Section Skeleton */}
      <div className="mb-12 px-4">
        <div className="flex items-center gap-3 mb-6">
          <Skeleton
            width={32}
            height={32}
            circle
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
          <Skeleton
            width={180}
            height={28}
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
        </div>
        <div className="flex gap-6 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <HighlightCardSkeleton key={i} />
          ))}
        </div>
      </div>

      {/* Our Menu Header Skeleton */}
      <div className="mb-10 px-4">
        <Skeleton
          width={180}
          height={36}
          baseColor={skeletonConfig.baseColor}
          highlightColor={skeletonConfig.highlightColor}
        />
        <div className="mt-2">
          <Skeleton
            width={280}
            height={20}
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
        </div>
      </div>

      {/* Category Sections Skeleton */}
      {[1, 2].map((categoryIndex) => (
        <div key={categoryIndex} className="mb-16 px-4">
          {/* Category Header */}
          <div className="mb-6 border-b-2 border-gray-100 pb-2">
            <Skeleton
              width={150}
              height={28}
              baseColor={skeletonConfig.baseColor}
              highlightColor={skeletonConfig.highlightColor}
            />
          </div>

          {/* Menu Items Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((itemIndex) => (
              <MenuItemCardSkeleton key={itemIndex} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Skeleton for highlight cards in horizontal scroll
 */
function HighlightCardSkeleton() {
  return (
    <div className="flex-shrink-0 w-72 bg-white rounded-2xl overflow-hidden shadow-lg">
      <Skeleton
        height={224}
        baseColor={skeletonConfig.baseColor}
        highlightColor={skeletonConfig.highlightColor}
        borderRadius={0}
      />
      <div className="p-5">
        <Skeleton
          width={180}
          height={24}
          baseColor={skeletonConfig.baseColor}
          highlightColor={skeletonConfig.highlightColor}
        />
        <div className="mt-2">
          <Skeleton
            count={2}
            height={14}
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
        </div>
        <div className="mt-3">
          <Skeleton
            width={80}
            height={28}
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
        </div>
      </div>
    </div>
  )
}

/**
 * Skeleton for individual menu item cards
 */
function MenuItemCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
      <Skeleton
        height={192}
        baseColor={skeletonConfig.baseColor}
        highlightColor={skeletonConfig.highlightColor}
        borderRadius={0}
      />
      <div className="p-5">
        <Skeleton
          width="70%"
          height={24}
          baseColor={skeletonConfig.baseColor}
          highlightColor={skeletonConfig.highlightColor}
        />
        <div className="mt-2">
          <Skeleton
            count={2}
            height={14}
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <Skeleton
            width={70}
            height={28}
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
          <Skeleton
            width={100}
            height={36}
            borderRadius={9999}
            baseColor={skeletonConfig.baseColor}
            highlightColor={skeletonConfig.highlightColor}
          />
        </div>
      </div>
    </div>
  )
}

// Export individual skeletons for reuse
export { HighlightCardSkeleton, MenuItemCardSkeleton }
