// Hours parsing and open/closed status utilities

export interface TimeRange {
  start: number; // minutes from midnight
  end: number;   // minutes from midnight
  original: string;
}

export interface OpenStatus {
  isOpen: boolean;
  currentRange: string | null;
  nextOpenTime: { day: string; time: string } | null;
  contextText: string;
}

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
type DayName = typeof DAYS[number];

/**
 * Parse a time string like "9AM", "9:00AM", "9:00 AM", "09:00" into minutes from midnight
 */
export function parseTime(timeStr: string): number | null {
  const cleaned = timeStr.trim().toUpperCase();

  // Handle 24-hour format: "09:00", "14:30"
  const match24 = cleaned.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const hours = parseInt(match24[1], 10);
    const minutes = parseInt(match24[2], 10);
    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
      return hours * 60 + minutes;
    }
  }

  // Handle 12-hour format: "9AM", "9:00AM", "9:00 AM", "11:30PM"
  const match12 = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/);
  if (match12) {
    let hours = parseInt(match12[1], 10);
    const minutes = match12[2] ? parseInt(match12[2], 10) : 0;
    const isPM = match12[3] === 'PM';

    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) {
      return null;
    }

    // Convert to 24-hour
    if (hours === 12) {
      hours = isPM ? 12 : 0;
    } else if (isPM) {
      hours += 12;
    }

    return hours * 60 + minutes;
  }

  return null;
}

/**
 * Format minutes from midnight back to display time like "9:00 AM"
 */
export function formatTime(minutes: number): string {
  const hours24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const isPM = hours24 >= 12;
  let hours12 = hours24 % 12;
  if (hours12 === 0) hours12 = 12;

  const minsStr = mins.toString().padStart(2, '0');
  return `${hours12}:${minsStr} ${isPM ? 'PM' : 'AM'}`;
}

/**
 * Parse a hours string like "11:00AM - 9:00PM" or "11:00AM - 2:00PM, 5:00PM - 10:00PM"
 * into an array of time ranges
 */
export function parseTimeRanges(hoursStr: string): TimeRange[] {
  if (!hoursStr || hoursStr.toLowerCase() === 'closed') {
    return [];
  }

  const ranges: TimeRange[] = [];
  const parts = hoursStr.split(',').map(s => s.trim());

  for (const part of parts) {
    // Split on " - " or "-"
    const rangeParts = part.split(/\s*-\s*/);
    if (rangeParts.length !== 2) continue;

    const start = parseTime(rangeParts[0]);
    const end = parseTime(rangeParts[1]);

    if (start !== null && end !== null) {
      ranges.push({ start, end, original: part });
    }
  }

  return ranges;
}

/**
 * Check if a day's hours string indicates closed
 */
export function isClosed(hoursStr: string | undefined | null): boolean {
  if (!hoursStr) return true;
  const cleaned = hoursStr.trim().toLowerCase();
  return cleaned === 'closed' || cleaned === '';
}

/**
 * Get the current day name in lowercase
 */
