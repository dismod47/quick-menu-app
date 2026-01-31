'use client'

import { useMemo } from 'react'

interface PickupTimeSelectProps {
  value: string
  onChange: (value: string) => void
  error?: string
  leadTimeMinutes?: number
}

function roundToNext5Minutes(date: Date): Date {
  const ms = 1000 * 60 * 5 // 5 minutes in ms
  return new Date(Math.ceil(date.getTime() / ms) * ms)
}

function formatTimeOption(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

export default function PickupTimeSelect({ value, onChange, error, leadTimeMinutes = 15 }: PickupTimeSelectProps) {
  const options = useMemo(() => {
    const now = new Date()
    const rounded = roundToNext5Minutes(now)

    // Generate options based on lead time
    // If lead time is 0, start from 15 minutes (ASAP)
    // Otherwise, start from lead time
    const minTime = leadTimeMinutes === 0 ? 15 : leadTimeMinutes
    const intervals = [
      minTime,
      Math.max(minTime + 15, 30),
      Math.max(minTime + 30, 45),
      Math.max(minTime + 45, 60)
    ].filter((v, i, arr) => arr.indexOf(v) === i) // Remove duplicates

    return intervals.map(minutes => {
      const time = new Date(rounded.getTime() + minutes * 60 * 1000)
      return {
        value: time.toISOString(),
        label: formatTimeOption(time),
        minutes
      }
    })
  }, [leadTimeMinutes])

  return (
    <div>
      <label htmlFor="pickupTime" className="block text-sm font-medium text-gray-700 mb-2">
        Pickup Time <span className="text-red-500">*</span>
      </label>
      <select
        id="pickupTime"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
      >
        <option value="">Select a pickup time</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label} (~{option.minutes} min)
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      {leadTimeMinutes > 0 && (
        <p className="mt-1 text-xs text-gray-500">
          Earliest pickup: {leadTimeMinutes} minutes from order
        </p>
      )}
    </div>
  )
}
