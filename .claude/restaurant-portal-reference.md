# Restaurant Portal Reference

## URL Structure

| Route | Purpose |
|-------|---------|
| `/restaurant/login` | Restaurant staff login |
| `/restaurant` | Analytics dashboard (first screen after login) |
| `/restaurant/orders` | Live orders (real-time with SSE) |
| `/restaurant/menu` | Menu editor (WYSIWYG) |
| `/restaurant/history` | Order history with filters & export |
| `/restaurant/settings` | Business settings (hours, contact, ordering, notifications) |

## Authentication

All `/restaurant/*` pages (except login) require:
- Logged in session
- `role: 'restaurant'`
- Uses `requireRestaurantAuth()` from `lib/restaurant-auth.ts`
- Restaurant ID from `session.user.restaurantId`

## API Endpoints

### Restaurant Info
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/restaurant/info` | Get restaurant details |
| PUT | `/api/restaurant/info` | Update restaurant details |
| POST | `/api/restaurant/info/banner` | Upload banner image |
| DELETE | `/api/restaurant/info/banner` | Remove banner image |

### Menu Items
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/restaurant/menu-items` | List all menu items |
| POST | `/api/restaurant/menu-items` | Create menu item |
| PUT | `/api/restaurant/menu-items/{id}` | Update menu item |
| DELETE | `/api/restaurant/menu-items/{id}` | Delete menu item |
| POST | `/api/restaurant/menu-items/upload` | Upload item image |

### Orders
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/restaurant/orders` | Get today's orders |
| GET | `/api/restaurant/orders/stream` | SSE real-time stream |
| GET | `/api/restaurant/orders/history` | Get order history with filters |

## Order History Filters

Query parameters for `/api/restaurant/orders/history`:
- `from` - Start date (YYYY-MM-DD)
- `to` - End date (YYYY-MM-DD)
- `status` - Order status (confirmed, ready, picked_up, cancelled)
- `search` - Search order number, name, phone, email
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 50)

## Key Files

| File | Purpose |
|------|---------|
| `app/restaurant/page.tsx` | Landing page |
| `app/restaurant/LogoutButton.tsx` | Client logout button |
| `app/restaurant/orders/OrdersClient.tsx` | Live orders UI |
| `app/restaurant/menu/RestaurantMenuEditor.tsx` | Menu editor |
| `app/restaurant/history/OrderHistoryClient.tsx` | Order history UI |
| `lib/restaurant-auth.ts` | Auth helpers |

## Menu Editor

Restaurant menu editor reuses admin components:
- `components/admin/menu-editor/*` - All editor components
- `ItemEditPanel` accepts `uploadEndpoint` prop for restaurant API

Restaurant-specific API paths:
- Uses `/api/restaurant/info` instead of `/api/admin/restaurants/{id}`
- Uses `/api/restaurant/menu-items` instead of `/api/admin/menu-items`

## Restrictions

Restaurant users CANNOT:
- View other restaurants' data
- Delete their restaurant
- Change restaurant slug
- Access admin endpoints
