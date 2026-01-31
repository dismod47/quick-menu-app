import { StatCard } from './StatCard';
import { OperatingHours } from './OperatingHours';
import { RestaurantNavigationCards } from './RestaurantNavigationCards';
import { RestaurantEmptyState } from './RestaurantEmptyState';
import { ShoppingCart, Clock, CheckCircle } from 'lucide-react';

export function RestaurantDashboard() {
  const restaurantName = 'Pizza Paradise';
  
  // Mock data - in real app this would come from an API
  const hasOrders = true; // Set to false to see empty state
  const stats = {
    ordersToday: 45,
    pendingOrders: 5,
    completedOrders: 40,
  };

  const operatingHours = {
    isOpen: true,
    hours: '11:00 AM - 9:00 PM',
    nextOpen: 'tomorrow at 11:00 AM',
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        {/* Restaurant Header */}
        <div className="mb-6">
          <h1 className="text-gray-900 mb-3">{restaurantName} Dashboard</h1>
          <OperatingHours 
            isOpen={operatingHours.isOpen}
            hours={operatingHours.hours}
            nextOpen={operatingHours.nextOpen}
          />
        </div>

        {hasOrders ? (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              <StatCard
                icon={ShoppingCart}
                label="Today's Orders"
                value={stats.ordersToday.toString()}
                iconColor="bg-blue-100 text-blue-600"
              />
              <StatCard
                icon={Clock}
                label="Pending Orders"
                value={stats.pendingOrders.toString()}
                iconColor="bg-orange-100 text-orange-600"
              />
              <StatCard
                icon={CheckCircle}
                label="Completed Orders"
                value={stats.completedOrders.toString()}
                iconColor="bg-green-100 text-green-600"
              />
            </div>

            {/* Navigation Cards */}
            <RestaurantNavigationCards 
              ordersCount={stats.pendingOrders}
              menuItemsCount={42}
              historyCount={1250}
            />
          </>
        ) : (
          <RestaurantEmptyState />
        )}
      </div>
    </div>
  );
}
