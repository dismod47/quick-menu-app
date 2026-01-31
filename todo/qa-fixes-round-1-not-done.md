# QA Fixes - Round 1

Fixes from manual QA testing. Bugs first, then UX improvements.

---

## BUGS (Broken Functionality)

### 1. Banner Upload Not Working
**Location:** Menu editor (admin + restaurant portal)
**Issue:** Clicking upload area does nothing
**Fix:** Implement click + drag-and-drop support. Click opens file picker, drag-drop also works.

### 2. Category Creation Broken
**Location:** Menu editor
**Issue:** Enter name, press Enter, card disappears but category not created
**Fix:** On Enter/submit: create category, close the input card, auto-scroll to the new category ready for adding items.

### 3. Credentials Shown Before Generating
**Location:** `/admin/restaurants/{id}/credentials`
**Issue:** Password already visible on first visit before clicking Generate
**Fix:** Show "No credentials yet" with Generate button. Password only appears AFTER clicking Generate. Make it clear this is the only time they'll see it.

---

## UX Improvements

### 4. Restaurant Create Redirect
**Location:** `/admin/restaurants/new`
**Issue:** After creating restaurant, goes straight to menu editor
**Fix:** Redirect to admin dashboard instead. New restaurant visible in list. User navigates to menu editor when ready.

### 5. Static Description Not Editable
**Location:** Menu editor, under restaurant name
**Issue:** "Fresh ingredients, crafted with care" is hardcoded, can't edit
**Fix:** Make it inline editable like other fields. If empty, show placeholder or hide.

### 6. Inline Edit Enter Key
**Location:** Menu editor (address, phone, description fields)
**Issue:** Pressing Enter adds newline instead of saving
**Fix:** Enter key should save AND exit edit mode. Blur should also save (keep that).

### 7. Operating Hours Copy Buttons
**Location:** Menu editor, operating hours section
**Issue:** "Copy Mon to All", "Copy Mon to Weekdays", "Copy Sat to Weekend" buttons are confusing
**Fix:** Remove all three buttons entirely.

### 8. Cart Auto-Opens on Add
**Location:** Customer menu page
**Issue:** Cart drawer slides open every time item added
**Fix:** Don't auto-open drawer. Show toast notification "Added to cart" instead. Cart icon badge updates.

### 9. Add to Cart Button After Adding
**Location:** Customer menu page, menu item cards
**Issue:** "Add to Cart" button stays same after adding item
**Fix:** Replace with inline quantity controls (- / qty / +) once item is in cart. User can adjust without opening cart.

### 10. Order Confirmation Button
**Location:** `/{slug}/order/{orderNumber}`
**Issue:** Only shows "Place Another Order" button
**Fix:** Replace with "Back to Menu" button. Placing another order = going back to menu anyway.

### 11. Restaurant Portal Navigation Tiles
**Location:** `/restaurant`
**Issue:** Current tiles with colors don't look professional
**Fix:** Horizontal cards in a vertical column. Each card: icon on left, title, and count on right (e.g., "Orders" with "3 active", "History" with "142 total").

### 12. Admin Dashboard Cards
**Location:** `/admin/dashboard`
**Issue:** Style doesn't match new restaurant portal
**Fix:** Make horizontal cards matching the restaurant portal style. Consistent look across admin and restaurant views.

### 13. Restaurant Orders Tabs
**Location:** `/restaurant/orders`
**Issue:** Only shows today's orders in flat list
**Fix:** Add two tabs: "Today's Orders" and "Yesterday's Orders". Quick access without going to full history.

### 14. Store Hours on Orders Page
**Location:** `/restaurant/orders`
**Issue:** No visibility into today's operating hours
**Fix:** Show today's hours at top of page (e.g., "Open today: 11:00 AM - 9:00 PM").

### 15. Out-of-Stock Error Message
**Location:** Checkout validation
**Issue:** Shows duplicate "Pot stickers is out of stock" for same item with different customizations
**Fix:** Show customization details: "Pot stickers (Steamed) is out of stock" and "Pot stickers (Fried) is out of stock" as separate messages.

---

## Summary

| Type | Count |
|------|-------|
| Bugs | 3 |
| UX Improvements | 12 |
| **Total** | **15** |