export function getCurrentDay(): DayName {
  return DAYS[new Date().getDay()];
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Find the next time the restaurant opens
 */
export function findNextOpenTime(
  hours: Record<string, string>,
  from: Date = new Date()
): { day: string; time: string } | null {
  const currentDayIndex = from.getDay();
  const currentMinutes = from.getHours() * 60 + from.getMinutes();

  // Check remaining ranges today first
  const todayHours = hours[DAYS[currentDayIndex]];
  if (todayHours && !isClosed(todayHours)) {
    const ranges = parseTimeRanges(todayHours);
    for (const range of ranges) {
      if (range.start > currentMinutes) {
        return { day: 'today', time: formatTime(range.start) };
      }
    }
  }

  // Check subsequent days (up to 7 days ahead)
  for (let i = 1; i <= 7; i++) {
    const dayIndex = (currentDayIndex + i) % 7;
    const dayName = DAYS[dayIndex];
    const dayHours = hours[dayName];

    if (dayHours && !isClosed(dayHours)) {
      const ranges = parseTimeRanges(dayHours);
      if (ranges.length > 0) {
        const dayLabel = i === 1 ? 'tomorrow' : capitalize(dayName);
        return { day: dayLabel, time: formatTime(ranges[0].start) };
      }
    }
  }

  return null;
}

/**
 * Calculate the current open/closed status
 */
export function getOpenStatus(hours: Record<string, string> | null | undefined): OpenStatus {
  // Default closed status
  const closedStatus: OpenStatus = {
    isOpen: false,
    currentRange: null,
    nextOpenTime: null,
    contextText: 'Hours unavailable'
  };

  if (!hours || Object.keys(hours).length === 0) {
    return closedStatus;
  }

  // Check if all days are closed
  const allClosed = DAYS.every(day => isClosed(hours[day]));
  if (allClosed) {
    return {
      isOpen: false,
      currentRange: null,
      nextOpenTime: null,
      contextText: 'Temporarily closed'
    };
  }

  const now = new Date();
  const currentDay = DAYS[now.getDay()];
  const todayHours = hours[currentDay];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Check if closed today
  if (isClosed(todayHours)) {
    const nextOpen = findNextOpenTime(hours, now);
    let contextText = 'Closed';
    if (nextOpen) {
      if (nextOpen.day === 'today') {
        contextText = `Opens at ${nextOpen.time}`;
      } else if (nextOpen.day === 'tomorrow') {
        contextText = `Opens tomorrow at ${nextOpen.time}`;
      } else {
        contextText = `Opens ${nextOpen.day} at ${nextOpen.time}`;
      }
    }
    return {
      isOpen: false,
      currentRange: null,
      nextOpenTime: nextOpen,
      contextText
    };
  }

  // Parse today's ranges and check if currently open
  const ranges = parseTimeRanges(todayHours);

  for (const range of ranges) {
    if (currentMinutes >= range.start && currentMinutes < range.end) {
      return {
        isOpen: true,
        currentRange: range.original,
        nextOpenTime: null,
        contextText: `Until ${formatTime(range.end)}`
      };
    }
  }

  // Not currently in any range - find next open time
  const nextOpen = findNextOpenTime(hours, now);
  let contextText = 'Closed';
  if (nextOpen) {
    if (nextOpen.day === 'today') {
      contextText = `Opens at ${nextOpen.time}`;
    } else if (nextOpen.day === 'tomorrow') {
      contextText = `Opens tomorrow at ${nextOpen.time}`;
    } else {
      contextText = `Opens ${nextOpen.day} at ${nextOpen.time}`;
    }
  }

  return {
    isOpen: false,
    currentRange: null,
    nextOpenTime: nextOpen,
    contextText
  };
}

/**
 * Get ordered days starting from a specific day (for display)
 */
export function getOrderedDays(startDay: DayName = 'monday'): DayName[] {
  const startIndex = DAYS.indexOf(startDay);
  return [...DAYS.slice(startIndex), ...DAYS.slice(0, startIndex)];
}

/**
 * Simple boolean check if restaurant is currently open
 */
export function isRestaurantOpen(hours: Record<string, string> | null | undefined): boolean {
  return getOpenStatus(hours).isOpen;
}

/**
 * Get today's hours string (e.g., "9:00 AM - 9:00 PM" or "Closed")
 */
export function getTodayHours(hours: Record<string, string> | null | undefined): string | null {
  if (!hours) return null;
  const currentDay = getCurrentDay();
  const todayHours = hours[currentDay];
  if (!todayHours || isClosed(todayHours)) {
    return 'Closed';
  }
  return todayHours;
}

/**
 * Get next opening time (alias for findNextOpenTime with simpler interface)
 */
export function getNextOpenTime(hours: Record<string, string> | null | undefined): { day: string; time: string } | null {
  if (!hours) return null;
  return findNextOpenTime(hours);
}

export { DAYS };
export type { DayName };
