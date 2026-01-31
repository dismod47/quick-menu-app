'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { DashboardSidebar, StatCard } from '@/components/dashboard'
import {
  LayoutDashboard, Store, ClipboardList, BarChart3, FileText, Settings,
  ArrowLeft, ExternalLink, Edit, Key, ShoppingCart, UtensilsCrossed,
  Calendar, Loader2, AlertTriangle, CheckCircle
} from 'lucide-react'
import Link from 'next/link'

interface RestaurantData {
  id: number
  name: string
  slug: string
  status: string
  commission_rate: number
  address: string | null
  phone: string | null
  email: string | null
  description: string | null
  created_at: string
  totalOrders: number
  totalMenuItems: number
  ordersToday: number
  hasCredentials: boolean
}

interface RestaurantDetailClientProps {
  restaurant: RestaurantData
  username: string
}

export default function RestaurantDetailClient({
  restaurant: initialRestaurant,
  username
}: RestaurantDetailClientProps) {
  const router = useRouter()
  const [restaurant, setRestaurant] = useState(initialRestaurant)
  const [commissionRate, setCommissionRate] = useState(restaurant.commission_rate.toString())
  const [saving, setSaving] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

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

  const handleStatusToggle = async () => {
    setStatusUpdating(true)
    setMessage(null)

    try {
      const newStatus = restaurant.status === 'active' ? 'suspended' : 'active'
      const response = await fetch(`/api/admin/restaurants/${restaurant.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to update status')
      }

      const updated = await response.json()
      setRestaurant({ ...restaurant, status: updated.status })
      setMessage({
        type: 'success',
        text: `Restaurant ${newStatus === 'active' ? 'activated' : 'suspended'} successfully`
      })
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to update status' })
    } finally {
      setStatusUpdating(false)
    }
  }

  const handleCommissionSave = async () => {
    setSaving(true)
    setMessage(null)

    try {
      const rate = parseFloat(commissionRate)
      if (isNaN(rate) || rate < 0 || rate > 100) {
        setMessage({ type: 'error', text: 'Commission rate must be between 0 and 100' })
        setSaving(false)
        return
      }

      const response = await fetch(`/api/admin/restaurants/${restaurant.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commission_rate: rate })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to update commission')
      }

      const updated = await response.json()
      setRestaurant({ ...restaurant, commission_rate: updated.commission_rate })
      setMessage({ type: 'success', text: 'Commission rate updated successfully' })
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to update commission' })
    } finally {
      setSaving(false)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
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
        {/* Back Link */}
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-semibold text-gray-900">{restaurant.name}</h1>
              <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                restaurant.status === 'active'
                  ? 'bg-gray-100 text-gray-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {restaurant.status === 'active' ? 'Active' : 'Suspended'}
              </span>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>/{restaurant.slug}</span>
              <Link
                href={`/${restaurant.slug}`}
                target="_blank"
                className="flex items-center gap-1 hover:text-gray-700"
              >
                View Menu <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/admin/restaurants/${restaurant.id}/menu`}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              <Edit className="w-4 h-4" />
              Edit Menu
            </Link>
            <Link
              href={`/admin/restaurants/${restaurant.id}/credentials`}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              <Key className="w-4 h-4" />
              Credentials
            </Link>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            message.type === 'success' ? 'bg-gray-100 text-gray-800' : 'bg-red-50 text-red-800'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
            {message.text}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={ShoppingCart}
            label="Total Orders"
            value={restaurant.totalOrders.toString()}
            iconColor="bg-gray-100 text-gray-700"
          />
          <StatCard
            icon={ShoppingCart}
            label="Orders Today"
            value={restaurant.ordersToday.toString()}
            iconColor="bg-gray-100 text-gray-700"
          />
          <StatCard
            icon={UtensilsCrossed}
            label="Menu Items"
            value={restaurant.totalMenuItems.toString()}
            iconColor="bg-gray-100 text-gray-700"
          />
          <StatCard
            icon={Calendar}
            label="Signup Date"
            value={formatDate(restaurant.created_at)}
            iconColor="bg-gray-100 text-gray-700"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Restaurant Status */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Restaurant Status</h2>
            <p className="text-sm text-gray-600 mb-4">
              {restaurant.status === 'active'
                ? 'This restaurant is currently active and accepting orders.'
                : 'This restaurant is suspended. The public menu shows "Temporarily Unavailable".'}
            </p>
            <button
              onClick={handleStatusToggle}
              disabled={statusUpdating}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                restaurant.status === 'active'
                  ? 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                  : 'bg-gray-900 hover:bg-gray-800 text-white'
              }`}
            >
              {statusUpdating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : restaurant.status === 'active' ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
              {restaurant.status === 'active' ? 'Suspend Restaurant' : 'Activate Restaurant'}
            </button>
          </div>

          {/* Commission Rate */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Commission Rate</h2>
            <p className="text-sm text-gray-600 mb-4">
              Override the platform default commission for this restaurant.
            </p>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-600 mb-2">Rate</label>
                <div className="relative">
                  <input
                    type="number"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(e.target.value)}
                    min="0"
                    max="100"
                    step="0.1"
                    className="w-full pr-8 pl-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">%</span>
                </div>
              </div>
              <button
                onClick={handleCommissionSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white rounded-lg text-sm"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Save'
                )}
              </button>
            </div>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Address</dt>
                <dd className="text-sm text-gray-900">{restaurant.address || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Phone</dt>
                <dd className="text-sm text-gray-900">{restaurant.phone || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Email</dt>
                <dd className="text-sm text-gray-900">{restaurant.email || '-'}</dd>
              </div>
            </dl>
          </div>

          {/* Credentials Status */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Portal Access</h2>
            <p className="text-sm text-gray-600 mb-4">
              {restaurant.hasCredentials
                ? 'This restaurant has portal login credentials configured.'
                : 'No credentials set. The restaurant cannot access their portal.'}
            </p>
            <Link
              href={`/admin/restaurants/${restaurant.id}/credentials`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm"
            >
              <Key className="w-4 h-4" />
              {restaurant.hasCredentials ? 'Manage Credentials' : 'Create Credentials'}
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
