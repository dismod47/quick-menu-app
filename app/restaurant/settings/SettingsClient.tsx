'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { Save, Clock, Phone, Mail, MapPin, Bell, BellOff, Volume2, VolumeX, Pause, Play } from 'lucide-react'
import RestaurantSidebar from '@/components/dashboard/RestaurantSidebar'

interface SettingsClientProps {
  restaurantName: string
  username: string
  initialSettings: {
    name: string
    phone: string
    email: string
    address: string
    hours: Record<string, string>
    ordering_paused: boolean
    ordering_paused_message: string
    notification_sound: boolean
    notification_browser: boolean
    order_lead_time_minutes: number
  }
}

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const DAY_LABELS: Record<string, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday'
}

export default function SettingsClient({
  restaurantName,
  username,
  initialSettings
}: SettingsClientProps) {
  const [settings, setSettings] = useState(initialSettings)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleLogout = () => {
    signOut({ callbackUrl: '/restaurant/login' })
  }

  const handleSave = async () => {
    setSaving(true)
    setSaveMessage(null)

    try {
      const response = await fetch('/api/restaurant/info', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: settings.phone || null,
          email: settings.email || null,
          address: settings.address || null,
          hours: settings.hours,
          ordering_paused: settings.ordering_paused,
          ordering_paused_message: settings.ordering_paused_message || null,
          notification_sound: settings.notification_sound,
          notification_browser: settings.notification_browser,
          order_lead_time_minutes: settings.order_lead_time_minutes
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save settings')
      }

      setSaveMessage({ type: 'success', text: 'Settings saved successfully' })
      setTimeout(() => setSaveMessage(null), 3000)
    } catch (error) {
      setSaveMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to save' })
    } finally {
      setSaving(false)
    }
  }

  const updateHours = (day: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      hours: { ...prev.hours, [day]: value }
    }))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <RestaurantSidebar
        restaurantName={restaurantName}
        username={username}
        onLogout={handleLogout}
      />

      <main className="md:ml-64 min-h-screen p-4 md:p-8 pt-16 md:pt-8">
        <div className="max-w-3xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>

          {/* Save message */}
          {saveMessage && (
            <div className={`mb-4 p-3 rounded-lg ${
              saveMessage.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {saveMessage.text}
            </div>
          )}

          {/* Pause Ordering - Prominent at top */}
          <div className={`mb-6 p-6 rounded-xl border-2 ${
            settings.ordering_paused
              ? 'bg-orange-50 border-orange-300'
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${
                settings.ordering_paused ? 'bg-orange-100' : 'bg-gray-100'
              }`}>
                {settings.ordering_paused ? (
                  <Pause className="w-6 h-6 text-orange-600" />
                ) : (
                  <Play className="w-6 h-6 text-green-600" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {settings.ordering_paused ? 'Ordering Paused' : 'Accepting Orders'}
                  </h2>
                  <button
                    onClick={() => setSettings(prev => ({ ...prev, ordering_paused: !prev.ordering_paused }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.ordering_paused ? 'bg-orange-500' : 'bg-green-500'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.ordering_paused ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  {settings.ordering_paused
                    ? 'Customers cannot place new orders. Toggle to resume accepting orders.'
                    : 'You are currently accepting orders. Toggle to temporarily pause.'}
                </p>
                {settings.ordering_paused && (
                  <input
                    type="text"
                    value={settings.ordering_paused_message}
                    onChange={(e) => setSettings(prev => ({ ...prev, ordering_paused_message: e.target.value }))}
                    placeholder="Optional: Custom message for customers (e.g., 'Back in 30 minutes')"
                    className="w-full px-3 py-2 border border-orange-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <Phone className="w-4 h-4" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => setSettings(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="(555) 123-4567"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <Mail className="w-4 h-4" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="contact@restaurant.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <MapPin className="w-4 h-4" />
                  Address
                </label>
                <textarea
                  value={settings.address}
                  onChange={(e) => setSettings(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="123 Main Street, City, State 12345"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Business Hours */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Business Hours</h2>
            <div className="space-y-3">
              {DAYS.map(day => (
                <div key={day} className="flex items-center gap-4">
                  <div className="w-24 text-sm font-medium text-gray-700">{DAY_LABELS[day]}</div>
                  <input
                    type="text"
                    value={settings.hours[day] || ''}
                    onChange={(e) => updateHours(day, e.target.value)}
                    placeholder="9:00 AM - 9:00 PM or Closed"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Enter hours like &quot;9:00 AM - 9:00 PM&quot; or &quot;Closed&quot;
            </p>
          </div>

          {/* Order Lead Time */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Order Lead Time</h2>
                <p className="text-sm text-gray-600 mb-4">
                  Minimum preparation time before pickup. Customers will see the earliest available pickup time.
                </p>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="120"
                    step="5"
                    value={settings.order_lead_time_minutes}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      order_lead_time_minutes: parseInt(e.target.value)
                    }))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="w-24 text-center">
                    <span className="text-2xl font-semibold text-gray-900">
                      {settings.order_lead_time_minutes}
                    </span>
                    <span className="text-sm text-gray-500 ml-1">min</span>
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  {settings.order_lead_time_minutes === 0
                    ? 'ASAP orders allowed'
                    : `Earliest pickup: ${settings.order_lead_time_minutes} minutes from order time`}
                </p>
              </div>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Notification Preferences</h2>
            <div className="space-y-4">
              {/* Sound notifications */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  {settings.notification_sound ? (
                    <Volume2 className="w-5 h-5 text-blue-600" />
                  ) : (
                    <VolumeX className="w-5 h-5 text-gray-400" />
                  )}
                  <div>
                    <div className="font-medium text-gray-900">Sound Notifications</div>
                    <div className="text-sm text-gray-500">Play sound when new orders arrive</div>
                  </div>
                </div>
                <button
                  onClick={() => setSettings(prev => ({ ...prev, notification_sound: !prev.notification_sound }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.notification_sound ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.notification_sound ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              {/* Browser notifications */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  {settings.notification_browser ? (
                    <Bell className="w-5 h-5 text-blue-600" />
                  ) : (
                    <BellOff className="w-5 h-5 text-gray-400" />
                  )}
                  <div>
                    <div className="font-medium text-gray-900">Browser Notifications</div>
                    <div className="text-sm text-gray-500">Show desktop notifications for new orders</div>
                  </div>
                </div>
                <button
                  onClick={() => setSettings(prev => ({ ...prev, notification_browser: !prev.notification_browser }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.notification_browser ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.notification_browser ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
            <p className="mt-4 text-xs text-gray-500">
              These preferences sync across all your devices.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
