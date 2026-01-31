import { Store, Settings, BarChart3, Users } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface NavCard {
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
}

export function NavigationCards() {
  const cards: NavCard[] = [
    {
      icon: Store,
      title: 'Restaurants',
      description: 'Manage all restaurants, view, edit, and create new ones',
      color: 'bg-blue-50 text-blue-600 border-blue-200',
    },
    {
      icon: BarChart3,
      title: 'Analytics',
      description: 'View platform-wide analytics and insights',
      color: 'bg-green-50 text-green-600 border-green-200',
    },
    {
      icon: Users,
      title: 'User Management',
      description: 'Manage admin users and permissions',
      color: 'bg-purple-50 text-purple-600 border-purple-200',
    },
    {
      icon: Settings,
      title: 'Platform Settings',
      description: 'Configure global platform settings and preferences',
      color: 'bg-orange-50 text-orange-600 border-orange-200',
    },
  ];

  return (
    <div className="mb-8">
      <h2 className="text-gray-900 mb-4">Quick Access</h2>
      <div className="grid grid-cols-2 gap-4">
        {cards.map((card, index) => (
          <button
            key={index}
            className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 hover:shadow-md transition-all text-left group"
          >
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${card.color}`}>
              <card.icon className="w-6 h-6" />
            </div>
            <h3 className="text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
              {card.title}
            </h3>
            <p className="text-sm text-gray-600">{card.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
