# Story 8 Instructions: Customer Checkout Form & Order Creation

## What This Story Should Contain

Create the checkout flow where customers enter their delivery information and place orders (without payment for now - payment comes in next story). Build checkout page at `/[restaurant-slug]/checkout` with form fields for customer name, phone, and delivery address. Add simple cart state showing selected menu item with quantity and total price. Create API endpoint at `/api/orders` to save order to database with customer info, restaurant_id, menu items, and timestamp. After successful order creation, redirect to confirmation page. This story handles the order data flow but leaves payment integration for the next story to keep concerns separated.

## Key Deliverables
- Checkout form at `/[restaurant-slug]/checkout`
- Form validation for name, phone, address
- Simple cart display with item and total
- POST `/api/orders` endpoint to create order
- Order saved to database with all required fields
- Redirect to confirmation page after order creation
