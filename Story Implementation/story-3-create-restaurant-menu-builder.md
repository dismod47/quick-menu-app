# Story 3: Create Restaurant & Menu Builder

Status: ready-for-dev

## Story

As an **admin user (software owner)**,
I want **to create new restaurants with unique URLs and build their menus with items**,
so that **I can fully onboard a restaurant client with a complete menu ready for customer orders**.

## Acceptance Criteria

1. **Create Restaurant Form Implemented**
   - Form accessible at `/admin/restaurants/new`
   - Input field for restaurant name (required)
   - Auto-generates URL slug from name (e.g., "Pizza Palace" → "pizza-palace")
   - Displays preview of generated order URL (e.g., "yourapp.com/pizza-palace")
   - Submit button creates restaurant in database
   - Client-side validation (required fields, slug format)
   - Redirects to menu builder on successful creation

2. **Restaurant Creation Logic Working**
   - Restaurant saved to Restaurants table with name and slug
   - Slug is URL-safe (lowercase, hyphens, no special chars)
   - Duplicate slug detection (prevents conflicts)
   - Created_at timestamp automatically set
   - Returns restaurant ID for menu builder redirect
   - Error handling for database failures

3. **Menu Builder Page Created**
   - Accessible at `/admin/restaurants/[id]/menu`
   - Displays restaurant name at top
   - Shows current menu items in list/table format
   - Form to add new menu items
   - Ability to edit existing menu items
   - Ability to delete menu items
   - "Done" button to return to admin dashboard

4. **Add Menu Item Form Working**
   - Input fields: Item name, Price, Image upload
   - Name field (text, required)
   - Price field (number, required, supports decimals)
   - Image upload button (accept jpg, png, webp)
   - Preview uploaded image before saving
   - Submit adds item to menu and displays in list
   - Form clears after successful add

5. **Image Upload and Storage Implemented**
   - Images stored in `/public/menu-images/` folder
   - Filename format: `{restaurant-id}-{timestamp}-{original-name}`
   - Validation: Max file size (e.g., 5MB), allowed types (jpg/png/webp)
   - Image URL stored in database (relative path)
   - Display thumbnail in menu item list
   - Handle upload errors gracefully

6. **Menu Item Management Features**
   - Edit: Click item to populate form with existing data, update on submit
   - Delete: Confirm dialog before deletion, removes item from DB and image from filesystem
   - Display: Shows item name, price (formatted as currency), image thumbnail
   - Empty state: "No menu items yet. Add your first item!"
   - List updates immediately after add/edit/delete

7. **Navigation and Dashboard Integration**
   - Admin dashboard shows "Add Restaurant" button linking to `/admin/restaurants/new`
   - Restaurant list on dashboard includes "Edit Menu" link for each restaurant
   - Breadcrumb or back link on menu builder to return to dashboard
   - "Done" button on menu builder redirects to `/admin/dashboard`

## Tasks / Subtasks

