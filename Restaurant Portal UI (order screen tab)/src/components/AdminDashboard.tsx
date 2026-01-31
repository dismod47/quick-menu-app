import { StatCard } from './StatCard';
import { NavigationCards } from './NavigationCards';
import { RestaurantsTable } from './RestaurantsTable';
import { Store, ShoppingCart, DollarSign } from 'lucide-react';

export function AdminDashboard() {
  // Mock data - in real app this would come from an API
  const stats = {
    totalRestaurants: 12,
    ordersToday: 156,
    revenueToday: 8450.75,
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        {/* Greeting Header */}
        <div className="mb-8">
          <h1 className="text-gray-900 mb-1">Admin Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={Store}
            label="Total Restaurants"
            value={stats.totalRestaurants.toString()}
            iconColor="bg-blue-100 text-blue-600"
          />
          <StatCard
            icon={ShoppingCart}
            label="Total Orders Today"
            value={stats.ordersToday.toString()}
            iconColor="bg-green-100 text-green-600"
          />
          <StatCard
            icon={DollarSign}
            label="Total Revenue Today"
            value={`$${stats.revenueToday.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            iconColor="bg-purple-100 text-purple-600"
          />
        </div>

        {/* Navigation Cards */}
        <NavigationCards />

        {/* Restaurants Table */}
        <RestaurantsTable />
      </div>
    </div>
  );
}
