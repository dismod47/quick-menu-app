# Demo Restaurant Reference

## The Golden Fork

**Public Menu URL**: `/the-golden-fork`

### Credentials

| Role | Username | Password |
|------|----------|----------|
| Restaurant Staff | goldenfork | staff123 |
| Admin | admin | admin123 |

### Menu Categories (7)

1. Starters (5 items)
2. Salads (3 items)
3. Burgers & Sandwiches (6 items)
4. Mains (6 items)
5. Sides (7 items)
6. Desserts (5 items)
7. Beverages (6 items)

**Total**: 38 menu items

### Highlighted Items (5)

- The Golden Fork Burger
- Crispy Calamari
- Chicken Wings
- NY Strip Steak
- Chocolate Lava Cake

### Customization Examples

| Item | Customization Groups |
|------|---------------------|
| Chicken Wings | Sauce (5 opts), Heat Level (4 opts) |
| The Golden Fork Burger | Temp (4 opts), Toppings (5 opts), Cheese (4 opts) |
| NY Strip Steak | Temp (5 opts), Sauce (4 opts) |
| Loaded Nachos | Protein (3 opts), Extras (3 opts) |

### Seed Command

```bash
npx prisma db seed
```

Re-running seed will update existing restaurant and recreate all menu items.
