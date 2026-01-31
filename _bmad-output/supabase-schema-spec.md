# Supabase Schema Migration Spec

**Project:** Restaurant Online Ordering
**Date:** 2026-01-31
**Status:** Ready for Development

---

## Overview

Migrate from SQLite to PostgreSQL (Supabase). Add missing tables and fields required for production.

---

## 1. Datasource Change

**File:** `prisma/schema.prisma`

```prisma
// CHANGE FROM:
datasource db {
  provider = "sqlite"
}

// CHANGE TO:
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

---

## 2. New Fields on Existing Tables

### Restaurant - Add `tax_rate`

```prisma
model Restaurant {
  // ... existing fields ...

  tax_rate  Float  @default(0)  // Tax percentage (e.g., 8.25 for 8.25%)
}
```

**Notes:**
- Per-restaurant tax rate
- Default 0 (no tax)
- Used in checkout calculation

---

### Order - Add tip fields

```prisma
model Order {
  // ... existing fields ...

  tip  Float  @default(0)  // Tip amount in dollars
}
```

**Notes:**
- Tips go 100% to restaurant (not included in commission calculation)
- `total` field should NOT include tip (keep separate for commission)
- UI shows: Subtotal + Tax + Tip = Grand Total

---

## 3. New Tables

### OrderStatusHistory

Track status transitions for support/disputes.

```prisma
model OrderStatusHistory {
  id         Int      @id @default(autoincrement())
  order_id   Int
  status     String   // "confirmed", "preparing", "ready", "picked_up", "cancelled"
  changed_by Int?     // User ID who changed status (null = system)
  created_at DateTime @default(now())

  order      Order    @relation(fields: [order_id], references: [id], onDelete: Cascade)

  @@index([order_id])
  @@index([created_at])
}
```

**Update Order model:**
```prisma
model Order {
  // ... existing fields ...
  status_history  OrderStatusHistory[]
}
```

---

### Refund

Track refund attempts and status.

```prisma
model Refund {
  id               Int      @id @default(autoincrement())
  order_id         Int
  amount           Float    // Refund amount
  reason           String?  // Why refund was issued
  stripe_refund_id String?  // Stripe refund ID
  status           String   @default("pending")  // "pending", "succeeded", "failed"
  created_by       Int?     // User ID who initiated
  created_at       DateTime @default(now())

  order            Order    @relation(fields: [order_id], references: [id])

  @@index([order_id])
  @@index([status])
}
```

**Update Order model:**
```prisma
model Order {
  // ... existing fields ...
  refunds  Refund[]
}
```

---

### Payout

Track disbursements to restaurants.

```prisma
model Payout {
  id                 Int      @id @default(autoincrement())
  restaurant_id      Int
  amount             Float    // Payout amount after commission
  commission_amount  Float    // Commission deducted
  period_start       DateTime // Payout period start
  period_end         DateTime // Payout period end
  order_count        Int      // Number of orders in period
  stripe_transfer_id String?  // Stripe transfer ID
  status             String   @default("pending")  // "pending", "processing", "completed", "failed"
  created_at         DateTime @default(now())

  restaurant         Restaurant @relation(fields: [restaurant_id], references: [id])

  @@index([restaurant_id])
  @@index([status])
  @@index([period_end])
}
```

**Update Restaurant model:**
```prisma
model Restaurant {
  // ... existing fields ...
  payouts  Payout[]
}
```

---

## 4. Decisions Made (Do NOT Implement)

| Item | Decision | Rationale |
|------|----------|-----------|
| Customer table | NO - Keep denormalized | Simpler MVP. Customer data stays on Order. |
| Delivery support | NO - Pickup only | No DeliveryZone/DeliveryFee tables needed. |
| Normalize categories | NO - Keep as strings | Current JSON approach works. |

---

## 5. Implementation Checklist

- [x] Update `prisma/schema.prisma` datasource to postgresql
- [x] Add `tax_rate` field to Restaurant
- [x] Add `tip` field to Order
- [x] Create `OrderStatusHistory` model
- [x] Create `Refund` model
- [x] Create `Payout` model
- [x] Add relations to Order and Restaurant models
- [x] Run `npx prisma generate`
- [x] Create Supabase project
- [x] Add DATABASE_URL and DIRECT_URL to .env
- [ ] Run `npx prisma db push` or create migration (run manually)

---

## 6. Environment Variables Needed

```env
# Supabase pooled connection (Transaction mode, port 6543)
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"

# Supabase direct connection (Session mode, port 5432)
DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"
```

---

## 7. Post-Migration

After schema is deployed:
1. Update `lib/db.ts` if needed for Prisma adapter
2. Test all existing API routes
3. Verify Order creation with new fields
4. Test status history tracking
