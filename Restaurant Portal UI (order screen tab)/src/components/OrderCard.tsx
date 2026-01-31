import { Clock, User, CheckCircle, AlertCircle, Package } from 'lucide-react';
import { useState } from 'react';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  notes?: string;
}

interface Order {
  id: string;
  orderNumber: number;
  customerName: string;
  time: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'completed';
}

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  const [currentStatus, setCurrentStatus] = useState(order.status);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pending',
          color: 'bg-orange-100 text-orange-700 border-orange-200',
          icon: AlertCircle,
        };
      case 'preparing':
        return {
          label: 'Preparing',
          color: 'bg-blue-100 text-blue-700 border-blue-200',
          icon: Package,
        };
      case 'ready':
        return {
          label: 'Ready for Pickup',
          color: 'bg-green-100 text-green-700 border-green-200',
          icon: CheckCircle,
        };
      case 'completed':
        return {
          label: 'Completed',
          color: 'bg-gray-100 text-gray-700 border-gray-200',
          icon: CheckCircle,
        };
      default:
        return {
          label: 'Unknown',
          color: 'bg-gray-100 text-gray-700 border-gray-200',
          icon: AlertCircle,
        };
    }
  };

  const statusConfig = getStatusConfig(currentStatus);
  const StatusIcon = statusConfig.icon;

  const handleAccept = () => {
    setCurrentStatus('preparing');
  };

  const handleMarkReady = () => {
    setCurrentStatus('ready');
  };

  const handleMarkCompleted = () => {
    setCurrentStatus('completed');
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors">
      {/* Order Header */}
      <div className="flex items-start justify-between mb-4 pb-4 border-b border-gray-200">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-gray-900">Order #{order.orderNumber}</h3>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.color}`}>
              <StatusIcon className="w-3.5 h-3.5" />
              {statusConfig.label}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1.5">
              <User className="w-4 h-4" />
              <span>{order.customerName}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{order.time}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600 mb-1">Total</div>
          <div className="text-2xl font-semibold text-gray-900">${order.total.toFixed(2)}</div>
        </div>
      </div>

      {/* Order Items */}
      <div className="mb-4">
        <div className="text-sm font-medium text-gray-700 mb-3">Items</div>
        <div className="space-y-2">
          {order.items.map((item, index) => (
            <div key={index} className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">
                    {item.quantity}x {item.name}
                  </span>
                </div>
                {item.notes && (
                  <div className="text-xs text-gray-600 mt-1 italic">Note: {item.notes}</div>
                )}
              </div>
              <div className="text-sm text-gray-700">${(item.price * item.quantity).toFixed(2)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        {currentStatus === 'pending' && (
          <>
            <button
              onClick={handleAccept}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Accept Order
            </button>
            <button className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-medium transition-colors">
              Reject
            </button>
          </>
        )}
        {currentStatus === 'preparing' && (
          <button
            onClick={handleMarkReady}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Mark Ready for Pickup
          </button>
        )}
        {currentStatus === 'ready' && (
          <button
            onClick={handleMarkCompleted}
            className="flex-1 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Mark as Completed
          </button>
        )}
        {currentStatus === 'completed' && (
          <div className="flex-1 px-4 py-2 bg-gray-50 text-gray-500 rounded-lg text-sm font-medium text-center">
            Order Completed
          </div>
        )}
      </div>
    </div>
  );
}
