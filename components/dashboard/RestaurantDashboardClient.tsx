'use client'

import { useState, useEffect } from 'react'
import { signOut } from 'next-auth/react'
import { DollarSign, ShoppingCart, TrendingUp, TrendingDown, Calendar, Minus } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import RestaurantSidebar from './RestaurantSidebar'
import OperatingHoursIndicator from './OperatingHoursIndicator'

interface RestaurantDashboardClientProps {
  restaurantName: string
  username: string
  hours: Record<string, string> | null
  orderingPaused: boolean
}

interface AnalyticsData {
  today: {
    revenue: number
    orderCount: number
    avgOrderValue: number
  }
  comparison: {
    revenueChange: number
    orderCountChange: number
    vsLabel: string
  }
  trends: {
    ordersByHour: number[]
    revenueByDay: { day: string; date: string; revenue: number; orders: number }[]
    busiestDay: { day: string; orders: number }
  }
}

export default function RestaurantDashboardClient({
  restaurantName,
  username,
  hours,
  orderingPaused
}: RestaurantDashboardClientProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const handleLogout = () => {
    signOut({ callbackUrl: '/restaurant/login' })
  }

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/restaurant/analytics')
        if (!response.ok) throw new Error('Failed to fetch analytics')
        const data = await response.json()
        setAnalytics(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load analytics')
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
    // Refresh every 5 minutes
    const interval = setInterval(fetchAnalytics, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatCurrencyFull = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  const ChangeIndicator = ({ value, label }: { value: number; label: string }) => {
    if (value === 0) {
      return (
        <span className="flex items-center text-sm text-gray-500">
          <Minus className="w-4 h-4 mr-1" />
          No change {label}
        </span>
      )
    }
    const isPositive = value > 0
    return (
      <span className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? (
          <TrendingUp className="w-4 h-4 mr-1" />
        ) : (
          <TrendingDown className="w-4 h-4 mr-1" />
        )}
        {isPositive ? '+' : ''}{value}% {label}
      </span>
    )
  }

  // Transform orders by hour for chart
  const hourlyData = analytics?.trends.ordersByHour.map((count, hour) => ({
    hour: hour.toString().padStart(2, '0') + ':00',
    orders: count
  })).filter((_, i) => i >= 6 && i <= 22) || [] // Show 6 AM to 10 PM

  return (
    <div className="min-h-screen bg-gray-50">
      <RestaurantSidebar
        restaurantName={restaurantName}
        username={username}
        onLogout={handleLogout}
      />

      <main className="md:ml-64 min-h-screen p-4 md:p-8 pt-16 md:pt-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-3">{restaurantName} Dashboard</h1>
          <div className="flex flex-wrap items-center gap-4">
            <OperatingHoursIndicator hours={hours} />
            {orderingPaused && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-700">
                Ordering Paused
              </span>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>
        ) : analytics && (
          <>
            {/* Revenue & Orders Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {/* Today's Revenue */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="w-5 h-5 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Today&apos;s Revenue</span>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {formatCurrency(analytics.today.revenue)}
                </div>
                <ChangeIndicator
                  value={analytics.comparison.revenueChange}
                  label={analytics.comparison.vsLabel}
                />
              </div>

              {/* Today's Orders */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <ShoppingCart className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Today&apos;s Orders</span>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {analytics.today.orderCount}
                </div>
                <ChangeIndicator
                  value={analytics.comparison.orderCountChange}
                  label={analytics.comparison.vsLabel}
                />
              </div>

              {/* Average Order Value */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Average Order</span>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {formatCurrencyFull(analytics.today.avgOrderValue)}
                </div>
                <span className="text-sm text-gray-500">per order today</span>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Orders by Hour */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Orders by Hour</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourlyData}>
                      <XAxis
                        dataKey="hour"
                        tick={{ fontSize: 11 }}
                        interval={1}
                      />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px'
                        }}
                        formatter={(value) => [value ?? 0, 'Orders']}
                      />
                      <Bar dataKey="orders" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Peak times shown for today
                </p>
              </div>

              {/* Revenue Last 7 Days */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue - Last 7 Days</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.trends.revenueByDay}>
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `$${value}`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px'
                        }}
                        formatter={(value) => [formatCurrencyFull(Number(value) || 0), 'Revenue']}
                        labelFormatter={(label) => {
                          const item = analytics.trends.revenueByDay.find(d => d.day === label)
                          return item ? `${label} (${item.orders} orders)` : label
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={{ fill: '#10b981', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

          </>
        )}
      </main>
    </div>
  )
}