- [ ] **Task 1: Create Restaurant Form Page** (AC: #1)
  - [ ] Create `/app/admin/restaurants/new/page.tsx`
  - [ ] Add restaurant name input field with validation
  - [ ] Implement slug auto-generation logic (client-side)
  - [ ] Display slug preview and full URL preview
  - [ ] Add submit button and form handling
  - [ ] Show validation errors clearly
  - [ ] Style form with Tailwind (consistent with login page)

- [ ] **Task 2: Implement Restaurant Creation API** (AC: #2)
  - [ ] Create API route `/app/api/admin/restaurants/route.ts` (POST)
  - [ ] Validate restaurant name on server
  - [ ] Generate URL-safe slug (server-side validation)
  - [ ] Check for duplicate slugs in database
  - [ ] Insert restaurant into Restaurants table
  - [ ] Return restaurant ID and slug in response
  - [ ] Handle errors (duplicate, DB failure, etc.)

- [ ] **Task 3: Build Menu Builder Page Structure** (AC: #3)
  - [ ] Create `/app/admin/restaurants/[id]/menu/page.tsx`
  - [ ] Fetch restaurant by ID from database
  - [ ] Display restaurant name in header
  - [ ] Create layout with current menu items section
  - [ ] Add "Add New Item" form section
  - [ ] Add "Done" button that redirects to dashboard
  - [ ] Handle invalid restaurant ID (404)

- [ ] **Task 4: Create Add Menu Item Form** (AC: #4)
  - [ ] Add form fields: name (text), price (number), image (file)
  - [ ] Implement client-side form validation
  - [ ] Add image preview functionality
  - [ ] Create submit handler for add item
  - [ ] Clear form after successful submission
  - [ ] Display success/error messages
  - [ ] Test with various input combinations

- [ ] **Task 5: Implement Image Upload Logic** (AC: #5)
  - [ ] Create API route `/app/api/admin/menu-items/upload/route.ts` (POST)
  - [ ] Validate file type (jpg, png, webp)
  - [ ] Validate file size (max 5MB)
  - [ ] Create `/public/menu-images/` directory if not exists
  - [ ] Generate unique filename with restaurant ID and timestamp
  - [ ] Save file to filesystem using Node.js fs module
  - [ ] Return relative image path for database storage
  - [ ] Handle upload errors (size, type, filesystem)

- [ ] **Task 6: Implement Menu Item CRUD API** (AC: #6)
  - [ ] Create API route `/app/api/admin/menu-items/route.ts`
  - [ ] POST: Create new menu item with image path
  - [ ] GET: Fetch all items for a restaurant
  - [ ] PUT: Update existing menu item
  - [ ] DELETE: Remove item and delete image file
  - [ ] Validate restaurant_id association
  - [ ] Handle database errors gracefully

- [ ] **Task 7: Build Menu Item List Display** (AC: #6)
  - [ ] Create component to display menu items
  - [ ] Show item name, formatted price ($X.XX), image thumbnail
  - [ ] Add edit button for each item (populates form)
  - [ ] Add delete button with confirmation dialog
  - [ ] Implement empty state message
  - [ ] Make layout responsive (mobile-friendly)
  - [ ] Test real-time updates after actions

- [ ] **Task 8: Integrate with Admin Dashboard** (AC: #7)
  - [ ] Update `/app/admin/dashboard/page.tsx`
  - [ ] Add "Add Restaurant" button at top of dashboard
  - [ ] Add "Edit Menu" action link to each restaurant in list
  - [ ] Link to `/admin/restaurants/new` and `/admin/restaurants/[id]/menu`
  - [ ] Test navigation flow end-to-end
  - [ ] Ensure breadcrumbs or back navigation works

## Dev Notes

### Technical Requirements

**Tech Stack:**
- **Framework:** Next.js 15 with App Router
- **Language:** TypeScript
- **Database:** Same as Stories 1-2 (SQLite or PostgreSQL)
- **File Upload:** Native Next.js API routes with Node.js fs module
- **Image Storage:** `/public/menu-images/` folder
- **Styling:** Tailwind CSS

**Environment Variables (No new additions needed):**
```
# Existing from Stories 1-2
DATABASE_URL="[connection string]"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="[secret]"
```

### Slug Generation Logic

**Client-Side Slug Preview:**
```typescript
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-')          // Replace spaces with hyphens
    .replace(/-+/g, '-')           // Replace multiple hyphens with single
    .replace(/^-|-$/g, '');        // Remove leading/trailing hyphens
}

// Example: "Pizza Palace!!!" → "pizza-palace"
```

**Server-Side Duplicate Check:**
```typescript
// Check if slug already exists
const existing = await prisma.restaurant.findUnique({
  where: { slug }
});

if (existing) {
  // Option 1: Return error, ask user to modify name
  throw new Error('Restaurant with this name already exists');

  // Option 2: Auto-append number (e.g., "pizza-palace-2")
  // slug = `${slug}-${Date.now()}`;
}
```

### Image Upload Implementation

**File Upload API Route:**
```typescript
// app/api/admin/menu-items/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('image') as File;
  const restaurantId = formData.get('restaurantId') as string;

  // Validate file
  if (!file) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
  }

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return NextResponse.json({ error: 'File too large' }, { status: 400 });
  }

  // Create directory if not exists
  const uploadDir = path.join(process.cwd(), 'public', 'menu-images');
  await mkdir(uploadDir, { recursive: true });

  // Generate unique filename
  const timestamp = Date.now();
  const filename = `${restaurantId}-${timestamp}-${file.name}`;
  const filepath = path.join(uploadDir, filename);

  // Save file
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  await writeFile(filepath, buffer);

  // Return relative path for database
  const imageUrl = `/menu-images/${filename}`;
  return NextResponse.json({ imageUrl });
}
```

**Client-Side Upload Handler:**
```typescript
async function handleImageUpload(file: File, restaurantId: number) {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('restaurantId', restaurantId.toString());

  const response = await fetch('/api/admin/menu-items/upload', {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Upload failed');
  }

  const { imageUrl } = await response.json();
  return imageUrl;
}
```

### Database Queries

**Create Restaurant:**
```typescript
const restaurant = await prisma.restaurant.create({
  data: {
    name: 'Pizza Palace',
    slug: 'pizza-palace',
    created_at: new Date()
  }
});
```

**Create Menu Item:**
```typescript
const menuItem = await prisma.menuItem.create({
  data: {
    restaurant_id: restaurantId,
    name: 'Margherita Pizza',
    price: 12.99,
    image_url: '/menu-images/1-1234567890-pizza.jpg'
  }
});
```

**Fetch Menu Items for Restaurant:**
```typescript
const menuItems = await prisma.menuItem.findMany({
  where: { restaurant_id: restaurantId },
  orderBy: { id: 'asc' }
});
```

**Update Menu Item:**
```typescript
await prisma.menuItem.update({
  where: { id: itemId },
  data: { name, price, image_url }
});
```

**Delete Menu Item (with image cleanup):**
```typescript
import { unlink } from 'fs/promises';
import path from 'path';

// Fetch item to get image path
const item = await prisma.menuItem.findUnique({ where: { id: itemId } });

// Delete from database
await prisma.menuItem.delete({ where: { id: itemId } });

// Delete image file
if (item?.image_url) {
  const imagePath = path.join(process.cwd(), 'public', item.image_url);
  try {
    await unlink(imagePath);
  } catch (error) {
    console.error('Failed to delete image:', error);
    // Don't throw - database deletion succeeded
  }
}
```

### UI Component Requirements

**Create Restaurant Form (`/admin/restaurants/new`):**
- Clean, centered form layout
- Restaurant name input (text, autofocus)
- Slug preview displayed below name input (read-only or disabled)
- Full URL preview: "Orders will be available at: yourapp.com/pizza-palace"
- Submit button ("Create Restaurant")
- Cancel/Back button to dashboard
- Loading state during submission
- Success message before redirect

**Menu Builder Page (`/admin/restaurants/[id]/menu`):**
- Header: Restaurant name + "Done" button (right aligned)
- Current Menu Items section:
  - Table or card grid layout
  - Columns: Image thumbnail (100px), Name, Price, Actions (Edit/Delete)
  - Empty state: "No menu items yet. Add your first item below!"
- Add New Item form:
  - Section header: "Add Menu Item"
  - Name input (text, required)
  - Price input (number, step 0.01, required)
  - Image upload button with preview
  - "Add Item" submit button
  - Clear form after add
- Responsive: Stack form below items on mobile

**Menu Item Display:**
- Image: Thumbnail (100x100px, object-fit: cover)
- Name: Bold, larger text
- Price: Formatted as $12.99 (always 2 decimals)
- Edit button: Opens item in form (or inline edit)
- Delete button: Shows confirmation modal ("Delete 'Item Name'?")

**Admin Dashboard Updates:**
- "Add Restaurant" button: Primary CTA at top of page
- Restaurant list: Add "Edit Menu" link/button to each row
- Consistent button styling throughout

### Form Validation

**Restaurant Name:**
- Required: "Restaurant name is required"
- Min length 2 characters: "Name too short"
- Max length 100 characters: "Name too long"

**Menu Item Name:**
- Required: "Item name is required"
- Max length 200 characters

**Menu Item Price:**
- Required: "Price is required"
- Must be positive number: "Price must be greater than 0"
- Max value: 9999.99 (reasonable upper limit)

**Image Upload:**
- Required for add (optional for edit if image exists)
- File type: "Please upload JPG, PNG, or WebP image"
- File size: "Image must be smaller than 5MB"

### Security Considerations

1. **File Upload Security:**
   - Validate MIME type on server (don't trust client)
   - Limit file size to prevent DOS
   - Sanitize filename (remove path traversal characters)
   - Store outside web root if possible (but use /public for simplicity in MVP)

2. **Database Security:**
   - Validate restaurant_id belongs to valid restaurant
   - Use parameterized queries (Prisma does this)
   - Prevent SQL injection in slug generation

3. **Access Control:**
   - All routes must check admin role (requireAdmin from Story 2)
   - Validate restaurant ownership (admin owns all, but good practice)

4. **Input Sanitization:**
   - Sanitize restaurant name and menu item names
   - Validate price is valid number
   - Prevent XSS in displayed content

### Common Pitfalls to Avoid

1. **Slug Collisions** - Always check for duplicates before creating
2. **Image Orphans** - Clean up image files when deleting menu items
3. **Large File Uploads** - Enforce size limits on both client and server
4. **Missing Image Preview** - Users should see image before submitting
5. **Form Not Clearing** - Reset form state after successful add
6. **Broken Image Paths** - Use correct relative paths (`/menu-images/...`)
7. **No Loading States** - Show spinners during uploads and submissions
8. **Missing Confirmations** - Always confirm delete operations
9. **Price Formatting** - Display prices consistently ($X.XX format)
10. **Mobile Layout Issues** - Test image upload and form on mobile devices

### Architecture Compliance

- **Server Components:** Use for data fetching (restaurant list, menu items)
- **Client Components:** Forms need 'use client' for state and handlers
- **API Routes:** All mutations (create, update, delete) via API routes
- **File System:** Use Node.js fs module (only available in API routes/server)
- **Type Safety:** Define Restaurant and MenuItem TypeScript interfaces

### File Structure for This Story

```
app/
├── admin/
│   ├── dashboard/
│   │   └── page.tsx (updated: add "Add Restaurant" button, "Edit Menu" links)
│   └── restaurants/
│       ├── new/
│       │   └── page.tsx (new: create restaurant form)
│       └── [id]/
│           └── menu/
│               └── page.tsx (new: menu builder)
├── api/
│   └── admin/
│       ├── restaurants/
│       │   └── route.ts (new: POST create restaurant)
│       └── menu-items/
│           ├── route.ts (new: POST/PUT/DELETE menu items)
│           └── upload/
│               └── route.ts (new: POST image upload)
lib/
├── utils.ts (new: slug generation, price formatting helpers)
└── db.ts (existing)
components/
└── admin/
    ├── MenuItemForm.tsx (optional: form component)
    └── MenuItemList.tsx (optional: list component)
public/
└── menu-images/ (new: image storage folder)
    └── .gitkeep (ensure folder exists in git)
```

### TypeScript Interfaces

```typescript
// types/index.ts or lib/types.ts
export interface Restaurant {
  id: number;
  name: string;
  slug: string;
  created_at: Date;
}

export interface MenuItem {
  id: number;
  restaurant_id: number;
  name: string;
  price: number; // Store as number, format for display
  image_url: string;
}

// Form state interfaces
export interface MenuItemFormData {
  name: string;
  price: string; // Keep as string in form, convert to number on submit
  image: File | null;
}

export interface RestaurantFormData {
  name: string;
  slug: string; // Auto-generated from name
}
```

### Helper Functions

**Price Formatting:**
```typescript
export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

// Usage: formatPrice(12.5) → "$12.50"
```

**Slug Validation:**
```typescript
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}
```

**Image URL Display:**
```typescript
// In component:
<img
  src={menuItem.image_url}
  alt={menuItem.name}
  className="w-24 h-24 object-cover rounded"
/>
```

### Testing Requirements

**Manual Testing Checklist:**
- [ ] Visit `/admin/dashboard` - "Add Restaurant" button visible
- [ ] Click "Add Restaurant" - redirects to `/admin/restaurants/new`
- [ ] Enter restaurant name - slug auto-generates correctly
- [ ] Submit form - restaurant created in database
- [ ] Redirects to menu builder at `/admin/restaurants/[id]/menu`
- [ ] Restaurant name displays in menu builder header
- [ ] Add menu item form displays correctly
- [ ] Upload image - preview shows before submit
- [ ] Submit item - saves to database and displays in list
- [ ] Add second item - appears in list below first
- [ ] Click edit on item - form populates with item data
- [ ] Update item - changes reflect in list
- [ ] Click delete - confirmation dialog appears
- [ ] Confirm delete - item removed from list and image deleted
- [ ] Click "Done" - returns to admin dashboard
- [ ] Dashboard shows new restaurant with "Edit Menu" link
- [ ] Click "Edit Menu" - returns to menu builder for that restaurant
- [ ] Test with duplicate restaurant name - shows error
- [ ] Test image upload with invalid file type - shows error
- [ ] Test image upload with oversized file - shows error

**Edge Cases to Test:**
- Restaurant name with special characters (emojis, accents)
- Very long restaurant names
- Very long menu item names
- Price with more than 2 decimal places (should round)
- Price of 0 or negative (should reject)
- Uploading image without selecting file
- Deleting item when image file doesn't exist
- Navigating directly to `/admin/restaurants/999/menu` (invalid ID)
- Creating multiple items with same name (should be allowed)
- Menu builder with 20+ items (pagination not needed for MVP, but test scroll)

### Project Context Reference

**Dependency Chain:**
- **Depends on:** Stories 1-2 (database, authentication, admin dashboard)
- **Enables:** Story 4 (restaurant account creation - uses restaurant data)
- **Enables:** Story 5 (customer order page - displays menu items)

**Three-User System (from brainstorming):**
- **Admin (You):** This story completes core admin onboarding workflow ✅
- **Restaurant:** Next story will create restaurant accounts and dashboard
- **Customer:** Future story will build order page using this menu data

**Admin Workflow After This Story:**
1. Login to admin portal ✅ (Story 2)
2. Add new restaurant ✅ (This story)
3. Build restaurant menu ✅ (This story)
4. Create restaurant account ❌ (Story 4)
5. Share order link with restaurant ❌ (Story 4)

**Data Flow:**
- Admin creates Restaurant → generates slug → creates order URL
- Admin adds MenuItems → links to Restaurant → displayed on customer order page
- Images stored in /public → accessible via URL → displayed to customers

### References

- [Next.js File Upload](https://nextjs.org/docs/app/building-your-application/routing/route-handlers#request-body-formdata) - FormData handling in API routes
- [Node.js fs Promises](https://nodejs.org/api/fs.html#promises-api) - File system operations
- [MDN FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData) - Client-side file upload
- [Source: Story Documentation/story-3-instructions.md] - Original requirements

### Success Criteria Summary

**This story is complete when:**
1. Admin can create a new restaurant at `/admin/restaurants/new`
2. Restaurant slug auto-generates from name and is URL-safe
3. Duplicate restaurant names are prevented
4. Menu builder accessible at `/admin/restaurants/[id]/menu`
5. Admin can add menu items with name, price, and image
6. Images upload successfully to `/public/menu-images/`
7. Menu items display in list with thumbnail, name, formatted price
8. Admin can edit existing menu items
9. Admin can delete menu items (with confirmation)
10. Image files are deleted when menu item is deleted
11. "Done" button returns to admin dashboard
12. Dashboard integrates "Add Restaurant" and "Edit Menu" links
13. All form validations work correctly
14. All manual tests pass

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

- [ ] Create restaurant form implemented and working
- [ ] Slug generation logic working (client and server)
- [ ] Restaurant creation API route created
- [ ] Menu builder page created and styled
- [ ] Add menu item form working
- [ ] Image upload API route implemented
- [ ] Images saving to /public/menu-images/ correctly
- [ ] Menu item list displaying with thumbnails
- [ ] Edit menu item functionality working
- [ ] Delete menu item with confirmation working
- [ ] Image file cleanup on delete working
- [ ] Dashboard integrated with new buttons/links
- [ ] All form validations working
- [ ] All manual tests passed
- [ ] README updated with new functionality

### File List

_To be filled by dev agent with actual files created_

**Expected files:**
- `app/admin/dashboard/page.tsx` - Updated with "Add Restaurant" button
- `app/admin/restaurants/new/page.tsx` - Create restaurant form
- `app/admin/restaurants/[id]/menu/page.tsx` - Menu builder page
- `app/api/admin/restaurants/route.ts` - Restaurant creation API
- `app/api/admin/menu-items/route.ts` - Menu item CRUD API
- `app/api/admin/menu-items/upload/route.ts` - Image upload API
- `lib/utils.ts` - Helper functions (slug generation, price formatting)
- `types/index.ts` - TypeScript interfaces (Restaurant, MenuItem)
- `components/admin/MenuItemForm.tsx` - Menu item form component (optional)
- `components/admin/MenuItemList.tsx` - Menu item list component (optional)
- `public/menu-images/.gitkeep` - Ensure directory exists
- `README.md` - Updated with Story 3 instructions
