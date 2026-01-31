# Story 7: Customer Order Page & Menu Display

Status: ready-for-dev

## Story

As a **customer**,
I want **to visit a restaurant's unique URL and see their menu with items and prices**,
so that **I can browse what's available and decide what to order**.

## Acceptance Criteria

1. **Dynamic Route with Slug Validation**
   - Route at `/[restaurant-slug]` loads restaurant by slug
   - Invalid slug shows custom 404 page
   - Slug lookup is case-insensitive
   - URL format: `yourapp.com/pizza-palace`

2. **Menu Display**
   - Shows restaurant name at top
   - Lists all menu items for that restaurant
   - Each item shows: image, name, price
   - Mobile-first responsive layout (looks good on phones)
   - Graceful handling if restaurant has no menu items

3. **Order Now Button**
   - Each menu item has "Order Now" button
   - Clicking navigates to `/[restaurant-slug]/checkout`
   - Button passes item_id to checkout page

4. **Performance & UX**
   - Page loads in < 2 seconds
   - Images optimized (Next.js Image component)
   - SEO-friendly (restaurant name in page title)

## Tasks / Subtasks

- [ ] **Task 1: Create Dynamic Route** (AC: #1)
  - [ ] Create `/app/[restaurant-slug]/page.tsx`
  - [ ] Fetch restaurant by slug from database
  - [ ] Return `notFound()` if slug invalid
  - [ ] Set page metadata (title, description)

- [ ] **Task 2: Fetch and Display Menu** (AC: #2)
  - [ ] Query menu items for restaurant_id
  - [ ] Create MenuItemCard component
  - [ ] Display: image (Image component), name, price
  - [ ] Grid layout (responsive: 1 col mobile, 2+ desktop)
  - [ ] Show restaurant name as heading

- [ ] **Task 3: Add Order Now Button** (AC: #3)
  - [ ] Add button to MenuItemCard component
  - [ ] Link to `/[restaurant-slug]/checkout?item_id={id}`
  - [ ] Style as primary CTA button

- [ ] **Task 4: Test Complete Flow** (AC: All)
  - [ ] Visit valid restaurant URL → Menu displays
  - [ ] Visit invalid URL → 404 page shows
  - [ ] Click "Order Now" → Redirects to checkout with item_id
  - [ ] Test on mobile device
  - [ ] Verify images load correctly
  - [ ] Check page performance (Lighthouse)

## Dev Notes

### Technical Requirements

**Tech Stack:**
- Next.js 15 App Router (dynamic routes)
- TypeScript
- Prisma ORM (database queries)
- Tailwind CSS (styling)
- next/image (optimized images)

### Dynamic Route Implementation

**File:** `/app/[restaurant-slug]/page.tsx`

```typescript
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import MenuItemCard from '@/components/customer/MenuItemCard';

interface PageProps {
  params: {
    'restaurant-slug': string;
  };
}

export async function generateMetadata({ params }: PageProps) {
  const slug = params['restaurant-slug'];
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: slug.toLowerCase() }
  });

  return {
    title: restaurant?.name || 'Restaurant Not Found',
    description: `Order online from ${restaurant?.name}`
  };
}

export default async function RestaurantMenuPage({ params }: PageProps) {
  const slug = params['restaurant-slug'];

  // Fetch restaurant by slug
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: slug.toLowerCase() },
    include: {
      menu_items: true
    }
  });

  // Handle invalid slug
  if (!restaurant) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">{restaurant.name}</h1>

      {restaurant.menu_items.length === 0 ? (
        <p className="text-gray-500">No menu items available yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurant.menu_items.map(item => (
            <MenuItemCard
              key={item.id}
              item={item}
              restaurantSlug={slug}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

### MenuItemCard Component

**File:** `/components/customer/MenuItemCard.tsx`

```typescript
'use client';

import Image from 'next/image';
import Link from 'next/link';

interface MenuItem {
  id: number;
  name: string;
  price: number;
  image_url: string;
}

interface MenuItemCardProps {
  item: MenuItem;
  restaurantSlug: string;
}

export default function MenuItemCard({ item, restaurantSlug }: MenuItemCardProps) {
  return (
    <div className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition">
      <div className="relative h-48 w-full">
        <Image
          src={item.image_url || '/placeholder-food.jpg'}
          alt={item.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

      <div className="p-4">
        <h3 className="text-xl font-semibold mb-2">{item.name}</h3>
        <p className="text-2xl font-bold text-green-600 mb-4">
          ${item.price.toFixed(2)}
        </p>

        <Link
          href={`/${restaurantSlug}/checkout?item_id=${item.id}`}
          className="block w-full bg-blue-600 text-white text-center py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Order Now
        </Link>
      </div>
    </div>
  );
}
```

### Custom 404 Page

**File:** `/app/[restaurant-slug]/not-found.tsx`

```typescript
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Restaurant Not Found</h1>
        <p className="text-gray-600 mb-8">
          The restaurant you're looking for doesn't exist or the link is invalid.
        </p>
        <Link
          href="/"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
```

### Database Query Pattern

```typescript
// Fetch restaurant with menu items
const restaurant = await prisma.restaurant.findUnique({
  where: {
    slug: slug.toLowerCase() // Case-insensitive
  },
  include: {
    menu_items: {
      orderBy: {
        created_at: 'asc' // Or custom order field
      }
    }
  }
});
```

### Image Handling

**Storage Options:**
1. **Local Storage (MVP):** `/public/uploads/menu-items/{filename}`
2. **Later:** Cloud storage (Cloudinary, AWS S3)

**Image Component Props:**
- `fill`: Makes image fill parent container
- `sizes`: Responsive sizing hints for optimization
- `priority`: Use for above-fold images
- `placeholder="blur"`: Smooth loading (if blurDataURL provided)

### Mobile-First Layout

**Responsive Grid:**
```css
/* Tailwind classes */
grid grid-cols-1      /* 1 column on mobile */
md:grid-cols-2        /* 2 columns on tablet */
lg:grid-cols-3        /* 3 columns on desktop */
gap-6                 /* Spacing between cards */
```

### SEO Optimization

```typescript
export async function generateMetadata({ params }: PageProps) {
  const restaurant = await fetchRestaurant(params.slug);

  return {
    title: `${restaurant.name} - Order Online`,
    description: `Browse the menu and order from ${restaurant.name}. Fast delivery and pickup options available.`,
    openGraph: {
      title: restaurant.name,
      description: `Order from ${restaurant.name}`,
      images: [restaurant.logo_url]
    }
  };
}
```

### Testing Requirements

**Manual Testing:**
- [ ] Visit `localhost:3000/pizza-palace` → Menu loads
- [ ] Visit `localhost:3000/invalid-slug` → 404 page
- [ ] Click "Order Now" → URL includes `?item_id=1`
- [ ] Resize browser → Layout adapts (mobile/desktop)
- [ ] Check image optimization (Network tab, file sizes < 100KB)
- [ ] Test with restaurant that has 0 menu items
- [ ] Test with restaurant that has 10+ items (scrolling)

**Performance:**
- Run Lighthouse audit (target: 90+ score)
- Check Time to First Contentful Paint < 1.5s
- Verify images are served as WebP (Next.js optimization)

### Integration Points

**Depends on:**
- Story 1: Database schema (restaurants, menu_items tables)
- Story 3: Menu items exist in database

**Enables:**
- Story 8: Checkout flow (receives item_id from Order Now button)

### Common Pitfalls to Avoid

1. **Case sensitivity:** Always use `.toLowerCase()` for slug lookup
2. **Missing images:** Provide fallback placeholder image
3. **Poor mobile UX:** Test on real mobile device, not just browser resize
4. **Slow queries:** Use `include` to fetch menu items in single query
5. **Missing alt text:** Always provide meaningful alt text for images
6. **No loading state:** Add skeleton or loading spinner for slow connections
7. **Hard-coded paths:** Use dynamic `restaurantSlug` from params
8. **Price formatting:** Use `.toFixed(2)` for consistent currency display

### File Structure

```
app/
├── [restaurant-slug]/
│   ├── page.tsx (new: main menu display page)
│   └── not-found.tsx (new: custom 404)
components/
└── customer/
    └── MenuItemCard.tsx (new: menu item display component)
public/
└── placeholder-food.jpg (new: fallback image)
```

### Success Criteria Summary

**This story is complete when:**
1. Customer can visit `/pizza-palace` and see restaurant name
2. All menu items display with image, name, price
3. "Order Now" button works and redirects to checkout
4. Invalid slug shows 404 page
5. Page is mobile-responsive
6. Images load optimally (< 100KB each)
7. Page loads in < 2 seconds
8. All manual tests pass

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

- [ ] Dynamic route created at `/app/[restaurant-slug]/page.tsx`
- [ ] Slug validation and 404 handling implemented
- [ ] Restaurant fetch by slug working
- [ ] Menu items query with include working
- [ ] MenuItemCard component created
- [ ] Image optimization with next/image implemented
- [ ] Mobile-first grid layout working
- [ ] "Order Now" button linking to checkout
- [ ] Custom 404 page created
- [ ] Page metadata/SEO configured
- [ ] Mobile testing completed
- [ ] Performance audit passed (90+)
- [ ] All acceptance criteria verified

### File List

_To be filled by dev agent with actual files created_

**Expected files:**
- `app/[restaurant-slug]/page.tsx` - Main menu page
- `app/[restaurant-slug]/not-found.tsx` - Custom 404
- `components/customer/MenuItemCard.tsx` - Menu item card
- `public/placeholder-food.jpg` - Fallback image
- `README.md` - Updated with Story 7 instructions
