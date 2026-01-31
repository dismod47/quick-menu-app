'use client';

import { useEffect, useState, useMemo } from 'react';
import CancelOrderModal from './CancelOrderModal';

interface OrderItem {
  menuItemId: number;
  menuItemName: string;
  basePrice: number;
  quantity: number;
  customizations: {
    groupName: string;
    optionLabel: string;
    priceDelta: number;
  }[];
  lineTotal: number;
}

interface Order {
  id: number;
  restaurant_id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  items: OrderItem[];
  subtotal: number;
  total: number;
  special_instructions: string | null;
  pickup_time: string;
  status: string;
  payment_intent_id: string;
  created_at: string;
}

interface OrderListProps {
  onNewOrder?: (order: Order) => void;
  onConnectionChange?: (connected: boolean) => void;
  todayHours?: string | null;
}

type TabType = 'today' | 'yesterday';

export default function OrderList({
  onNewOrder,
  onConnectionChange,
  todayHours,
}: OrderListProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [connected, setConnected] = useState(false);
  const [highlightedOrderId, setHighlightedOrderId] = useState<number | null>(null);
  const [updatingOrders, setUpdatingOrders] = useState<Set<string>>(new Set());
  const [cancelModalOrder, setCancelModalOrder] = useState<Order | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('today');

  useEffect(() => {
    // Fetch initial orders
    const fetchInitialOrders = async () => {
      try {
        const response = await fetch('/api/restaurant/orders');
        if (response.ok) {
          const data = await response.json();
          const parsedOrders = data.orders.map((order: any) => ({
            ...order,
            items: typeof order.items === 'string' ? JSON.parse(order.items) : order.items,
          }));
          setOrders(parsedOrders);
        }
      } catch (error) {
        console.error('Error fetching initial orders:', error);
      }
    };

    fetchInitialOrders();

    // Create EventSource connection
    const eventSource = new EventSource('/api/restaurant/orders/stream');

    eventSource.onopen = () => {
      console.log('SSE connected');
      setConnected(true);
      onConnectionChange?.(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'connected') {
          console.log('Connection established:', data.timestamp);
          return;
        }

        if (data.type === 'new_order') {
          const newOrder = data as Order;

          // Check if order already exists (avoid duplicates)
          setOrders((prev) => {
            if (prev.some((o) => o.id === newOrder.id)) {
              return prev;
            }
            return [newOrder, ...prev]; // Prepend new order
          });

          // Trigger notification callback
          onNewOrder?.(newOrder);

          // Highlight the new order
          setHighlightedOrderId(newOrder.id);
          setTimeout(() => setHighlightedOrderId(null), 5000);
        }

        if (data.type === 'status_update') {
          // Update order status in the list
          setOrders((prev) =>
            prev.map((order) =>
              order.id === data.id
                ? { ...order, status: data.status }
                : order
            )
          );
        }
      } catch (error) {
        console.error('Error parsing SSE message:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      setConnected(false);
      onConnectionChange?.(false);
      // EventSource automatically attempts to reconnect
    };

    // Cleanup on unmount
    return () => {
      eventSource.close();
    };
  }, [onNewOrder, onConnectionChange]);

  const updateOrderStatus = async (orderNumber: string, newStatus: string) => {
    setUpdatingOrders((prev) => new Set(prev).add(orderNumber));
    try {
      const response = await fetch(`/api/orders/${orderNumber}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    } finally {
      setUpdatingOrders((prev) => {
        const next = new Set(prev);
        next.delete(orderNumber);
        return next;
      });
    }
  };

  const handleCancelConfirm = async (orderNumber: string, reason: string) => {
    setUpdatingOrders((prev) => new Set(prev).add(orderNumber));
    try {
      const response = await fetch(`/api/orders/${orderNumber}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order');
    } finally {
      setUpdatingOrders((prev) => {
        const next = new Set(prev);
        next.delete(orderNumber);
        return next;
      });
      setCancelModalOrder(null);
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'ready':
        return 'bg-green-100 text-green-800';
      case 'picked_up':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Filter orders by tab
  const filteredOrders = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);

    return orders.filter((order) => {
      const orderDate = new Date(order.created_at);
      if (activeTab === 'today') {
        return orderDate >= todayStart;
      } else {
        return orderDate >= yesterdayStart && orderDate < todayStart;
      }
    });
  }, [orders, activeTab]);

  const todayCount = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return orders.filter((o) => new Date(o.created_at) >= todayStart).length;
  }, [orders]);

  const yesterdayCount = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    return orders.filter((o) => {
      const d = new Date(o.created_at);
      return d >= yesterdayStart && d < todayStart;
    }).length;
  }, [orders]);

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-12 text-center">
        <div className="text-gray-400 mb-4">
          <svg
            className="mx-auto h-24 w-24"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No orders yet
        </h3>
        <p className="text-gray-500">
          Waiting for customers to place orders...
        </p>
        <p className="text-sm text-gray-400 mt-4">
          New orders will appear here in real-time
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('today')}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            activeTab === 'today'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          Today's Orders ({todayCount})
        </button>
        <button
          onClick={() => setActiveTab('yesterday')}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            activeTab === 'yesterday'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          Yesterday's Orders ({yesterdayCount})
        </button>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="text-gray-400 mb-4">
            <svg
              className="mx-auto h-16 w-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            No {activeTab === 'today' ? "today's" : "yesterday's"} orders
          </h3>
          <p className="text-gray-500 text-sm">
            {activeTab === 'today' ? 'New orders will appear here in real-time' : 'No orders were placed yesterday'}
          </p>
        </div>
      ) : (
        filteredOrders.map((order) => (
        <div
          key={order.id}
          className={`bg-white rounded-lg shadow-md p-6 transition-all ${
            highlightedOrderId === order.id ? 'new-order-highlight' : ''
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {order.order_number}
                </h3>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeStyle(order.status)}`}>
                  {order.status.replace('_', ' ').toUpperCase()}
                </span>
                {highlightedOrderId === order.id && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 animate-pulse">
                    NEW
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500">
                {new Date(order.created_at).toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">
                ${order.total.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4 mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Customer & Pickup
            </h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                <span className="font-medium">Name:</span> {order.customer_name}
              </p>
              {order.customer_phone && (
                <p>
                  <span className="font-medium">Phone:</span>{' '}
                  {order.customer_phone}
                </p>
              )}
              {order.customer_email && (
                <p>
                  <span className="font-medium">Email:</span>{' '}
                  {order.customer_email}
                </p>
              )}
              <p>
                <span className="font-medium">Pickup Time:</span>{' '}
                {new Date(order.pickup_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </p>
              {order.special_instructions && (
                <p>
                  <span className="font-medium">Notes:</span>{' '}
                  {order.special_instructions}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Items</h4>
            <ul className="space-y-2">
              {order.items.map((item, index) => (
                <li key={index} className="flex justify-between text-sm">
                  <div>
                    <span className="text-gray-600">
                      {item.quantity}x {item.menuItemName}
                    </span>
                    {item.customizations && item.customizations.length > 0 && (
                      <div className="text-xs text-gray-400 ml-4">
                        {item.customizations.map((c, i) => (
                          <span key={i}>{c.groupName}: {c.optionLabel}{i < item.customizations.length - 1 ? ', ' : ''}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="font-medium text-gray-900">
                    ${item.lineTotal.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Status Action Buttons */}
          {order.status !== 'cancelled' && order.status !== 'picked_up' && (
            <div className="border-t border-gray-200 pt-4 mt-4 flex flex-wrap gap-2">
              {order.status === 'confirmed' && (
                <button
                  onClick={() => updateOrderStatus(order.order_number, 'ready')}
                  disabled={updatingOrders.has(order.order_number)}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {updatingOrders.has(order.order_number) ? (
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  Mark Ready
                </button>
              )}

              {order.status === 'ready' && (
                <button
                  onClick={() => updateOrderStatus(order.order_number, 'picked_up')}
                  disabled={updatingOrders.has(order.order_number)}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {updatingOrders.has(order.order_number) ? (
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                  )}
                  Mark Picked Up
                </button>
              )}

              <button
                onClick={() => setCancelModalOrder(order)}
                disabled={updatingOrders.has(order.order_number)}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-red-700 bg-red-100 rounded-lg hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel Order
              </button>
            </div>
          )}
        </div>
        ))
      )}

      {/* Cancel Order Modal */}
      {cancelModalOrder && (
        <CancelOrderModal
          orderNumber={cancelModalOrder.order_number}
          onConfirm={(reason) => handleCancelConfirm(cancelModalOrder.order_number, reason)}
          onClose={() => setCancelModalOrder(null)}
          isLoading={updatingOrders.has(cancelModalOrder.order_number)}
        />
      )}
    </div>
  );
}
