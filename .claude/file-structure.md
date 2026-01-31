# Project File Structure

Complete file structure reference for the Restaurant Online Ordering project.

---

## Root Structure

```
D:\Project Restaurant Online Ordering\
├── .claude/                    # Claude reference files
├── app/                        # Next.js App Router pages & API
├── components/                 # React components
├── lib/                        # Shared utilities and config
├── prisma/                     # Database schema
├── public/                     # Static assets
├── scripts/                    # Utility scripts
├── .env                        # Environment variables
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
└── next.config.ts              # Next.js config
```

---

## App Directory (Pages & API)

```
app/
├── page.tsx                           # Landing page (/)
├── layout.tsx                         # Root layout
├── globals.css                        # Global styles
│
├── [slug]/                            # Public restaurant menu
│   ├── layout.tsx                     # Cart provider wrapper
│   └── page.tsx                       # /{restaurant-slug}
│
├── admin/                             # Admin section
│   ├── login/
│   │   └── page.tsx                   # /admin/login
│   ├── dashboard/
│   │   └── page.tsx                   # /admin/dashboard
│   └── restaurants/
│       ├── new/
│       │   └── page.tsx               # /admin/restaurants/new
│       └── [id]/
│           ├── menu/
│           │   └── page.tsx           # /admin/restaurants/{id}/menu (WYSIWYG Editor)
│           └── credentials/
│               └── page.tsx           # /admin/restaurants/{id}/credentials
│
├── restaurant/                        # Restaurant staff section
│   ├── page.tsx                       # /restaurant (landing page with tiles)
│   ├── LogoutButton.tsx               # Client logout component
│   ├── login/
│   │   └── page.tsx                   # /restaurant/login
│   ├── dashboard/
│   │   └── page.tsx                   # /restaurant/dashboard (legacy, redirects)
│   ├── orders/
│   │   ├── page.tsx                   # /restaurant/orders (live orders)
│   │   └── OrdersClient.tsx           # Live orders UI with SSE
│   ├── menu/
│   │   ├── page.tsx                   # /restaurant/menu
│   │   └── RestaurantMenuEditor.tsx   # WYSIWYG menu editor
│   └── history/
│       ├── page.tsx                   # /restaurant/history
│       └── OrderHistoryClient.tsx     # Order history with filters
│
└── api/                               # API Routes
    ├── auth/
    │   └── [...nextauth]/
    │       └── route.ts               # NextAuth handlers
    │
    ├── orders/
    │   ├── route.ts                   # POST: Create order
    │   ├── create-payment-intent/
    │   │   └── route.ts               # POST: Stripe payment intent
    │   ├── validate-cart/
    │   │   └── route.ts               # POST: Validate cart items
    │   └── [orderNumber]/
    │       ├── route.ts               # GET: Fetch order
    │       ├── status/
    │       │   └── route.ts           # PUT: Update order status
    │       └── cancel/
    │           └── route.ts           # POST: Cancel + refund, GET: reasons
    │
    ├── restaurant/
    │   ├── info/
    │   │   ├── route.ts               # GET, PUT: Restaurant info
    │   │   └── banner/
    │   │       └── route.ts           # POST, DELETE: Banner
    │   ├── menu-items/
    │   │   ├── route.ts               # GET, POST: Menu items
    │   │   ├── [id]/
    │   │   │   └── route.ts           # PUT, DELETE: Menu item
    │   │   └── upload/
    │   │       └── route.ts           # POST: Image upload
    │   └── orders/
    │       ├── route.ts               # GET: Restaurant orders
    │       ├── stream/
    │       │   └── route.ts           # GET: SSE real-time stream
    │       └── history/
    │           └── route.ts           # GET: Order history with filters
    │
    └── admin/
        ├── restaurants/
        │   ├── route.ts               # POST: Create restaurant
        │   └── [id]/
        │       ├── route.ts           # GET, PUT, DELETE restaurant
        │       ├── user/
        │       │   └── route.ts       # GET: Check credentials exist
        │       └── banner/
        │           └── route.ts       # POST, DELETE: Banner upload
        │
        ├── menu-items/
        │   ├── route.ts               # GET, POST menu items
        │   ├── [id]/
        │   │   └── route.ts           # PUT, DELETE menu item
        │   └── upload/
        │       └── route.ts           # POST: Image upload
        │
        └── restaurant-users/
            ├── route.ts               # POST: Create credentials
            └── [id]/
                └── route.ts           # PUT, DELETE credentials
```

