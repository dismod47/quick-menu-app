# Fix Item Reordering Bug

## Priority: Must Have

## Problem
When dragging menu items to reorder them within a category, the drag preview works correctly but the new order does not persist. Items snap back to their original positions.

## Current Behavior
1. User drags an item within a category
2. Visual preview shows the item moving to new position
3. On drop, item returns to original position
4. Database `sort_order` field is not updated

## Expected Behavior
1. User drags an item within a category
2. Visual preview shows the item moving to new position
3. On drop, item stays in new position
4. Database `sort_order` field is updated for affected items
5. Save status indicator shows "Saving..." then "Saved"

## Technical Details

### Files to Investigate
- `components/admin/menu-editor/MenuEditorCanvas.tsx` - Main editor, handles DnD events
- `components/admin/menu-editor/CategorySection.tsx` - Category component with items

### Relevant Code Sections

**MenuEditorCanvas.tsx:**
- `handleItemDragEnd` (around line 425-453) - This function handles item drops but appears incomplete
- Look for the comment `// Handle reordering within same context (existing behavior)` followed by `// ... existing logic would go here`

**Database:**
- `MenuItem.sort_order` field exists (Int, default 0)
- Index exists: `@@index([restaurant_id, category, sort_order])`

**API Endpoint:**
- `PUT /api/admin/menu-items/[id]` - Already supports updating `sort_order`

### Implementation Approach

1. In `handleItemDragEnd`, detect when an item is dropped within the same category
2. Calculate new `sort_order` values for affected items
3. Update local state with new order
4. Batch update `sort_order` via API for all affected items
5. Show save status indicator

### Example Logic
```typescript
// When item dropped within same category
const oldIndex = categoryItems.findIndex(i => i.id === activeId)
const newIndex = categoryItems.findIndex(i => i.id === overId)

if (oldIndex !== newIndex) {
  const reordered = arrayMove(categoryItems, oldIndex, newIndex)

  // Update sort_order for all items in category
  const updates = reordered.map((item, index) => ({
    id: item.id,
    sort_order: index
  }))

  // Batch update to API
  await Promise.all(updates.map(u =>
    fetch(`/api/admin/menu-items/${u.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sort_order: u.sort_order })
    })
  ))
}
```

## Acceptance Criteria
- [ ] Dragging item within category persists new position
- [ ] Save indicator shows during/after reorder
- [ ] Page refresh maintains new order
- [ ] Cross-category drag still works (move item to different category)
- [ ] Undo works for reorder operations
