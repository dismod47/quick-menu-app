# Story 4 Instructions: Generate Restaurant Login Credentials

## What This Story Should Contain

Build the functionality for admin to create restaurant user accounts. Add a page or modal at `/admin/restaurants/[id]/credentials` where admin can generate a username and temporary password for a restaurant. Store the restaurant user in the database with role "restaurant" and link it to the specific restaurant_id. Display the generated credentials clearly so admin can copy and share them. Include ability to regenerate credentials if needed. This story completes the admin's onboarding workflow by allowing them to provide login access to restaurant owners.

## Key Deliverables
- Restaurant credential generation form
- Create restaurant user in database with hashed password
- Display generated username/password to admin
- Link restaurant user to specific restaurant (restaurant_id FK)
- Simple UI to regenerate credentials
- Success confirmation message
