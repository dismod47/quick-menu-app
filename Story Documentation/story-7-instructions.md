# Story 7 Instructions: Customer Order Page & Menu Display

## What This Story Should Contain

Build the public-facing customer order page with dynamic routing. Create route at `/[restaurant-slug]` that loads the restaurant's menu based on URL slug. Display menu items with image, name, and price in a clean mobile-first layout. Include restaurant name/branding at the top. Add "Order Now" button for each menu item that leads to checkout flow. Handle invalid slugs with 404 page. This is the first customer-facing page and should be simple, fast-loading, and mobile-optimized. No authentication required - fully public page.

## Key Deliverables
- Dynamic route `/[restaurant-slug]` with slug validation
- Fetch and display menu items for specific restaurant
- Display menu item images from local storage
- Mobile-first responsive design
- "Order Now" button linking to checkout
- 404 handling for invalid restaurant slugs
