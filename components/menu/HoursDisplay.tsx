'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { getOpenStatus, getOrderedDays, isClosed, DAYS, type OpenStatus, type DayName } from '@/lib/hours';

interface HoursDisplayProps {
  hours: Record<string, string> | null;
  className?: string;
}

/**
 * Hook that calculates and updates open/closed status
 * Re-calculates every minute to stay accurate
 */
function useOpenStatus(hours: Record<string, string> | null): OpenStatus {
  const [status, setStatus] = useState<OpenStatus>(() => getOpenStatus(hours));

  useEffect(() => {
    // Update immediately when hours change
    setStatus(getOpenStatus(hours));

    // Update every minute
    const interval = setInterval(() => {
      setStatus(getOpenStatus(hours));
    }, 60000);

    return () => clearInterval(interval);
  }, [hours]);

  return status;
}

/**
 * WeekHoursGrid - Displays all days with hours, highlighting current day
 */
function WeekHoursGrid({ hours }: { hours: Record<string, string> }) {
  const today = DAYS[new Date().getDay()];
  const orderedDays = getOrderedDays('monday');

  return (
    <div className="space-y-2" role="region" aria-label="Store hours">
      {orderedDays.map((day) => {
        const isToday = day === today;
        const dayHours = hours[day];
        const closed = isClosed(dayHours);

        return (
          <div
            key={day}
            className={`flex items-center justify-between py-1.5 px-2 rounded ${
              isToday ? 'bg-orange-50' : ''
            }`}
            aria-current={isToday ? 'date' : undefined}
          >
            <div className="flex items-center gap-2">
              {isToday && (
                <span className="text-orange-500 text-sm" aria-hidden="true">
                  &#9654;
                </span>
              )}
              <span
                className={`capitalize ${
                  isToday ? 'font-semibold text-gray-900' : 'text-gray-600'
                }`}
              >
                {day}
              </span>
            </div>
            <span
              className={`${
                closed
                  ? 'text-gray-400'
                  : isToday
                  ? 'font-semibold text-gray-900'
                  : 'text-gray-600'
              }`}
            >
              {closed ? 'Closed' : dayHours}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Chevron icon component
 */
function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );
}

/**
 * HoursDisplay - Shows open/closed status with expandable hours dropdown
 */
export function HoursDisplay({ hours, className = '' }: HoursDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const status = useOpenStatus(hours);

  // Check if all days are closed (temporarily closed state)
  const allClosed = hours
    ? DAYS.every((day) => isClosed(hours[day]))
    : true;

  // Handle click outside to close dropdown
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(event.target as Node)
    ) {
      setIsExpanded(false);
    }
  }, []);

  // Handle escape key to close dropdown
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsExpanded(false);
    }
  }, []);

  useEffect(() => {
    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExpanded, handleClickOutside, handleKeyDown]);

  // Don't render if no hours data
  if (!hours || Object.keys(hours).length === 0) {
    return null;
  }

  // Temporarily closed state - no expand option
  if (allClosed) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="w-2 h-2 rounded-full bg-gray-400" aria-hidden="true" />
        <span className="text-gray-400">Temporarily Closed</span>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Badge Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
        aria-expanded={isExpanded}
        aria-haspopup="true"
        aria-label={`Store hours. Currently ${status.isOpen ? 'open' : 'closed'}. ${status.contextText}`}
        title="See hours"
      >
        <span
          className={`w-2 h-2 rounded-full ${
            status.isOpen ? 'bg-green-500' : 'bg-red-500'
          }`}
          aria-hidden="true"
        />
        <span className={status.isOpen ? 'text-green-400' : 'text-gray-400'}>
          {status.isOpen ? 'Open' : 'Closed'}
        </span>
        <span className="text-white/70" aria-hidden="true">
          ·
        </span>
        <span className="text-white/70">{status.contextText}</span>
        <ChevronDownIcon
          className={`w-4 h-4 text-white/50 transition-transform duration-150 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown */}
      <div
        className={`absolute top-full left-0 mt-2 bg-white rounded-lg shadow-xl p-4 min-w-[280px] z-50 transition-all duration-150 ${
          isExpanded
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <WeekHoursGrid hours={hours} />
      </div>
    </div>
  );
}

export default HoursDisplay;
