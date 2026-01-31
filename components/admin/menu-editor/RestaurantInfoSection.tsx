'use client'

import { useState, useEffect } from 'react'
import InlineEditableText from './InlineEditableText'
import { Restaurant } from './types'

interface RestaurantInfoSectionProps {
  restaurant: Restaurant
  onUpdate: (field: keyof Restaurant, value: string | Record<string, string>) => void
}

interface DayHours {
  isOpen: boolean
  openTime: string
  closeTime: string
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

const TIME_OPTIONS = [
  '5:00 AM', '5:30 AM', '6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM',
  '8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
  '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM',
  '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM',
  '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM', '10:00 PM', '10:30 PM',
  '11:00 PM', '11:30 PM', '12:00 AM', '12:30 AM', '1:00 AM', '1:30 AM',
  '2:00 AM'
]

function parseHoursString(str: string | undefined): DayHours {
  if (!str || str.toLowerCase() === 'closed') {
    return { isOpen: false, openTime: '9:00 AM', closeTime: '9:00 PM' }
  }
  if (str.toLowerCase() === '24 hours') {
    return { isOpen: true, openTime: '12:00 AM', closeTime: '12:00 AM' }
  }
  const match = str.match(/^(.+?)\s*-\s*(.+)$/)
  if (match) {
    return { isOpen: true, openTime: match[1].trim(), closeTime: match[2].trim() }
  }
  return { isOpen: true, openTime: str.trim(), closeTime: '9:00 PM' }
}

function formatHoursString(dayHours: DayHours): string {
  if (!dayHours.isOpen) {
    return 'Closed'
  }
  if (dayHours.openTime === '12:00 AM' && dayHours.closeTime === '12:00 AM') {
    return '24 Hours'
  }
  return `${dayHours.openTime} - ${dayHours.closeTime}`
}

export default function RestaurantInfoSection({
  restaurant,
  onUpdate
}: RestaurantInfoSectionProps) {
  const hours = restaurant.hours || {}

  // Parse hours into structured format for UI
  const [dayHours, setDayHours] = useState<Record<string, DayHours>>(() => {
    const parsed: Record<string, DayHours> = {}
    DAYS.forEach(day => {
      parsed[day] = parseHoursString(hours[day])
    })
    return parsed
  })

  // Sync when restaurant.hours changes externally
  useEffect(() => {
    const parsed: Record<string, DayHours> = {}
    DAYS.forEach(day => {
      parsed[day] = parseHoursString(hours[day])
    })
    setDayHours(parsed)
  }, [restaurant.id])

  const updateDayHours = (day: string, update: Partial<DayHours>) => {
    const newDayHours = { ...dayHours[day], ...update }
    const newState = { ...dayHours, [day]: newDayHours }
    setDayHours(newState)

    // Save to parent in string format
    const newHours: Record<string, string> = {}
    DAYS.forEach(d => {
      newHours[d] = formatHoursString(newState[d])
    })
    onUpdate('hours', newHours)
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 border-b border-gray-200 pb-4">
        Restaurant Information
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Address */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600 uppercase tracking-wide flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Address
          </label>
          <InlineEditableText
            value={restaurant.address || ''}
            onSave={(value) => onUpdate('address', value)}
            placeholder="Enter address"
            className="text-lg text-gray-800"
            multiline
          />
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600 uppercase tracking-wide flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            Phone
          </label>
          <InlineEditableText
            value={restaurant.phone || ''}
            onSave={(value) => onUpdate('phone', value)}
            placeholder="Enter phone number"
            className="text-lg text-gray-800"
          />
        </div>

        {/* Description - Full width */}
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-gray-600 uppercase tracking-wide flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
            </svg>
            Description
          </label>
          <InlineEditableText
            value={restaurant.description || ''}
            onSave={(value) => onUpdate('description', value)}
            placeholder="Tell customers about your restaurant"
            className="text-lg text-gray-800"
            multiline
            maxLength={500}
          />
        </div>
      </div>

      {/* Hours */}
      <div className="space-y-4 pt-4 border-t border-gray-200">
        <label className="text-sm font-medium text-gray-600 uppercase tracking-wide flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Operating Hours
        </label>

        <div className="space-y-2">
          {DAYS.map((day) => {
            const dh = dayHours[day]
            return (
              <div
                key={day}
                className="flex items-center gap-3 bg-gray-50 rounded-lg p-3"
              >
                {/* Day label */}
                <div className="w-24 text-sm font-semibold text-gray-700">
                  {DAY_LABELS[day]}
                </div>

                {/* Time pickers */}
                <div className={`flex items-center gap-2 flex-1 ${!dh.isOpen ? 'opacity-40' : ''}`}>
                  <select
                    value={dh.openTime}
                    onChange={(e) => updateDayHours(day, { openTime: e.target.value })}
                    disabled={!dh.isOpen}
                    className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    {TIME_OPTIONS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>

                  <span className="text-gray-500 text-sm">to</span>

                  <select
                    value={dh.closeTime}
                    onChange={(e) => updateDayHours(day, { closeTime: e.target.value })}
                    disabled={!dh.isOpen}
                    className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    {TIME_OPTIONS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>

                {/* Closed checkbox */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={!dh.isOpen}
                    onChange={(e) => updateDayHours(day, { isOpen: !e.target.checked })}
                    className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-600">Closed</span>
                </label>
              </div>
            )
          })}
        </div>

        <p className="text-xs text-gray-500">
          Select open and close times using the dropdowns. Check &quot;Closed&quot; for days the restaurant is not open.
        </p>
      </div>
    </div>
  )
}
