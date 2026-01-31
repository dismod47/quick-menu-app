import { ShoppingCart, Menu, History, ChevronRight } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface NavigationCard {
  icon: LucideIcon;
  title: string;
  description: string;
  count: number;
  countLabel: string;
  color: string;
}

interface RestaurantNavigationCardsProps {
  ordersCount: number;
  menuItemsCount: number;
  historyCount: number;
}

export function RestaurantNavigationCards({ 
  ordersCount, 
  menuItemsCount, 
  historyCount 
}: RestaurantNavigationCardsProps) {
  const cards: NavigationCard[] = [
    {
      icon: ShoppingCart,
      title: 'Orders',
      description: 'View and manage incoming customer orders',
      count: ordersCount,
      countLabel: 'active orders',
      color: 'bg-blue-50 text-blue-600 border-blue-200',
    },
    {
      icon: Menu,
      title: 'Menu',
      description: 'Edit menu items and categories',
      count: menuItemsCount,
      countLabel: 'menu items',
      color: 'bg-purple-50 text-purple-600 border-purple-200',
    },
    {
      icon: History,
      title: 'History',
      description: 'View past orders and reports',
      count: historyCount,
      countLabel: 'total orders',
      color: 'bg-green-50 text-green-600 border-green-200',
    },
  ];

  return (
    <div className="mb-8">
      <h2 className="text-gray-900 mb-4">Quick Access</h2>
      <div className="grid grid-cols-1 gap-4">
        {cards.map((card, index) => (
          <button
            key={index}
            className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 hover:shadow-md transition-all text-left group"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${card.color}`}>
                <card.icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-gray-600">{card.description}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-semibold text-gray-900 mb-1">{card.count}</div>
                <div className="text-xs text-gray-500">{card.countLabel}</div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
