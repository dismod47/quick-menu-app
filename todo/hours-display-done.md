# Hours Display - Implementation Spec

## Overview

Add an Open/Closed status indicator with hours display to the public menu page (`app/[slug]/page.tsx`). This feature shows customers at a glance whether the restaurant is currently open, with expandable full-week hours.

---

## Primary Display: Open/Closed Badge

### Location
- In the hero section, grouped with address and phone
- Same row or directly below the address/phone cluster

### Visual Design

**Open State:**
```
🟢 Open · Until 9:00 PM ▾
```
- Green dot or badge (`bg-green-500`)
- "Open" text in green (`text-green-600`)
- Dot separator
- Context text in lighter color (`text-white/80` in hero)
- Chevron indicating expandable

**Closed State:**
```
🔴 Closed · Opens at 11:00 AM ▾
```
- Red/gray dot or badge (`bg-red-500` or `bg-gray-400`)
- "Closed" text (`text-red-400` or `text-gray-400`)
- Context shows when they open next

### Context Logic

| Current State | Context Text |
|---------------|--------------|
| Open now | "Until {closing time}" |
| Closed, opens later today | "Opens at {time}" |
| Closed, opens tomorrow | "Opens tomorrow at {time}" |
| Closed, opens another day | "Opens {day} at {time}" |
| Closed for multiple days | "Opens {day} at {time}" |

---

## Expanded Hours Dropdown

### Trigger
- Click/tap anywhere on the hours badge/text
- Chevron icon (▾) indicates expandable
- Add "See hours" or similar hover tooltip for discoverability

### Dropdown Design

```
┌─────────────────────────────┐
│  Monday      11:00AM - 9:00PM  │
│  Tuesday     11:00AM - 9:00PM  │
│  Wednesday   11:00AM - 9:00PM  │
│▶ Thursday    11:00AM - 9:00PM  │  ← Current day highlighted
│  Friday      11:00AM - 10:00PM │
│  Saturday    11:00AM - 10:00PM │
│  Sunday      Closed            │
└─────────────────────────────┘
```

### Dropdown Styling
- **Background**: `bg-white` with `shadow-xl rounded-lg`
- **Position**: Absolute, below the badge (or above if near bottom)
- **Width**: Auto-fit content, min-width ~250px
- **Padding**: `p-4`
- **Animation**: Fade + slight slide (150ms)

### Current Day Highlight
- Left accent bar or arrow indicator (▶)
- Slightly bolder text (`font-semibold`)
- Subtle background highlight (`bg-orange-50`)

### Day/Hours Layout
- Two columns: Day name (left-aligned) | Hours (right-aligned)
- Consistent spacing with `justify-between`
- Day names: Full names (Monday, not Mon)

---

## Hours Parsing Logic

### Data Structure
The `hours` field is JSON:
```typescript
interface Hours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

// Example:
{
  "monday": "11:00AM - 9:00PM",
  "tuesday": "11:00AM - 9:00PM",
  "wednesday": "Closed",
  "thursday": "11:00AM - 2:00PM, 5:00PM - 10:00PM",
  // ...
}
```

### Parsing Requirements

**Time format normalization:**
- Accept: "9AM", "9:00AM", "9:00 AM", "09:00"
- Normalize for display: "9:00 AM" (consistent format)

**Closed detection:**
- Check for "Closed", "closed", "CLOSED"
- Also handle empty string as closed

**Multiple time ranges:**
- Split on comma: "11:00AM - 2:00PM, 5:00PM - 10:00PM"
- Check if current time falls within ANY range
- Display as-is in dropdown

### Open/Closed Calculation

```typescript
function isCurrentlyOpen(hours: Hours): {
  isOpen: boolean;
  currentRange: string | null;
  nextOpenTime: { day: string; time: string } | null;
} {
  const now = new Date();
  const currentDay = now.toLocaleDateString('en-US', { weekday: 'lowercase' });
  const todayHours = hours[currentDay];

  if (!todayHours || todayHours.toLowerCase() === 'closed') {
    return {
      isOpen: false,
      currentRange: null,
      nextOpenTime: findNextOpenTime(hours, now)
    };
  }

  const ranges = parseTimeRanges(todayHours);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  for (const range of ranges) {
    if (currentMinutes >= range.start && currentMinutes < range.end) {
      return {
        isOpen: true,
        currentRange: range.original,
        nextOpenTime: null
      };
    }
  }

  // Between ranges or before/after hours
  return {
    isOpen: false,
    currentRange: null,
    nextOpenTime: findNextOpenTime(hours, now)
  };
}
```

### Find Next Open Time

