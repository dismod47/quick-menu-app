# Improve Hours Input UX

## Priority: Must Have

## Problem
Currently, operating hours require typing the full string manually (e.g., "9:00 AM - 9:00 PM"). This is tedious and error-prone, especially when onboarding multiple restaurants.

## Current Behavior
- `RestaurantInfoSection.tsx` has a grid for each day of the week
- Each day has a text input field
- User must type exact format like "9:00 AM - 9:00 PM"
- No validation, no time pickers

## Expected Behavior
- Time picker dropdowns for open and close times
- Preset options for common patterns (e.g., "Closed", "24 Hours")
- "Copy to all days" or "Copy to weekdays" convenience buttons
- Clean display format auto-generated from selections

## Technical Details

### Files to Modify
- `components/admin/menu-editor/RestaurantInfoSection.tsx`

### Database Schema (no changes needed)
```
Restaurant.hours: Json?  // { monday: "9:00 AM - 9:00 PM", tuesday: "...", ... }
```

### Implementation Approach

**Option A: Time Picker Dropdowns (Recommended)**
```tsx
// For each day, show:
// [Open Time Dropdown] to [Close Time Dropdown] | [Closed Toggle]

const timeOptions = [
  '6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM', '8:30 AM',
  '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
  '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
  '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM',
  '9:00 PM', '9:30 PM', '10:00 PM', '10:30 PM', '11:00 PM', '11:30 PM',
  '12:00 AM'
]
```

**Data Structure for UI State**
```typescript
interface DayHours {
  isOpen: boolean
  openTime: string   // "9:00 AM"
  closeTime: string  // "9:00 PM"
}

// Parse from string: "9:00 AM - 9:00 PM" -> { isOpen: true, openTime: "9:00 AM", closeTime: "9:00 PM" }
// Parse from string: "Closed" -> { isOpen: false, openTime: "", closeTime: "" }
```

**Convenience Features**
```tsx
// Button: "Copy to all days"
// Button: "Copy to weekdays" (Mon-Fri)
// Button: "Copy to weekend" (Sat-Sun)
// Toggle: "Same hours every day" -> shows single row that applies to all
```

### UI Layout Suggestion
```
Operating Hours
─────────────────────────────────────────────────────
[Same hours every day toggle]

Monday    [▼ 9:00 AM] to [▼ 9:00 PM]  [ ] Closed
Tuesday   [▼ 9:00 AM] to [▼ 9:00 PM]  [ ] Closed
Wednesday [▼ 9:00 AM] to [▼ 9:00 PM]  [ ] Closed
Thursday  [▼ 9:00 AM] to [▼ 9:00 PM]  [ ] Closed
Friday    [▼ 9:00 AM] to [▼ 10:00 PM] [ ] Closed
Saturday  [▼ 10:00 AM] to [▼ 10:00 PM] [ ] Closed
Sunday    [ ] Closed

[Copy Mon-Fri to Weekend]
─────────────────────────────────────────────────────
```

### Save Format
Continue saving as the same JSON format for backward compatibility:
```json
{
  "monday": "9:00 AM - 9:00 PM",
  "tuesday": "9:00 AM - 9:00 PM",
  "wednesday": "9:00 AM - 9:00 PM",
  "thursday": "9:00 AM - 9:00 PM",
  "friday": "9:00 AM - 10:00 PM",
  "saturday": "10:00 AM - 10:00 PM",
  "sunday": "Closed"
}
```

### Parsing Existing Data
Need to handle existing string format when loading:
```typescript
function parseHoursString(str: string): DayHours {
  if (!str || str.toLowerCase() === 'closed') {
    return { isOpen: false, openTime: '', closeTime: '' }
  }
  const match = str.match(/^(.+?)\s*-\s*(.+)$/)
  if (match) {
    return { isOpen: true, openTime: match[1].trim(), closeTime: match[2].trim() }
  }
  return { isOpen: true, openTime: str, closeTime: '' }
}
```

## Acceptance Criteria
- [ ] Each day shows time picker dropdowns (not text input)
- [ ] "Closed" toggle/checkbox for each day
- [ ] Selecting times auto-formats the display
- [ ] "Copy to all days" button works
- [ ] Existing hours data loads correctly into new UI
- [ ] Saves in same JSON format (backward compatible)
- [ ] Live menu displays hours correctly after saving
