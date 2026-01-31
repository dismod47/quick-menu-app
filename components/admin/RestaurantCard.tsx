'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface RestaurantCardProps {
  restaurant: {
    id: number;
    name: string;
    slug: string;
    created_at: Date;
    hasCredentials: boolean;
  };
  index: number;
}

export default function RestaurantCard({ restaurant, index }: RestaurantCardProps) {
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setDeleting(true);
    setError('');

    try {
      const response = await fetch(`/api/admin/restaurants/${restaurant.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete restaurant');
      }

      router.refresh();
    } catch (error: any) {
      setError(error.message);
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200 p-4">
        {/* Restaurant Header */}
        <div className="flex items-center">
          <div className="flex-shrink-0 w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div className="ml-4 flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">{restaurant.name}</h3>
            <p className="text-sm text-gray-500">/{restaurant.slug}</p>
          </div>
          <div className={`ml-2 px-2 py-1 text-xs font-medium rounded ${restaurant.hasCredentials ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
            {restaurant.hasCredentials ? 'Active' : 'Setup'}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
          <Link
            href={`/admin/restaurants/${restaurant.id}/menu`}
            className="px-3 py-1.5 bg-gray-900 text-white hover:bg-black rounded text-sm font-medium transition-colors"
          >
            Edit Menu
          </Link>
          <Link
            href={`/${restaurant.slug}`}
            target="_blank"
            className="px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded text-sm font-medium transition-colors"
          >
            View Live
          </Link>
          <Link
            href={`/admin/restaurants/${restaurant.id}/credentials`}
            className="px-3 py-1.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded text-sm font-medium transition-colors"
          >
            Credentials
          </Link>
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="px-3 py-1.5 bg-red-100 text-red-700 hover:bg-red-200 rounded text-sm font-medium transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Restaurant</h3>
            <p className="text-sm text-gray-500 mb-4">This action cannot be undone.</p>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            )}

            <div className="mb-6">
              <p className="text-gray-900 font-medium mb-2">{restaurant.name}</p>
              <p className="text-sm text-gray-600 mb-2">This will permanently delete:</p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>- All menu items</li>
                <li>- User credentials</li>
                <li>- Order history</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteDialog(false);
                  setError('');
                }}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
