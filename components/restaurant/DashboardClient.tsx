'use client';

import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import OrderList from './OrderList';
import ConnectionStatus from './ConnectionStatus';

interface Order {
  id: number;
  restaurant_id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string | null;
  items: any[];
  total: number;
  payment_intent_id: string;
  created_at: string;
}

interface DashboardClientProps {
  restaurantName: string;
}

export default function DashboardClient({
  restaurantName,
}: DashboardClientProps) {
  const [connected, setConnected] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);

      if (Notification.permission === 'default') {
        // Request permission on first visit
        Notification.requestPermission().then((permission) => {
          setNotificationPermission(permission);
        });
      }
    }
  }, []);

  const handleNewOrder = (order: Order) => {
    // Play notification sound
    try {
      const audio = new Audio('/notification.mp3');
      audio.volume = 0.5;
      audio.play().catch((err) => {
        console.log('Audio play failed (may be blocked by browser):', err);
      });
    } catch (error) {
      console.error('Error playing notification sound:', error);
    }

    // Show browser push notification
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('New Order!', {
          body: `Order ${order.order_number} - ${order.customer_name} - $${order.total?.toFixed(2) || '0.00'}`,
          icon: '/favicon.ico',
          tag: `order-${order.id}`,
          requireInteraction: true,
        });
      } catch (error) {
        console.error('Error showing notification:', error);
      }
    }
  };

  const handleConnectionChange = (isConnected: boolean) => {
    setConnected(isConnected);
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }
  };

  return (
    <>
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {restaurantName}
              </h1>
              <p className="text-sm text-gray-600">Order Dashboard</p>
            </div>
            <div className="flex items-center gap-4">
              <ConnectionStatus connected={connected} />

              {/* Notification Permission Button */}
              {notificationPermission === 'denied' ? (
                <div className="flex items-center gap-2 text-sm text-red-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span>Notifications blocked</span>
                </div>
              ) : notificationPermission === 'default' ? (
                <button
                  onClick={requestNotificationPermission}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-amber-700 bg-amber-100 rounded-lg hover:bg-amber-200 transition-colors"
                >
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  Enable notifications
                </button>
              ) : (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span>Notifications on</span>
                </div>
              )}

              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Log Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OrderList
          onNewOrder={handleNewOrder}
          onConnectionChange={handleConnectionChange}
        />
      </main>
    </>
  );
}
