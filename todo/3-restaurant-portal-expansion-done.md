# Restaurant Portal Expansion

## Portal Structure
Restaurant staff logs in at `/restaurant/login` and lands on a new home page with navigation.

### New Landing Page
Create `/restaurant/page.tsx` (or `/restaurant/home`) with three navigation tiles:
1. **Orders** - go to orders screen (real-time)
2. **Menu Editor** - edit restaurant menu
3. **History** - view past orders

Keep it simple. Just tiles/cards that link to each section.

## Menu Editor
Copy the admin menu editor functionality but lock it to the restaurant's own data.

### What Restaurant Can Do
- Add menu items
- Edit menu items (name, price, description, image, category)
- Delete menu items
- Manage customizations (add-ons, options, price deltas)
- Set item active/inactive
- Reorder items within categories
- Manage categories
- Set highlight items
- Upload images

### What Restaurant Cannot Do
- See or edit other restaurants
- Delete the restaurant itself
- Change restaurant slug

### Files to Reference
- `app/admin/restaurants/[id]/menu/page.tsx` - admin menu editor
- Reuse same components, just change the auth check and data source
- Restaurant gets their `restaurantId` from session

## Order History

### Location
`/restaurant/history`

### Features
- List all past orders (not just today)
- Default sort: newest first

### Filters
- Date range picker (from/to)
- Status filter (all, confirmed, ready, picked_up, cancelled)
- Search box (searches order number, customer name, phone)

### Each Order Shows
- Order number
- Date/time placed
- Customer name
- Phone
- Email
- Items
- Total
- Status
- Cancellation reason (if cancelled)

### Export
- "Export to CSV" button
- Exports filtered results
- Columns: order_number, date, customer_name, phone, email, items, total, status, pickup_time, special_instructions

## URL Structure
```
/restaurant/login     - login page (exists)
/restaurant           - new landing page with tiles
/restaurant/orders    - real-time orders (move from /restaurant/dashboard)
/restaurant/menu      - menu editor
/restaurant/history   - order history
```

## Auth
All `/restaurant/*` pages (except login) require:
- Logged in
- Role = "restaurant"
- Only see data for their `restaurant_id`