---

## Components Directory

```
components/
├── admin/
│   ├── RestaurantCard.tsx             # Restaurant card on dashboard
│   ├── LogoutButton.tsx               # Logout button
│   ├── CopyButton.tsx                 # Copy to clipboard button
│   │
│   └── menu-editor/                   # WYSIWYG Menu Editor components
│       ├── index.ts                   # Barrel exports
│       ├── types.ts                   # TypeScript interfaces
│       ├── MenuEditorCanvas.tsx       # Main editor container
│       ├── BannerSection.tsx          # Banner upload/display
│       ├── RestaurantInfoSection.tsx  # Editable business info
│       ├── HighlightsSection.tsx      # Featured items section
│       ├── HighlightPickerModal.tsx   # Item picker modal
│       ├── CategorySection.tsx        # Drag-drop category
│       ├── MenuItemCard.tsx           # Sortable item card
│       ├── ItemEditPanel.tsx          # Item editing slide-out
│       ├── InlineEditableText.tsx     # Click-to-edit text
│       ├── AddButton.tsx              # + button component
│       └── HorizontalScroller.tsx     # 2-row scroll with arrows
│
├── menu/
│   ├── MenuSection.tsx               # Main menu display with cart integration
│   ├── HighlightsRow.tsx             # Popular items horizontal scroll
│   ├── CategoryNav.tsx               # Sticky category navigation
│   └── HoursDisplay.tsx              # Business hours display
│
├── cart/
│   ├── index.ts                      # Barrel exports
│   ├── CartContext.tsx               # Cart state management context
│   ├── AddToCartModal.tsx            # Customization selection modal
│   ├── CartItem.tsx                  # Individual cart item display
│   └── CartDrawer.tsx                # Slide-out cart drawer
│
└── restaurant/
    ├── DashboardClient.tsx           # Main dashboard with notifications
    ├── OrderList.tsx                 # Order list with status buttons
    ├── CancelOrderModal.tsx          # Cancel order reason modal
    └── ConnectionStatus.tsx          # SSE connection indicator
```

---

## Lib Directory

```
lib/
├── db.ts                    # Prisma client setup (pg adapter)
├── auth.ts                  # NextAuth config, auth(), requireAdmin()
├── auth.config.ts           # Auth callbacks and session config
├── restaurant-auth.ts       # requireRestaurantAuth(), getRestaurantId()
├── utils.ts                 # generateSlug(), isValidSlug(), formatPrice()
├── password.ts              # Password utilities
└── username.ts              # Username utilities
```

---

## Public Directory

```
public/
├── menu-images/             # Uploaded menu item images
│   └── {restaurantId}-{timestamp}-{filename}.{ext}
│
└── restaurant-banners/      # Uploaded restaurant banners
    └── {restaurantId}-{timestamp}-{filename}.{ext}
```

---

## Key Files Quick Reference

| Purpose | File |
|---------|------|
| Database schema | `prisma/schema.prisma` |
| Prisma client | `lib/db.ts` |
| Auth config | `lib/auth.ts` |
| Restaurant auth | `lib/restaurant-auth.ts` |
| Utilities | `lib/utils.ts` |
| Global styles | `app/globals.css` |
| Admin menu editor | `app/admin/restaurants/[id]/menu/page.tsx` |
| Restaurant menu editor | `app/restaurant/menu/RestaurantMenuEditor.tsx` |
| Public menu | `app/[slug]/page.tsx` |
| Admin dashboard | `app/admin/dashboard/page.tsx` |
| Restaurant portal | `app/restaurant/page.tsx` |
| Restaurant orders | `app/restaurant/orders/OrdersClient.tsx` |
| Order history | `app/restaurant/history/OrderHistoryClient.tsx` |
