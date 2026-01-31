# Data Models Reference

## Current Schema (PostgreSQL/Supabase/Prisma 7)

### Tables
| Table | Purpose |
|-------|---------|
| User | Platform admins + restaurant staff |
| PlatformSettings | Global commission, admin whitelist |
| AuditLog | Action tracking |
| Restaurant | Tenant with profile, settings, commission, tax_rate |
| MenuItem | Menu items with JSON customizations |
| Order | Orders with inline customer data, JSON items, tip |
| OrderStatusHistory | Status transition tracking for support/disputes |
| Refund | Refund tracking with Stripe integration |
| Payout | Restaurant disbursement tracking |

### New Fields (2026-01-31)
| Table | Field | Type | Purpose |
|-------|-------|------|---------|
| Restaurant | tax_rate | Float | Per-restaurant tax % (default 0) |
| Order | tip | Float | Tip amount in dollars (not in commission calc) |

### New Tables (2026-01-31)

**OrderStatusHistory**
```
id         Int      @id
order_id   Int      FK to Order
status     String   "confirmed"|"preparing"|"ready"|"picked_up"|"cancelled"
changed_by Int?     User ID (null = system)
created_at DateTime
```

**Refund**
```
id               Int      @id
order_id         Int      FK to Order
amount           Float    Refund amount
reason           String?  Why issued
stripe_refund_id String?  Stripe refund ID
status           String   "pending"|"succeeded"|"failed"
created_by       Int?     User ID who initiated
created_at       DateTime
```

**Payout**
```
id                 Int      @id
restaurant_id      Int      FK to Restaurant
amount             Float    After commission
commission_amount  Float    Deducted amount
period_start       DateTime Period start
period_end         DateTime Period end
order_count        Int      Orders in period
stripe_transfer_id String?  Stripe transfer ID
status             String   "pending"|"processing"|"completed"|"failed"
created_at         DateTime
```

### Architecture Decisions
- **Denormalized**: Customer info on Order, not separate table
- **Denormalized**: Order items stored as JSON array
- **Denormalized**: Customizations stored as JSON on MenuItem
- **Denormalized**: Categories are strings, not FK to table
- **Tip handling**: tip field separate from total; not included in commission calc

### Key JSON Structures

**MenuItem.customizations**
```json
[{
  "id": "spice-level",
  "name": "Spice Level",
  "selection_type": "single|multiple",
  "required": true,
  "options": [{ "id": "mild", "label": "Mild", "price_delta": 0 }]
}]
```

**Order.items**
```json
[{
  "menuItemId": 1,
  "menuItemName": "Item Name",
  "basePrice": 12.99,
  "quantity": 2,
  "customizations": [{ "groupId": "x", "optionId": "y", "priceDelta": 0 }],
  "lineTotal": 25.98
}]
```

## File Locations
| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Schema (provider only) |
| `prisma.config.ts` | Prisma 7 config with datasource URLs |
| `lib/db.ts` | Prisma client with pg adapter |
| `.env` | DATABASE_URL, DIRECT_URL |
