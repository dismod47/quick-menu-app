'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { DashboardSidebar } from '@/components/dashboard'
import { LayoutDashboard, Store, ClipboardList, BarChart3, FileText, Settings, X, Plus, Save, Loader2 } from 'lucide-react'

interface SettingsClientProps {
  initialCommission: number
  initialEmails: string[]
  username: string
}

export default function SettingsClient({
  initialCommission,
  initialEmails,
  username
}: SettingsClientProps) {
  const [commission, setCommission] = useState(initialCommission.toString())
  const [emails, setEmails] = useState<string[]>(initialEmails)
  const [newEmail, setNewEmail] = useState('')
  const [saving, setSaving] = useState(false)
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

  const handleAddEmail = () => {
    const email = newEmail.trim().toLowerCase()
    if (!email) return

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setMessage({ type: 'error', text: 'Invalid email format' })
      return
    }

    if (emails.includes(email)) {
      setMessage({ type: 'error', text: 'Email already in list' })
      return
    }

    setEmails([...emails, email])
    setNewEmail('')
    setMessage(null)
  }

  const handleRemoveEmail = (emailToRemove: string) => {
    setEmails(emails.filter(e => e !== emailToRemove))
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)

    try {
      const commissionValue = parseFloat(commission)
      if (isNaN(commissionValue) || commissionValue < 0 || commissionValue > 100) {
        setMessage({ type: 'error', text: 'Commission must be between 0 and 100' })
        setSaving(false)
        return
      }

      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commission_percent: commissionValue,
          admin_emails: emails
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save settings')
      }

      setMessage({ type: 'success', text: 'Settings saved successfully' })
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to save settings' })
    } finally {
      setSaving(false)
    }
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
        <div className="max-w-3xl">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">Platform Settings</h1>
            <p className="text-gray-600">Configure global platform settings and admin access.</p>
          </div>

          {/* Message */}
          {message && (
            <div className={`mb-6 p-4 rounded-lg ${
              message.type === 'success' ? 'bg-gray-100 text-gray-800' : 'bg-red-50 text-red-800'
            }`}>
              {message.text}
            </div>
          )}

          {/* Commission Settings */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Commission Settings</h2>
            <p className="text-sm text-gray-600 mb-4">
              Set the default platform commission percentage. This rate applies to new restaurants and can be overridden per-restaurant.
            </p>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="number"
                  value={commission}
                  onChange={(e) => setCommission(e.target.value)}
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-32 pr-8 pl-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">%</span>
              </div>
              <span className="text-sm text-gray-500">platform commission on each order</span>
            </div>
          </div>

          {/* Admin Email Whitelist */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Admin Email Whitelist</h2>
            <p className="text-sm text-gray-600 mb-4">
              Add email addresses that can sign in as admin using Google OAuth. Only whitelisted emails will have admin access.
            </p>

            {/* Email List */}
            {emails.length > 0 && (
              <div className="mb-4 space-y-2">
                {emails.map((email) => (
                  <div key={email} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">{email}</span>
                    <button
                      onClick={() => handleRemoveEmail(email)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Email */}
            <div className="flex gap-2">
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="admin@example.com"
                onKeyDown={(e) => e.key === 'Enter' && handleAddEmail()}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
              <button
                onClick={handleAddEmail}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>

          {/* Google OAuth Notice */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-6 mb-6">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Google OAuth Setup</h3>
            <p className="text-sm text-gray-600 mb-3">
              To enable Google sign-in, add these environment variables:
            </p>
            <div className="bg-white p-3 rounded-lg border border-gray-200 font-mono text-xs text-gray-700">
              <div>GOOGLE_CLIENT_ID=your_client_id</div>
              <div>GOOGLE_CLIENT_SECRET=your_client_secret</div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Get credentials from <span className="font-medium">Google Cloud Console &gt; APIs &amp; Services &gt; Credentials</span>
            </p>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white rounded-lg text-sm transition-colors"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Settings
          </button>
        </div>
      </main>
    </div>
  )
}
