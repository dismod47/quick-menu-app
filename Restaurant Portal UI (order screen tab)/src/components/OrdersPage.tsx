import { useState } from 'react';
import { OrderCard } from './OrderCard';
import { OrdersEmptyState } from './OrdersEmptyState';

type OrderStatus = 'all' | 'pending' | 'preparing' | 'ready' | 'completed';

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

export function OrdersPage() {
  const [activeFilter, setActiveFilter] = useState<OrderStatus>('all');

  // Mock orders data
  const orders: Order[] = [
    {
      id: '1',
      orderNumber: 1234,
      customerName: 'Sarah Johnson',
      time: '2:45 PM',
      items: [
        { name: 'Margherita Pizza', quantity: 2, price: 14.99 },
        { name: 'Caesar Salad', quantity: 1, price: 8.99 },
        { name: 'Garlic Bread', quantity: 1, price: 5.99, notes: 'Extra garlic' },
      ],
      total: 44.96,
      status: 'pending',
    },
    {
      id: '2',
      orderNumber: 1235,
      customerName: 'Mike Chen',
      time: '2:52 PM',
      items: [
        { name: 'Pepperoni Pizza', quantity: 1, price: 16.99 },
        { name: 'Buffalo Wings', quantity: 1, price: 12.99 },
      ],
      total: 29.98,
      status: 'preparing',
    },
    {
      id: '3',
      orderNumber: 1236,
      customerName: 'Emily Davis',
      time: '3:10 PM',
      items: [
        { name: 'Veggie Pizza', quantity: 1, price: 15.99 },
        { name: 'Mozzarella Sticks', quantity: 1, price: 7.99 },
      ],
      total: 23.98,
      status: 'ready',
    },
    {
      id: '4',
      orderNumber: 1237,
      customerName: 'James Wilson',
      time: '3:15 PM',
      items: [
        { name: 'BBQ Chicken Pizza', quantity: 1, price: 17.99 },
      ],
      total: 17.99,
      status: 'pending',
    },
  ];

  const filters = [
    { label: 'All Orders', value: 'all' as OrderStatus, count: orders.length },
    { label: 'Pending', value: 'pending' as OrderStatus, count: orders.filter(o => o.status === 'pending').length },
    { label: 'Preparing', value: 'preparing' as OrderStatus, count: orders.filter(o => o.status === 'preparing').length },
    { label: 'Ready', value: 'ready' as OrderStatus, count: orders.filter(o => o.status === 'ready').length },
    { label: 'Completed', value: 'completed' as OrderStatus, count: orders.filter(o => o.status === 'completed').length },
  ];

  const filteredOrders = activeFilter === 'all' 
    ? orders 
    : orders.filter(order => order.status === activeFilter);

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-gray-900 mb-6">Orders</h1>
          
          {/* Filter Tabs */}
          <div className="flex gap-2 border-b border-gray-200">
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeFilter === filter.value
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                {filter.label}
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                  activeFilter === filter.value
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {filter.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <OrdersEmptyState filter={activeFilter} />
        )}
      </div>
    </div>
  );
}
