# Project Context - Restaurant Online Ordering

## Overview
Multi-tenant restaurant ordering platform. Admins create restaurants, restaurants manage menus, customers order food.

---

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL via Supabase
- **ORM**: Prisma 7 (with `@prisma/adapter-pg`)
- **Auth**: NextAuth.js v5 (credentials + Google OAuth)
- **Styling**: Tailwind CSS

---

## Database Schema

### Restaurant
```
id                 Int       @id @default(autoincrement())
name               String
slug               String    @unique   // URL-friendly, e.g., "golden-dragon-kitchen"
created_at         DateTime  @default(now())
status             String    @default("active")  // "active" or "suspended"

// Business info
address            String?
phone              String?
email              String?
description        String?
hours              Json?     // { monday: "9AM-9PM", tuesday: "9AM-9PM", ... }

// Banner
banner_image_url   String?

// Menu editor config
highlight_item_ids Json?     // Array of menu item IDs for highlights section
category_order     Json?     // Array of category names in display order

// Settings
ordering_paused           Boolean  @default(false)
ordering_paused_message   String?  // Custom message when paused
notification_sound        Boolean  @default(true)
notification_browser      Boolean  @default(true)
order_lead_time_minutes   Int      @default(15)  // Minimum prep time, 0 = ASAP

// Commission
commission_rate    Float     @default(15.0)  // Per-restaurant commission %

// Tax
tax_rate           Float     @default(0)     // Per-restaurant tax % (e.g., 8.25)
```

### User
```
id            Int       @id @default(autoincrement())
username      String    @unique
email         String?   @unique   // For OAuth and password reset
password_hash String?             // Nullable for OAuth-only users
role          String    // 'admin' or 'restaurant'
restaurant_id Int?      // FK to Restaurant (null for admin)
created_at    DateTime  @default(now())
```

### PlatformSettings (singleton)
```
id                  Int      @id @default(autoincrement())
commission_percent  Float    @default(15.0)  // Global default commission
admin_emails        Json?    // Array of whitelisted admin emails for OAuth
updated_at          DateTime @updatedAt
```

### AuditLog
```
id          Int      @id @default(autoincrement())
user_id     Int?
action      String   // "login", "restaurant_suspended", "commission_updated", etc.
entity_type String?  // "restaurant", "order", "settings", "user"
entity_id   Int?
details     Json?    // Before/after values, additional context
ip_address  String?
created_at  DateTime @default(now())
```

### MenuItem
```
id             Int       @id @default(autoincrement())
restaurant_id  Int       // FK to Restaurant
name           String
price          Float
image_url      String?
description    String?
category       String?
is_active      Boolean   @default(true)
customizations Json?     // See structure below
sort_order     Int       @default(0)  // Order within category
created_at     DateTime  @default(now())

@@index([restaurant_id, category, sort_order])
```

### Order
```
id                   Int       @id @default(autoincrement())
restaurant_id        Int
order_number         String    @unique  // ORD-0001 format, daily reset
customer_name        String
customer_phone       String?
customer_email       String?
items                Json      // Array of OrderItem objects
subtotal             Float
tax                  Float     @default(0)
total                Float
tip                  Float     @default(0)   // Not included in commission calc
special_instructions String?
pickup_time          DateTime
status               String    @default("confirmed")
payment_intent_id    String
created_at           DateTime  @default(now())
updated_at           DateTime  @updatedAt

// Commission tracking (snapshot at order time)
commission_rate      Float     @default(0)   // Rate used for this order
commission_amount    Float     @default(0)   // Calculated: total * (rate/100)

@@index([restaurant_id, status])
@@index([restaurant_id, created_at])
@@index([order_number])
@@index([created_at])  // For platform-wide date filtering
```

### OrderStatusHistory
```
id         Int      @id
order_id   Int      FK to Order (onDelete: Cascade)
status     String   // "confirmed"|"preparing"|"ready"|"picked_up"|"cancelled"
changed_by Int?     // User ID (null = system)
created_at DateTime @default(now())
```

### Refund
```
id               Int      @id
order_id         Int      FK to Order
amount           Float    // Refund amount
reason           String?  // Why issued
stripe_refund_id String?  // Stripe refund ID
status           String   @default("pending")  // "pending"|"succeeded"|"failed"
created_by       Int?     // User ID who initiated
created_at       DateTime @default(now())
```

### Payout
```
id                 Int      @id
restaurant_id      Int      FK to Restaurant
amount             Float    // After commission deduction
commission_amount  Float    // Commission deducted
period_start       DateTime
period_end         DateTime
order_count        Int
stripe_transfer_id String?  // Stripe transfer ID
status             String   @default("pending")  // "pending"|"processing"|"completed"|"failed"
created_at         DateTime @default(now())
```

---

## Customizations JSON Structure

```typescript
interface CustomizationGroup {
  id: string                      // Unique ID, e.g., "spice-level"
  name: string                    // Display name, e.g., "Spice Level"
  selection_type: 'single' | 'multiple'
  required: boolean
  options: CustomizationOption[]
}

interface CustomizationOption {
  id: string                      // e.g., "mild"
  label: string                   // e.g., "Mild"
  price_delta: number             // Can be negative, e.g., -1.00
}
```

Example:
```json
[
  {
    "id": "spice-level",
    "name": "Spice Level",
    "selection_type": "single",
    "required": true,
    "options": [
      { "id": "mild", "label": "Mild", "price_delta": 0 },
      { "id": "hot", "label": "Hot", "price_delta": 0 }
    ]
  }
]
```

---

## Key File Locations

