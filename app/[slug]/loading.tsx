import MenuSkeleton from '@/components/menu/MenuSkeleton'

/**
 * Loading state for restaurant menu page
 * Automatically shown by Next.js while page.tsx is loading
 */
export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      <MenuSkeleton />
    </div>
  )
}
