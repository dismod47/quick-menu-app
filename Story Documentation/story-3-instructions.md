# Story 3 Instructions: Create Restaurant & Menu Builder

## What This Story Should Contain

Implement the restaurant creation workflow and menu builder interface for admin users. Create a form at `/admin/restaurants/new` where admin can input restaurant name and generate a unique URL slug. After restaurant creation, redirect to menu builder at `/admin/restaurants/[id]/menu` where admin can add menu items with name, price, and image upload (store images locally in public folder). Include form validation and ability to add multiple menu items. For MVP, keep it simple with just essential fields. This completes the admin's ability to fully onboard a new restaurant with a working menu.

## Key Deliverables
- Create restaurant form with slug generation
- Menu builder UI with add/edit/delete items
- Local image upload and storage in public folder
- Database persistence for restaurants and menu items
- Success/error feedback messages
- Redirect flow after restaurant creation
