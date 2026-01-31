# Data Models Checklist - Pre-Supabase Review

Review each item. Check = confirmed ready. X = needs work. Skip = intentionally not needed.

---

## ALREADY EXISTS - Confirm Schema is Final

- [ ] **User** - platform admins + restaurant staff, role-based (admin/restaurant)
- [ ] **PlatformSettings** - global commission %, admin email whitelist
- [ ] **AuditLog** - who did what when, entity tracking
- [ ] **Restaurant** - tenant profile, status, commission_rate override, settings
- [ ] **MenuItem** - name, price, category (string), customizations (JSON), in_stock, is_active
- [ ] **Order** - customer info inline, items (JSON), status, payment_intent_id, commission snapshot

---

## MISSING - Required for Production

- [ ] **OrderStatusHistory** - track status transitions with timestamps (confirmed→ready→picked_up). Needed for disputes/support.
- [ ] **Refund** - local record of refund attempts. Fields: order_id, amount, stripe_refund_id, reason, status, created_at
- [ ] **Tip** - where does tip go? Add to Order model or separate table? Decide: who keeps tips?
- [ ] **TaxConfig** - where does tax rate come from? Add tax_rate field to Restaurant or separate TaxConfig table?
- [ ] **Payout** - track actual disbursements to restaurants. Fields: restaurant_id, amount, period_start, period_end, status, stripe_transfer_id

---

## DECISIONS NEEDED - Architecture Choices

### Customer Data
- [ ] **Current**: customer_name, phone, email stored directly on Order (denormalized)
- [ ] **Decision**: Keep denormalized OR create Customer table for returning customer features?
- [ ] **If Customer table**: need CustomerAddress for saved addresses

### Menu Structure
- [ ] **Current**: category is a string on MenuItem, customizations are JSON
- [ ] **Decision**: Keep strings/JSON OR normalize to MenuCategory, ModifierGroup, Modifier tables?
- [ ] **Trade-off**: Normalized = easier queries/validation. Denormalized = simpler, current approach works.

### Delivery
- [ ] **Current**: Pickup only (PickupTimeSelect component)
- [ ] **Decision**: Add delivery support?
- [ ] **If delivery**: need DeliveryZone (radius/polygons), DeliveryFee structure

### Order Lead Time / Scheduling
- [ ] **Current**: order_lead_time_minutes on Restaurant
- [ ] **Decision**: Is single lead time enough? Or need ScheduleOverride for holidays/special hours?

---

## OPTIONAL - Add Later

- [ ] **Notification** - track sent notifications (SMS, email, push), delivery status
- [ ] **PromoCode** - discount codes, usage limits, expiration
- [ ] **Review** - customer reviews/ratings (better handled by external platforms)
- [ ] **ApiKey** - if third-party integrations needed
- [ ] **Webhook** - if external systems need order notifications

---

## FIELD-LEVEL REVIEW

### Restaurant - Check These Fields
- [ ] commission_rate - Float, default 15.0 ✓
- [ ] status - "active"/"suspended" ✓
- [ ] tax_rate - MISSING. Add Float field for tax calculation?
- [ ] timezone - MISSING. Needed for correct order timestamps across regions?
- [ ] currency - MISSING. Assume USD or make configurable?

### Order - Check These Fields
- [ ] commission_rate/amount - ✓ snapshot at order time
- [ ] tax - ✓ stored amount
- [ ] tip - MISSING. Add Float field?
- [ ] tip_recipient - MISSING. If tip added, who receives? (restaurant/platform)
- [ ] refund_status - MISSING. Or handle in separate Refund table?
- [ ] delivery_fee - MISSING. Add if delivery supported.
- [ ] delivery_address - MISSING. Add if delivery supported.

### MenuItem - Check These Fields
- [ ] in_stock - ✓ boolean for quick 86 toggle
- [ ] is_active - ✓ soft delete / hide from menu
- [ ] customizations - ✓ JSON structure documented
- [ ] allergens - MISSING. Array of allergen tags?
- [ ] prep_time_minutes - MISSING. Per-item prep time override?

---

## SUMMARY

**Definitely add before Supabase:**
1. TaxConfig (or tax_rate on Restaurant)
2. Tip fields on Order
3. Refund table
4. OrderStatusHistory table
5. Payout table

**Decide before Supabase:**
1. Customer table - yes or no?
2. Delivery support - yes or no?
3. Keep denormalized categories/customizations - yes or no?

---

## SIGN-OFF

- [ ] All "ALREADY EXISTS" items confirmed
- [ ] All "MISSING" items addressed
- [ ] All "DECISIONS NEEDED" resolved
- [ ] Field-level review complete

Ready for Supabase: YES / NO
