# Add Highlights Section to Menu Editor

## Priority: Must Have

## Problem
The live menu page (`/[slug]`) displays a "Menu Highlights" section with featured items, but the menu editor has no UI to manage which items are highlighted. The components exist but are not wired into the editor.

## Current State
- `HighlightsSection.tsx` component exists and is fully built
- `HighlightPickerModal.tsx` component exists and is fully built
- `Restaurant.highlight_item_ids` field exists in database (Json, array of item IDs)
- Live menu correctly displays highlights
- **Editor does NOT import or render these components**

## Expected Behavior
1. Editor shows Highlights section between Restaurant Info and "Our Menu" header
2. User can click "Add Highlights" to open picker modal
3. Picker shows all menu items grouped by category with checkboxes
4. Selected items appear in horizontal scroll row
5. User can remove individual highlights with X button
6. Changes auto-save to database

## Technical Details

### Files to Modify
- `components/admin/menu-editor/MenuEditorCanvas.tsx`

### Existing Components (no changes needed)
- `components/admin/menu-editor/HighlightsSection.tsx`
- `components/admin/menu-editor/HighlightPickerModal.tsx`

### Implementation Steps

**1. Add Import (around line 29)**
```typescript
import HighlightsSection from './HighlightsSection'
```

**2. Parse highlight IDs from restaurant state**
The `restaurant` state already contains `highlight_item_ids`. May need to parse if stored as JSON string:
```typescript
const highlightIds = useMemo(() => {
  if (!restaurant?.highlight_item_ids) return []
  if (typeof restaurant.highlight_item_ids === 'string') {
    try {
      return JSON.parse(restaurant.highlight_item_ids)
    } catch {
      return []
    }
  }
  return restaurant.highlight_item_ids
}, [restaurant?.highlight_item_ids])
```

**3. Add Handler (near other handlers, ~line 300)**
```typescript
const handleUpdateHighlights = (ids: number[]) => {
  saveRestaurant({ highlight_item_ids: ids })
}
```

**4. Render Component (after RestaurantInfoSection, before "Our Menu" header, ~line 855)**
```tsx
{/* Highlights Section */}
<HighlightsSection
  allItems={menuItems}
  highlightIds={highlightIds}
  onUpdateHighlights={handleUpdateHighlights}
  onEditItem={handleEditItem}
/>
```

### HighlightsSection Props Reference
```typescript
interface HighlightsSectionProps {
  allItems: MenuItem[]           // All menu items to choose from
  highlightIds: number[]         // Currently selected highlight IDs
  onUpdateHighlights: (ids: number[]) => void  // Save handler
  onEditItem: (item: MenuItem) => void         // Open item edit panel
}
```

## Acceptance Criteria
- [ ] Highlights section appears in editor between Info and Categories
- [ ] "Add Highlights" button opens picker modal
- [ ] Picker shows all items grouped by category
- [ ] Can select/deselect items with checkboxes
- [ ] Selected items appear in horizontal scroll row
- [ ] X button removes item from highlights
- [ ] Changes save automatically (check save indicator)
- [ ] Highlights appear on live menu page after saving
- [ ] Empty state shows when no highlights selected
