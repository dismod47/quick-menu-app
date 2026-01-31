'use client'

import { useState, useEffect, useCallback } from 'react'
import { signOut } from 'next-auth/react'
import { DashboardSidebar, StatCard } from '@/components/dashboard'
import { LayoutDashboard, Store, ClipboardList, BarChart3, FileText, Settings, DollarSign, ShoppingCart, TrendingUp, Loader2 } from 'lucide-react'

interface Restaurant {
  id: number
  name: string
}

interface RestaurantRevenue {
  id: number
  name: string
  orderCount: number
  revenue: number
  commission: number
}

interface RevenueData {
  summary: {
    totalOrders: number
    totalRevenue: number
    totalCommission: number
    dateRange: {
      from: string
      to: string
    }
  }
  byRestaurant: RestaurantRevenue[]
  restaurants: Restaurant[]
}

interface RevenueClientProps {
  username: string
}

type DatePreset = 'today' | '7d' | '30d' | 'custom'

export default function RevenueClient({ username }: RevenueClientProps) {
  const [data, setData] = useState<RevenueData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [preset, setPreset] = useState<DatePreset>('today')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [restaurantFilter, setRestaurantFilter] = useState<string>('')

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/restaurants', label: 'Restaurants', icon: Store },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { href: '/admin/revenue', label: 'Revenue', icon: BarChart3 },
    { href: '/admin/audit-logs', label: 'Audit Logs', icon: FileText },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ]

  const handleLogout = () => {
    signOut({ callbackUrl: '/admin/login' })
  }

  const getDateRange = useCallback(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    switch (preset) {
      case 'today':
        return { from: today.toISOString().split('T')[0], to: today.toISOString().split('T')[0] }
      case '7d': {
        const sevenDaysAgo = new Date(today)
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
        return { from: sevenDaysAgo.toISOString().split('T')[0], to: today.toISOString().split('T')[0] }
      }
      case '30d': {
        const thirtyDaysAgo = new Date(today)
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)
        return { from: thirtyDaysAgo.toISOString().split('T')[0], to: today.toISOString().split('T')[0] }
      }
      case 'custom':
        return { from: customFrom, to: customTo }
      default:
        return { from: today.toISOString().split('T')[0], to: today.toISOString().split('T')[0] }
    }
  }, [preset, customFrom, customTo])

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { from, to } = getDateRange()
      const params = new URLSearchParams()
      if (from) params.set('from', from)
      if (to) params.set('to', to)
      if (restaurantFilter) params.set('restaurantId', restaurantFilter)

      const response = await fetch(`/api/admin/revenue?${params}`)
      if (!response.ok) throw new Error('Failed to fetch revenue data')

      const result = await response.json()
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }, [getDateRange, restaurantFilter])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const formatCurrency = (value: number) => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardSidebar
        title="Admin"
        brandIcon={Store}
        navItems={navItems}
        username={username}
        onLogout={handleLogout}
        variant="light"
      />

      <main className="md:ml-64 min-h-screen p-4 md:p-8 pt-16 md:pt-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">Revenue</h1>
          <p className="text-gray-600">Track platform earnings and commission.</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-end">
            {/* Date Presets */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Date Range</label>
              <div className="flex gap-1">
                {(['today', '7d', '30d', 'custom'] as DatePreset[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPreset(p)}
                    className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                      preset === p
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {p === 'today' ? 'Today' : p === '7d' ? 'Last 7 Days' : p === '30d' ? 'Last 30 Days' : 'Custom'}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Date Range */}
            {preset === 'custom' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">From</label>
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">To</label>
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                  />
                </div>
              </>
            )}

            {/* Restaurant Filter */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Restaurant</label>
              <select
                value={restaurantFilter}
                onChange={(e) => setRestaurantFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 min-w-[180px]"
              >
                <option value="">All Restaurants</option>
                {data?.restaurants.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-800 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Data */}
        {!loading && !error && data && (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
              <StatCard
                icon={ShoppingCart}
                label="Total Orders"
                value={data.summary.totalOrders.toString()}
                iconColor="bg-gray-100 text-gray-700"
              />
              <StatCard
                icon={DollarSign}
                label="Total Revenue"
                value={formatCurrency(data.summary.totalRevenue)}
                iconColor="bg-gray-100 text-gray-700"
              />
              <StatCard
                icon={TrendingUp}
                label="Your Commission"
                value={formatCurrency(data.summary.totalCommission)}
                iconColor="bg-gray-100 text-gray-700"
              />
            </div>

            {/* Breakdown by Restaurant */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Breakdown by Restaurant</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Restaurant</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase">Orders</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase">Revenue</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase">Commission</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {data.byRestaurant.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                          No orders in selected period
                        </td>
                      </tr>
                    ) : (
                      data.byRestaurant.map((restaurant) => (
                        <tr key={restaurant.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {restaurant.name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 text-right">
                            {restaurant.orderCount}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                            {formatCurrency(restaurant.revenue)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                            {formatCurrency(restaurant.commission)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {data.byRestaurant.length > 0 && (
                    <tfoot className="bg-gray-50 border-t border-gray-200">
                      <tr>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">Total</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          {data.summary.totalOrders}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          {formatCurrency(data.summary.totalRevenue)}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          {formatCurrency(data.summary.totalCommission)}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