```typescript
function findNextOpenTime(hours: Hours, from: Date): { day: string; time: string } | null {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const currentDayIndex = from.getDay();
  const currentMinutes = from.getHours() * 60 + from.getMinutes();

  // Check remaining ranges today first
  const todayHours = hours[days[currentDayIndex]];
  if (todayHours && todayHours.toLowerCase() !== 'closed') {
    const ranges = parseTimeRanges(todayHours);
    for (const range of ranges) {
      if (range.start > currentMinutes) {
        return { day: 'today', time: formatTime(range.start) };
      }
    }
  }

  // Check subsequent days
  for (let i = 1; i <= 7; i++) {
    const dayIndex = (currentDayIndex + i) % 7;
    const dayName = days[dayIndex];
    const dayHours = hours[dayName];

    if (dayHours && dayHours.toLowerCase() !== 'closed') {
      const ranges = parseTimeRanges(dayHours);
      if (ranges.length > 0) {
        const dayLabel = i === 1 ? 'tomorrow' : capitalize(dayName);
        return { day: dayLabel, time: formatTime(ranges[0].start) };
      }
    }
  }

  return null; // No open hours found (shouldn't happen in practice)
}
```

---

## Empty State

- **If `hours` is null/undefined or empty object**: Don't render the hours element at all
- **If all days are "Closed"**: Show "Temporarily Closed" badge (gray) with no expand option

---

## Timezone Handling

- Use browser's local time (`new Date()`)
- Assume restaurant hours are in the customer's local timezone
- This works for the vast majority of cases (local restaurants serving local customers)

Future consideration: Add `timezone` field to Restaurant model for multi-timezone chains.

---

## Component Structure

```tsx
// components/menu/HoursDisplay.tsx

interface HoursDisplayProps {
  hours: Record<string, string> | null;
  className?: string;
}

export function HoursDisplay({ hours, className }: HoursDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const status = useOpenStatus(hours); // Custom hook for open/closed logic

  if (!hours || Object.keys(hours).length === 0) {
    return null;
  }

  return (
    <div className={cn("relative", className)}>
      {/* Badge */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
      >
        <span className={cn(
          "w-2 h-2 rounded-full",
          status.isOpen ? "bg-green-500" : "bg-red-500"
        )} />
        <span className={status.isOpen ? "text-green-400" : "text-gray-400"}>
          {status.isOpen ? "Open" : "Closed"}
        </span>
        <span className="text-white/70">·</span>
        <span className="text-white/70">{status.contextText}</span>
        <ChevronDownIcon className={cn(
          "w-4 h-4 text-white/50 transition-transform",
          isExpanded && "rotate-180"
        )} />
      </button>

      {/* Dropdown */}
      {isExpanded && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-xl p-4 min-w-[250px] z-50">
          <WeekHoursGrid hours={hours} />
        </div>
      )}
    </div>
  );
}
```

---

## Responsive Behavior

### Desktop
- Dropdown appears below badge
- Click outside to close
- Hover on badge shows pointer cursor

### Mobile
- Same dropdown behavior
- Ensure dropdown doesn't overflow screen edges
- Consider full-width dropdown on very small screens
- Tap outside to close

---

## Accessibility

- **Badge button**: Proper `<button>` element with `aria-expanded`
- **Dropdown**: `role="region"` with `aria-label="Store hours"`
- **Current day**: `aria-current="date"` on highlighted day
- **Keyboard**: Enter/Space toggles dropdown, Escape closes
- **Screen reader**: Announce open/closed status clearly

```tsx
<button
  aria-expanded={isExpanded}
  aria-haspopup="true"
  aria-label={`Store hours. Currently ${status.isOpen ? 'open' : 'closed'}. ${status.contextText}`}
>
```

---

## Edge Cases

| Case | Behavior |
|------|----------|
| No hours data | Don't render component |
| All days closed | Show "Temporarily Closed" (no expand) |
| Missing some days | Treat missing days as closed |
| Invalid time format | Skip that day, log warning |
| Overnight hours (e.g., "8PM - 2AM") | Handle wrap-around (advanced) |
| Multiple ranges with gap | Show "Closed · Opens at 5:00 PM" if between lunch and dinner |

### Overnight Hours (Future Enhancement)
For now, assume all ranges are within a single day. Overnight handling (e.g., bars open until 2AM) can be added later by checking if end time < start time.

---

## Implementation Checklist

- [ ] Create `HoursDisplay` component in `components/menu/`
- [ ] Implement `useOpenStatus` hook for open/closed calculation
- [ ] Create `parseTimeRanges` utility function
- [ ] Create `findNextOpenTime` utility function
- [ ] Style open/closed badge with colored dot
- [ ] Implement expandable dropdown with animation
- [ ] Create `WeekHoursGrid` sub-component for dropdown content
- [ ] Highlight current day in dropdown
- [ ] Handle click-outside to close dropdown
- [ ] Add to hero section in `app/[slug]/page.tsx`
- [ ] Test all context text scenarios (open, closed today, closed until tomorrow, etc.)
- [ ] Test with multiple time ranges (lunch/dinner split)
- [ ] Test empty/null hours (should not render)
- [ ] Test mobile dropdown positioning
- [ ] Verify accessibility attributes
