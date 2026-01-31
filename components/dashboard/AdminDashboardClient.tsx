'use client'

import { signOut } from 'next-auth/react'
import { DashboardSidebar, StatCard, NavCard, RestaurantsTable } from '@/components/dashboard'
import { LayoutDashboard, Store, ShoppingCart, DollarSign, BarChart3, Settings, Plus, ClipboardList, FileText } from 'lucide-react'

interface Restaurant {
  id: number
  name: string
  slug: string
  created_at: Date
  hasCredentials: boolean
  ordersToday: number
}

interface AdminDashboardClientProps {
  restaurants: Restaurant[]
  totalCount: number
  totalOrdersToday: number
  totalRevenueToday: number
  username: string
}

export default function AdminDashboardClient({
  restaurants,
  totalCount,
  totalOrdersToday,
  totalRevenueToday,
  username
}: AdminDashboardClientProps) {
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

      {/* Main content */}
      <main className="md:ml-64 min-h-screen p-4 md:p-8 pt-16 md:pt-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">Admin Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
          <StatCard
            icon={Store}
            label="Total Restaurants"
            value={totalCount.toString()}
            iconColor="bg-gray-100 text-gray-700"
          />
          <StatCard
            icon={ShoppingCart}
            label="Total Orders Today"
            value={totalOrdersToday.toString()}
            iconColor="bg-gray-100 text-gray-700"
          />
          <StatCard
            icon={DollarSign}
            label="Total Revenue Today"
            value={formatCurrency(totalRevenueToday)}
            iconColor="bg-gray-100 text-gray-700"
          />
        </div>

        {/* Quick Access Navigation Cards */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Access</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NavCard
              href="/admin/restaurants/new"
              icon={Plus}
              title="Add Restaurant"
              description="Create a new restaurant on the platform"
              iconColor="bg-gray-50 text-gray-700 border-gray-200"
            />
            <NavCard
              href="#restaurants"
              icon={Store}
              title="Restaurants"
              description="View and manage all restaurants"
              iconColor="bg-gray-50 text-gray-700 border-gray-200"
              count={totalCount}
            />
            <NavCard
              href="/admin/revenue"
              icon={BarChart3}
              title="Revenue"
              description="Track commissions and platform earnings"
              iconColor="bg-gray-50 text-gray-700 border-gray-200"
            />
            <NavCard
              href="/admin/settings"
              icon={Settings}
              title="Settings"
              description="Commission rates and admin access"
              iconColor="bg-gray-50 text-gray-700 border-gray-200"
            />
          </div>
        </div>

        {/* Restaurant table */}
        <div id="restaurants">
          <RestaurantsTable restaurants={restaurants} />
        </div>
      </main>
    </div>
  )
}
