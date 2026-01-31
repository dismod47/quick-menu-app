'use client'

import { useState, useEffect } from 'react'
import { Clock } from 'lucide-react'
import { getOpenStatus, getTodayHours, type OpenStatus } from '@/lib/hours'

interface OperatingHoursIndicatorProps {
  hours: Record<string, string> | null
}

export default function OperatingHoursIndicator({ hours }: OperatingHoursIndicatorProps) {
  const [status, setStatus] = useState<OpenStatus>(() => getOpenStatus(hours))
  const [todayHours, setTodayHours] = useState<string | null>(() => getTodayHours(hours))

  useEffect(() => {
    setStatus(getOpenStatus(hours))
    setTodayHours(getTodayHours(hours))

    // Update every minute to keep status accurate
    const interval = setInterval(() => {
      setStatus(getOpenStatus(hours))
      setTodayHours(getTodayHours(hours))
    }, 60000)

    return () => clearInterval(interval)
  }, [hours])

  if (!hours || Object.keys(hours).length === 0) {
    return null
  }

  const isOpen = status.isOpen

  return (
    <div
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
        isOpen ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-700'
      }`}
    >
      <Clock className="w-4 h-4" />
      {isOpen ? (
        <span className="text-sm font-medium">
          Open today: {todayHours}
        </span>
      ) : (
        <span className="text-sm font-medium">
          {status.contextText}
        </span>
      )}
    </div>
  )
}
