# QA Round 1 UX Improvements Reference

## Item 4: Restaurant Create Redirect
**File:** `app/admin/restaurants/new/page.tsx`

Changed redirect after restaurant creation from menu editor to admin dashboard.
- Line 59: `router.push('/admin/dashboard')` (was `/admin/restaurants/${data.id}/menu`)
- Line 193: Updated help text accordingly

---

## Item 5: Editable Description in Banner
**File:** `components/admin/menu-editor/BannerSection.tsx`

Added editable description below restaurant name when banner image exists.
- Added `onUpdateDescription` prop to interface (line 10)
- When banner exists, shows InlineEditableText for description (lines 125-134)
- When no banner, shows upload hint (existing behavior)

**Parent updates:**
- `components/admin/menu-editor/MenuEditorCanvas.tsx` line 1240
- `app/restaurant/menu/RestaurantMenuEditor.tsx` line 871

---

## Item 6: Enter Key Saves in Multiline
**File:** `components/admin/menu-editor/InlineEditableText.tsx`

Enter now saves in both single-line and multiline fields. Shift+Enter adds newline in multiline.
- Lines 58-70: Updated `handleKeyDown` logic

---

## Item 7: Removed Copy Hours Buttons
**File:** `components/admin/menu-editor/RestaurantInfoSection.tsx`

Removed "Copy Mon to All", "Copy Mon to Weekdays", "Copy Sat to Weekend" buttons.
- Removed WEEKDAYS and WEEKEND constants
- Removed copyToAllDays, copyToWeekdays, copyToWeekend functions
- Simplified hours section header (lines 209-216)

---

## Item 8: Toast Instead of Auto-Open Cart
**Files:**
- `components/cart/CartContext.tsx` - Added toast state and functions
- `components/cart/Toast.tsx` - New component
- `components/cart/index.ts` - Export Toast
- `app/[slug]/layout.tsx` - Added Toast to layout
- `components/cart/AddToCartModal.tsx` - Replaced openCart with showToast
- `components/menu/MenuSection.tsx` - Replaced openCart with showToast

Cart no longer auto-opens when adding items. Shows "Added to cart" toast notification.

---

## Item 9: Quantity Controls for Items in Cart
**File:** `components/menu/MenuSection.tsx`

For items without customizations that are already in cart, shows inline quantity controls (-/qty/+) instead of "Add to Cart" button.
- Added `getCartItemInfo` helper (lines 70-81)
- Added `showQtyControls` logic (line 226)
- Replaced button with conditional rendering (lines 305-360)

Items with customizations still show "Add to Cart" which opens customization modal.
