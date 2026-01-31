# Admin Console Reference

## Overview
Platform admin console for managing restaurants, tracking revenue, and platform settings.

## Routes

| Route | Purpose |
|-------|---------|
| `/admin/login` | Admin login (credentials or Google OAuth) |
| `/admin/dashboard` | Main dashboard with stats and restaurant list |
| `/admin/restaurants/[id]` | Restaurant detail (status, commission, info) |
| `/admin/orders` | Platform-wide order search |
| `/admin/revenue` | Commission and revenue tracking |
| `/admin/audit-logs` | Action history viewer |
| `/admin/settings` | Global commission, admin email whitelist |

## API Endpoints

### Settings
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/admin/settings` | Fetch platform settings |
| PUT | `/api/admin/settings` | Update commission/emails |

### Revenue
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/admin/revenue?from=&to=&restaurantId=` | Revenue data with filters |

### Orders (Admin)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/admin/orders?search=&restaurantId=&status=&page=` | Search all orders |

### Audit Logs
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/admin/audit-logs?action=&entityType=&page=` | Fetch audit logs |

### Restaurant Updates (Extended)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| PUT | `/api/admin/restaurants/[id]` | Now supports `status` and `commission_rate` |

## Database Schema Additions

### PlatformSettings (singleton)
```
id                  Int      @id
commission_percent  Float    @default(15.0)
admin_emails        Json?    // Array of whitelisted emails
updated_at          DateTime
```

### AuditLog
```
id          Int
user_id     Int?
action      String    // "login", "restaurant_suspended", etc.
entity_type String?   // "restaurant", "order", "settings"
entity_id   Int?
details     Json?     // Before/after values
ip_address  String?
created_at  DateTime
```

### Restaurant (new fields)
```
status          String  @default("active")   // "active" or "suspended"
commission_rate Float   @default(15.0)       // Per-restaurant override
```

### Order (new fields)
```
commission_rate   Float  @default(0)    // Rate snapshot
commission_amount Float  @default(0)    // Calculated at order time
```

## Authentication

### Google OAuth Setup
1. Create project in Google Cloud Console
2. Enable OAuth 2.0
3. Add environment variables:
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```
4. Add redirect URI: `{your-domain}/api/auth/callback/google`
5. Whitelist emails in Admin Settings

### Session
- Duration: 24 hours
- Strategy: JWT

## Audit Log Actions

| Action | Entity Type | Description |
|--------|-------------|-------------|
| `login` | user | User logged in |
| `logout` | user | User logged out |
| `restaurant_created` | restaurant | New restaurant |
| `restaurant_suspended` | restaurant | Status changed to suspended |
| `restaurant_activated` | restaurant | Status changed to active |
| `commission_updated` | restaurant/settings | Commission rate changed |
| `admin_emails_updated` | settings | Email whitelist modified |
| `menu_item_created` | menu_item | Item added |
| `menu_item_updated` | menu_item | Item modified |
| `menu_item_deleted` | menu_item | Item removed |
| `order_cancelled` | order | Order cancelled |

## Usage

### Suspend a Restaurant
```typescript
await fetch(`/api/admin/restaurants/${id}`, {
  method: 'PUT',
  body: JSON.stringify({ status: 'suspended' })
})
```

### Update Commission Rate
```typescript
await fetch(`/api/admin/restaurants/${id}`, {
  method: 'PUT',
  body: JSON.stringify({ commission_rate: 12.5 })
})
```

### Log an Audit Event
```typescript
import { logAudit } from '@/lib/audit'

await logAudit({
  userId: session.user.id,
  action: 'restaurant_suspended',
  entityType: 'restaurant',
  entityId: restaurantId,
  details: { reason: 'Non-payment' },
  ipAddress: getClientIP(request)
})
```

## Styling
Uses monochrome palette:
- Primary button: `bg-gray-900`
- Icon background: `bg-gray-100 text-gray-700`
- Active nav: `bg-gray-900 text-white`
