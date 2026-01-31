import { useState } from 'react';
import { Search, Edit, Key, ArrowUpDown, Plus } from 'lucide-react';
import { EmptyState } from './EmptyState';

interface Restaurant {
  id: string;
  name: string;
  slug: string;
  ordersToday: number;
  dateCreated: string;
}

export function RestaurantsTable() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<keyof Restaurant>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Mock data - in real app this would come from an API
  const restaurants: Restaurant[] = [
    { id: '1', name: 'Pizza Paradise', slug: 'pizza-paradise', ordersToday: 45, dateCreated: '2024-01-15' },
    { id: '2', name: 'Burger Haven', slug: 'burger-haven', ordersToday: 32, dateCreated: '2024-02-10' },
    { id: '3', name: 'Sushi Master', slug: 'sushi-master', ordersToday: 28, dateCreated: '2024-03-05' },
    { id: '4', name: 'Taco Fiesta', slug: 'taco-fiesta', ordersToday: 19, dateCreated: '2024-04-12' },
    { id: '5', name: 'Thai Garden', slug: 'thai-garden', ordersToday: 15, dateCreated: '2024-05-20' },
    { id: '6', name: 'Italian Corner', slug: 'italian-corner', ordersToday: 12, dateCreated: '2024-06-08' },
    { id: '7', name: 'Mexican Grill', slug: 'mexican-grill', ordersToday: 5, dateCreated: '2024-07-25' },
  ];

  // Filter restaurants based on search query
  const filteredRestaurants = restaurants.filter((restaurant) =>
    restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    restaurant.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort restaurants
  const sortedRestaurants = [...filteredRestaurants].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    return 0;
  });

  const handleSort = (field: keyof Restaurant) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Show empty state when no restaurants exist
  if (restaurants.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-gray-900">All Restaurants</h2>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
          <Plus className="w-4 h-4" />
          <span>Create Restaurant</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search restaurants..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => handleSort('name')}
                    className="flex items-center gap-2 text-xs font-medium text-gray-600 uppercase hover:text-gray-900 transition-colors"
                  >
                    Restaurant Name
                    <ArrowUpDown className="w-4 h-4" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => handleSort('slug')}
                    className="flex items-center gap-2 text-xs font-medium text-gray-600 uppercase hover:text-gray-900 transition-colors"
                  >
                    Slug
                    <ArrowUpDown className="w-4 h-4" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => handleSort('ordersToday')}
                    className="flex items-center gap-2 text-xs font-medium text-gray-600 uppercase hover:text-gray-900 transition-colors"
                  >
                    Orders Today
                    <ArrowUpDown className="w-4 h-4" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => handleSort('dateCreated')}
                    className="flex items-center gap-2 text-xs font-medium text-gray-600 uppercase hover:text-gray-900 transition-colors"
                  >
                    Date Created
                    <ArrowUpDown className="w-4 h-4" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <span className="text-xs font-medium text-gray-600 uppercase">
                    Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sortedRestaurants.map((restaurant) => (
                <tr key={restaurant.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <button className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline">
                      {restaurant.name}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{restaurant.slug}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-900">{restaurant.ordersToday}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">
                      {new Date(restaurant.dateCreated).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm transition-colors">
                        <Edit className="w-4 h-4" />
                        <span>Edit Menu</span>
                      </button>
                      <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm transition-colors">
                        <Key className="w-4 h-4" />
                        <span>Credentials</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* No Results Message */}
        {sortedRestaurants.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">No restaurants found matching "{searchQuery}"</p>
          </div>
        )}
      </div>
    </div>
  );
}