### Core
| Path | Purpose |
|------|---------|
| `lib/db.ts` | Prisma client setup (uses pg adapter) |
| `lib/auth.ts` | NextAuth config, `auth()`, `requireAdmin()` |
| `lib/auth.config.ts` | Auth callbacks and session config |
| `lib/utils.ts` | `generateSlug()`, `isValidSlug()`, `formatPrice()` |
| `prisma/schema.prisma` | Database schema |
| `prisma.config.ts` | Prisma 7 config (datasource URLs) |

### API Routes
| Path | Methods | Purpose |
|------|---------|---------|
| `app/api/admin/restaurants/route.ts` | POST | Create restaurant |
| `app/api/admin/restaurants/[id]/route.ts` | GET, DELETE | Get/delete restaurant |
| `app/api/admin/menu-items/route.ts` | GET, POST | List/create menu items |
| `app/api/admin/menu-items/[id]/route.ts` | PUT, DELETE | Update/delete menu item |
| `app/api/admin/menu-items/upload/route.ts` | POST | Upload menu item image |
| `app/api/admin/restaurant-users/route.ts` | POST | Create restaurant credentials |
| `app/api/admin/restaurant-users/[id]/route.ts` | PUT, DELETE | Update/delete credentials |
| `app/api/auth/[...nextauth]/route.ts` | * | NextAuth handlers |

### Pages
| Path | Purpose |
|------|---------|
| `app/page.tsx` | Landing page |
| `app/[slug]/page.tsx` | Public menu page for customers |
| `app/admin/login/page.tsx` | Admin login |
| `app/admin/dashboard/page.tsx` | Admin dashboard (list restaurants) |
| `app/admin/restaurants/new/page.tsx` | Create new restaurant |
| `app/admin/restaurants/[id]/menu/page.tsx` | Menu builder |
| `app/admin/restaurants/[id]/credentials/page.tsx` | Manage restaurant login |
| `app/restaurant/login/page.tsx` | Restaurant staff login |
| `app/restaurant/dashboard/page.tsx` | Restaurant dashboard (orders) |

### Components
| Path | Purpose |
|------|---------|
| `components/admin/RestaurantCard.tsx` | Restaurant card on dashboard |
| `components/menu/MenuItemCard.tsx` | Menu item display |
| `components/menu/CustomizationSelector.tsx` | Customization options UI |
| `components/cart/CartDrawer.tsx` | Shopping cart |

---

## Authentication

### Roles
- `admin` - Can create/manage all restaurants
- `restaurant` - Can manage own restaurant's orders

### Key Functions
```typescript
import { auth } from '@/lib/auth'

// Get session (returns null if not authenticated)
const session = await auth()

// Check admin (redirects to /admin/login if not admin)
import { requireAdmin } from '@/lib/auth'
await requireAdmin()
```

### Session Object
```typescript
session.user = {
  id: string,
  name: string,           // username
  role: 'admin' | 'restaurant',
  restaurantId: number | null,
  restaurantName: string | null
}
```

### Default Admin Credentials
- Username: `admin`
- Password: `admin123`

---

## Validation Rules

### Restaurant
- **name**: 2-100 characters, required
- **slug**: Must match `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`, unique

### MenuItem
- **name**: 1-200 characters, required
- **price**: 0.01 to 9999.99, required
- **description**: Max 2000 characters
- **category**: Max 100 characters
- **image_url**: Max 1000 characters, external URL

### User (Restaurant credentials)
- **username**: 3-50 characters, alphanumeric + hyphens/underscores
- **password**: 12+ characters (auto-generated)

---

## URL Patterns

- Public menu: `/{slug}` (e.g., `/golden-dragon-kitchen`)
- Admin menu editor: `/admin/restaurants/{id}/menu`
- Admin credentials: `/admin/restaurants/{id}/credentials`

---

## Utility Functions

```typescript
import { generateSlug, isValidSlug, formatPrice } from '@/lib/utils'

generateSlug("Golden Dragon Kitchen")  // "golden-dragon-kitchen"
isValidSlug("golden-dragon-kitchen")   // true
formatPrice(14.99)                     // "$14.99"
```

---

## Environment Variables

```env
DATABASE_URL=       # Supabase pooled connection (port 6543)
DIRECT_URL=         # Supabase direct connection (port 5432)
NEXTAUTH_URL=       # http://localhost:3000
NEXTAUTH_SECRET=    # 32+ char secret
```

---

## Common Tasks

### Create a restaurant programmatically
```typescript
const restaurant = await prisma.restaurant.create({
  data: { name: 'Restaurant Name', slug: 'restaurant-name' }
})
```

### Create a menu item
```typescript
await prisma.menuItem.create({
  data: {
    restaurant_id: restaurantId,
    name: 'Item Name',
    price: 12.99,
    category: 'Main Course',
    description: 'Description here',
    is_active: true,
    customizations: [/* CustomizationGroup[] */]
  }
})
```

### Create restaurant user credentials
```typescript
import bcrypt from 'bcrypt'
const hash = await bcrypt.hash('password', 10)
await prisma.user.create({
  data: {
    username: 'restaurant-slug',
    password_hash: hash,
    role: 'restaurant',
    restaurant_id: restaurantId
  }
})
```

---

## Current Restaurants

| ID | Name | Slug | Credentials |
|----|------|------|-------------|
| 1 | (User created) | - | - |
| 2 | (User created) | - | - |
| 3 | Golden Dragon Kitchen | golden-dragon-kitchen | golden-dragon / dragon2024 |

---

## Additional Reference Files

For detailed information, see these files in `.claude/`:

| File | Contents |
|------|----------|
| `file-structure.md` | Complete project file tree |
| `api-reference.md` | All API endpoints with request/response formats |
| `components-reference.md` | All React components with props and usage |
| `menu-editor-exploration.md` | Menu editor implementation details |
