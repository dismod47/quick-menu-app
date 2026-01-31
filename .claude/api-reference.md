# API Endpoints Reference

Complete API reference for the Restaurant Online Ordering project.

---

## Authentication

All admin endpoints require authentication via NextAuth session with `role: 'admin'`.

```typescript
import { auth } from '@/lib/auth'
const session = await auth()
if (!session || session.user.role !== 'admin') {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
```

---

## Restaurant Endpoints

### List All Restaurants
```
GET /api/admin/restaurants
Response: Restaurant[]
```

### Create Restaurant
```
POST /api/admin/restaurants
Body: { name: string }
Response: Restaurant
```

### Get Restaurant
```
GET /api/admin/restaurants/{id}
Response: Restaurant
```

### Update Restaurant
```
PUT /api/admin/restaurants/{id}
Body: {
  name?: string
  address?: string
  phone?: string
  description?: string
  hours?: { monday: string, tuesday: string, ... }
  banner_image_url?: string | null
  highlight_item_ids?: number[]
  category_order?: string[]
}
Response: Restaurant
```

### Delete Restaurant
```
DELETE /api/admin/restaurants/{id}
Response: { success: true }
```

### Check Credentials Exist
```
GET /api/admin/restaurants/{id}/user
Response: { hasUser: boolean }
```

---

## Banner Endpoints

### Upload Banner
```
POST /api/admin/restaurants/{id}/banner
Body: FormData { image: File }
Response: { url: string }

Storage: public/restaurant-banners/{id}-{timestamp}-{filename}.{ext}
Max size: 10MB
Formats: JPG, PNG, WebP
```

### Remove Banner
```
DELETE /api/admin/restaurants/{id}/banner
Response: { success: true }
```

---

## Menu Item Endpoints

### List Menu Items
```
GET /api/admin/menu-items?restaurantId={id}
Response: MenuItem[]
```

### Create Menu Item
```
POST /api/admin/menu-items
Body: {
  restaurant_id: number
  name: string
  price: number
  description?: string
  category?: string
  is_active?: boolean
  image_url?: string
  customizations?: CustomizationGroup[]
  sort_order?: number
}
Response: MenuItem
```

### Update Menu Item
```
PUT /api/admin/menu-items/{id}
Body: Partial<MenuItem>
Response: MenuItem
```

### Delete Menu Item
```
DELETE /api/admin/menu-items/{id}
Response: { success: true }
```

### Upload Menu Item Image
```
POST /api/admin/menu-items/upload
Body: FormData { image: File, restaurantId: string }
Response: { url: string } or { imageUrl: string }

Storage: public/menu-images/{restaurantId}-{timestamp}-{filename}.{ext}
Max size: 5MB
Formats: JPG, PNG, WebP
```

---

## Restaurant User (Credentials) Endpoints

### Create Credentials
```
POST /api/admin/restaurant-users
Body: { restaurant_id: number }
Response: {
  user: User,
  password: string  // Auto-generated, shown once
}
```

### Regenerate Password
```
PUT /api/admin/restaurant-users/{id}
Response: {
  user: User,
  password: string  // New password
}
```

### Delete Credentials
```
DELETE /api/admin/restaurant-users/{id}
Response: { success: true }
```

---

## Data Types

### Restaurant
```typescript
interface Restaurant {
  id: number
  name: string
  slug: string
  created_at: string
  address: string | null
  phone: string | null
  description: string | null
  hours: Record<string, string> | null
  banner_image_url: string | null
  highlight_item_ids: number[] | null
  category_order: string[] | null
}
```

### MenuItem
```typescript
interface MenuItem {
  id: number
  restaurant_id: number
  name: string
  price: number
  image_url: string | null
  description: string | null
  category: string | null
  is_active: boolean
  customizations: CustomizationGroup[] | null
  sort_order: number
  created_at: string
}
```

### CustomizationGroup
```typescript
interface CustomizationGroup {
  id: string
  name: string
  selection_type: 'single' | 'multiple'
  required: boolean
  options: CustomizationOption[]
}

interface CustomizationOption {
  id: string
  label: string
  price_delta: number
}
```

---

## Validation Rules

### Restaurant
- `name`: 2-100 characters, required

### MenuItem
- `name`: 1-200 characters, required
- `price`: 0.01 to 9999.99, required
- `description`: max 2000 characters
- `category`: max 100 characters

### Image Upload
- Formats: image/jpeg, image/png, image/webp
- Menu items: max 5MB
- Banners: max 10MB

---

## Order/Checkout Endpoints

### Create Payment Intent
```
POST /api/orders/create-payment-intent
Body: {
  restaurantId: number,
  items: { menuItemId: number, quantity: number, customizations: [...] }[]
}
Response: { clientSecret: string, paymentIntentId: string, calculatedTotal: number }
```

### Create Order
```
POST /api/orders
Body: {
  restaurantId: number,
  paymentIntentId: string,
  customerName: string,
  customerPhone?: string,
  customerEmail?: string,
  items: OrderItem[],
  subtotal: number,
  total: number,
  specialInstructions?: string,
  pickupTime: string (ISO)
}
Response: { orderNumber: string, status: string, pickupTime: string }
```

### Get Order
```
GET /api/orders/{orderNumber}
Response: Order with restaurant info (sanitized, no payment details)
```

### Validate Cart
```
POST /api/orders/validate-cart
Body: { restaurantId: number, items: { menuItemId, menuItemName, quantity }[] }
Response: { valid: boolean, errors: string[], unavailableItems: number[] }
```

---

## Order Status Endpoints (Restaurant)

### Update Order Status
```
PUT /api/orders/{orderNumber}/status
Auth: Restaurant session required
Body: { status: "ready" | "picked_up" }
Response: { success: true, order: { order_number, status, updated_at } }

Valid transitions:
- confirmed -> ready, cancelled
- ready -> picked_up, cancelled
```

### Cancel Order (with Refund)
```
POST /api/orders/{orderNumber}/cancel
Auth: Restaurant session required
Body: { reason: string }
Response: {
  success: true,
  order: { order_number, status, updated_at },
  refund: { id: string | null, status: string }
}
```

### Get Cancellation Reasons
```
GET /api/orders/{orderNumber}/cancel
Response: { reasons: string[] }
```

### SSE Stream (Real-time Updates)
```
GET /api/restaurant/orders/stream
Auth: Restaurant session required
Response: text/event-stream

Event types:
- connected: { type: "connected", timestamp }
- new_order: { type: "new_order", ...orderData }
- status_update: { type: "status_update", id, order_number, status, updated_at }
```

---

## Error Responses

```typescript
// 400 Bad Request
{ error: "Validation error message" }

// 401 Unauthorized
{ error: "Unauthorized" }

// 403 Forbidden
{ error: "Unauthorized" } // Order belongs to different restaurant

// 404 Not Found
{ error: "Restaurant not found" }
{ error: "Menu item not found" }
{ error: "Order not found" }

// 500 Server Error
{ error: "Failed to {action}" }
```
