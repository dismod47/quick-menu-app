import { ShoppingCart, CheckCircle, Clock, Package } from 'lucide-react';

type OrderStatus = 'all' | 'pending' | 'preparing' | 'ready' | 'completed';

interface OrdersEmptyStateProps {
  filter: OrderStatus;
}

export function OrdersEmptyState({ filter }: OrdersEmptyStateProps) {
  const getEmptyStateContent = () => {
    switch (filter) {
      case 'pending':
        return {
          icon: Clock,
          title: 'No pending orders',
          description: 'New orders waiting for acceptance will appear here.',
        };
      case 'preparing':
        return {
          icon: Package,
          title: 'No orders in preparation',
          description: 'Orders you\'re currently preparing will appear here.',
        };
      case 'ready':
        return {
          icon: CheckCircle,
          title: 'No orders ready for pickup',
          description: 'Orders ready for customer pickup will appear here.',
        };
      case 'completed':
        return {
          icon: CheckCircle,
          title: 'No completed orders',
          description: 'Completed orders will appear here for your records.',
        };
      default:
        return {
          icon: ShoppingCart,
          title: 'No orders yet',
          description: 'Customer orders will appear here in real-time as they come in.',
        };
    }
  };

  const content = getEmptyStateContent();
  const Icon = content.icon;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-12 mt-4">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-gray-900 mb-2">{content.title}</h3>
        <p className="text-gray-600">{content.description}</p>
      </div>
    </div>
  );
}
