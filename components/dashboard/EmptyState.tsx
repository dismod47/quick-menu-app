import Link from 'next/link'
import { Store, Plus } from 'lucide-react'

export function EmptyState() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-12">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Store className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No restaurants yet</h3>
        <p className="text-gray-600 mb-6">
          Get started by creating your first restaurant. You'll be able to manage menus, view orders, and track performance.
        </p>
        <Link
          href="/admin/restaurants/new"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Create Restaurant</span>
        </Link>
      </div>
    </div>
  )
}

export default EmptyState
