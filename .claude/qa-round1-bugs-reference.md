# QA Round 1 Bug Fixes Reference

## Bug #1: Banner Upload Click Support
**File:** `components/admin/menu-editor/BannerSection.tsx`

**Problem:** Clicking banner area did nothing - only drag-drop worked. Also had overlapping text.

**Fix:**
1. Added `handleClick` handler (lines 80-94) that triggers file picker on click
2. Excludes interactive elements (buttons, inputs, editable text) from click handling
3. Added `cursor-pointer` class to banner div
4. Replaced static "Fresh ingredients" tagline with upload hint when no banner exists (lines 117-125)
5. Hint shows: "Click anywhere or drag image to upload banner"

---

## Bug #2: Category Creation
**Files:**
- `components/admin/menu-editor/MenuEditorCanvas.tsx`
- `components/admin/menu-editor/CategorySection.tsx`

**Problem:** New category disappeared after Enter - two issues:
1. `categoryOrder` useMemo was filtering out empty categories (line 340)
2. `handleAddCategory` wasn't doing optimistic update before API call

**Fix:**
1. **categoryOrder useMemo (line 322-346):** Removed the filter `existingCategories.includes(cat)` - empty categories are now preserved in the order
2. **handleAddCategory (line 850-882):**
   - Optimistic update: `setRestaurant` called immediately to update `category_order`
   - Generate stable ID before closing dialog
   - Auto-scroll to new category after render (100ms delay)
3. **CategorySection.tsx (lines 116-117):** Added `data-category-name` and `data-category-id` attributes for scroll targeting

---

## Bug #3: Credentials Pre-Generation
**File:** `app/admin/restaurants/[id]/credentials/page.tsx`

**Problem:** Password shown on page load before user clicked Generate.

**Fix:**
1. `fetchRestaurantData` (lines 60-67): No longer auto-generates password for 404 response
2. UI shows "No Credentials Yet" state with Generate button
3. Password field only appears after clicking Generate
4. Warning text emphasizes this is the only time to see the password
