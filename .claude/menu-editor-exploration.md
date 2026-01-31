# Menu Editor - Implementation Details

Reference document for the admin menu editor feature.

---

## Current Implementation

### Location
- **Page**: `app/admin/restaurants/[id]/menu/page.tsx`
- **Route**: `/admin/restaurants/{id}/menu`

### Current UI Structure
- Tab-based interface with "Inventory" and "New Item" tabs
- Inventory tab shows a table list of all menu items
- New Item tab has a form for creating/editing items
- Industrial/minimal design theme (gray-800/gray-900 colors, uppercase labels)

### Current Features
- Create/edit/delete menu items
- Image upload (stored in `public/menu-images/`)
- Category field (text input with autocomplete from existing categories)
- Visibility toggle (active/hidden)
- Customization builder (groups with options, single/multiple selection)

### Current Limitations
- No WYSIWYG preview - can't see what published menu looks like
- Categories are just text fields, not managed entities
- No category ordering
- No "Menu Highlights" or featured items section
- No drag-and-drop reordering
- Table-based UI, not visual/canvas-like

---

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/admin/restaurants/{id}` | Fetch restaurant details |
| GET | `/api/admin/menu-items?restaurantId={id}` | Fetch all menu items |
| POST | `/api/admin/menu-items` | Create menu item |
| PUT | `/api/admin/menu-items/{id}` | Update menu item |
| DELETE | `/api/admin/menu-items/{id}` | Delete menu item |
| POST | `/api/admin/menu-items/upload` | Upload item image |

---

## Data Structures

### MenuItem (Database)
```
id             Int       @id @default(autoincrement())
restaurant_id  Int       FK to Restaurant
name           String
price          Float
image_url      String?
description    String?
category       String?
is_active      Boolean   @default(true)
customizations Json?
created_at     DateTime  @default(now())
```

### TypeScript Interfaces
```typescript
interface MenuItem {
  id: number
  restaurant_id: number
  name: string
  price: number
  image_url: string | null
  description?: string | null
  category?: string | null
  is_active?: boolean
  customizations?: CustomizationGroup[] | null
}

interface CustomizationGroup {
  id: string
  name: string
  selection_type: 'single' | 'multiple'
  required: boolean
  options: CustomizationOption[]
}

interface CustomizationOption {
  id: string
  label: string
  price_delta: number
}
```

---

## Image Handling

- Upload endpoint: `POST /api/admin/menu-items/upload`
- Accepts: FormData with `image` field
- Validation: JPG, PNG, WebP only, max 5MB
- Storage: `public/menu-images/{restaurantId}-{timestamp}-{filename}`
- Returns: `{ url: "/menu-images/..." }`
- Cleanup: Images deleted when menu item is deleted

---

## Public Menu Page

- **Location**: `app/[slug]/page.tsx`
- **Route**: `/{restaurant-slug}` (e.g., `/golden-dragon-kitchen`)
- **Components used**:
  - `components/menu/MenuItemCard.tsx` - Item display card
  - `components/menu/CustomizationSelector.tsx` - Customization UI
  - `components/cart/CartDrawer.tsx` - Shopping cart

---

## New Visual Menu Editor - Requirements

### Design Goals
- WYSIWYG canvas-like editor (see what customers see)
- Top-down layout mimicking published menu
- Super easy to navigate and use

### Sections (top to bottom)
1. **Restaurant Banner** - Uploadable image, auto-generate if none
2. **Restaurant Info** - Name, address, etc.
3. **Menu Highlights** - Manually curated featured items (selected from existing items)
4. **Categories** - Drag-and-drop reorderable sections
   - Each category has horizontal 2-row scrolling item display
   - Left/right arrow navigation
   - "+" button to add items
5. **Add Category Button** - Create new categories on the fly

### Editing Style
- Inline editing (click to edit, like Notion)
- Visual "+" buttons for adding categories and items

### New Data Requirements
- Category ordering (new field or separate table)
- Menu highlights selection (array of item IDs)
- Restaurant banner image (new field on Restaurant table)
- Restaurant address/info fields (may need schema update)

---

## Implementation Complete

### Schema Changes Applied (prisma/schema.prisma)

**Restaurant model additions:**
```prisma
address            String?
phone              String?
description        String?
hours              Json?      // { monday: "9AM-9PM", ... }
banner_image_url   String?
highlight_item_ids Json?      // Array of menu item IDs
category_order     Json?      // Array of category names in order
```

**MenuItem model additions:**
```prisma
sort_order     Int    @default(0)  // Order within category
@@index([restaurant_id, category, sort_order])
```

### New Components Created

```
components/admin/menu-editor/
├── index.ts                    # Barrel exports
├── types.ts                    # TypeScript interfaces
├── MenuEditorCanvas.tsx        # Main container (orchestrates all sections)
├── BannerSection.tsx           # Banner upload with gradient fallback
├── RestaurantInfoSection.tsx   # Inline editable business info
├── HighlightsSection.tsx       # Featured items horizontal row
├── HighlightPickerModal.tsx    # Modal to select highlight items
├── CategorySection.tsx         # Drag-and-drop category with items
├── MenuItemCard.tsx            # Sortable item card
├── ItemEditPanel.tsx           # Slide-out panel for full item editing
├── InlineEditableText.tsx      # Click-to-edit text component
├── AddButton.tsx               # Reusable + button
└── HorizontalScroller.tsx      # 2-row horizontal scroll with arrows
```

### API Endpoints Updated/Created

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/admin/restaurants/[id]` | PUT | Update restaurant info, highlights, category_order |
| `/api/admin/restaurants/[id]/banner` | POST | Upload banner image |
| `/api/admin/restaurants/[id]/banner` | DELETE | Remove banner image |

### Pages Updated

- `app/admin/restaurants/[id]/menu/page.tsx` - Now uses MenuEditorCanvas
- `app/[slug]/page.tsx` - Updated with categories, highlights, banner support

### Dependencies Added

```json
"@dnd-kit/core": "^x.x.x"
"@dnd-kit/sortable": "^x.x.x"
"@dnd-kit/utilities": "^x.x.x"
```

---

## Post-Implementation Notes

**To apply database changes:**
```bash
npx prisma db push
```

**Image Storage:**
- Menu item images: `public/menu-images/`
- Restaurant banners: `public/restaurant-banners/`

---

## Menu Editor Style Update (Jan 2026)

The menu editor was updated to match the live public menu view exactly.

### Design System

**Color Palette:** Uses `neutral-*` colors (matching live menu)
- `neutral-900` - primary text, buttons
- `neutral-500` - secondary text, descriptions
- `neutral-200` - borders
- `neutral-100` - backgrounds, badges

**Typography:**
- Category headers: `text-2xl font-semibold text-neutral-900`
- Item names: `font-medium text-neutral-900`
- Prices: `text-base font-semibold text-neutral-900`
- Descriptions: `text-sm text-neutral-500`

**Card Style:**
- `bg-white border border-neutral-200 rounded-xl`
- Hover: `hover:border-neutral-300 hover:shadow-sm`

**Buttons:**
- Primary: `h-8 px-4 text-sm font-medium rounded-full bg-neutral-900 text-white`
- Secondary: borders and neutral text

### Component Changes

1. **MenuEditorCanvas.tsx**
   - White background (`bg-white`)
   - Max width `max-w-5xl` (matches live)
   - Neutral color scheme throughout

2. **MenuItemCard.tsx**
   - Horizontal layout (content left, image right)
   - Matches live `article` card structure
   - Image size: `w-24 h-24` (matches live)
   - Edit controls appear on hover

3. **CategorySection.tsx**
   - Simple section layout (no card wrapper)
   - Grid: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`
   - Category header matches live style
   - Drag/edit controls appear on hover

4. **HighlightsSection.tsx**
   - Matches live "Popular" section exactly
   - Horizontal scroll with arrow navigation
   - Card style: vertical with image top

5. **BannerSection.tsx**
   - Matches live hero banner dimensions
   - Height: `h-[280px] md:h-[360px]` (with image)
   - Gradient overlay: `from-black/70 via-black/20 to-transparent`

### Editor-Only Features (Overlay on Live Style)

- Hover action buttons (top-right of cards)
- Inline text editing (click to edit)
- Drag handles (appear on hover)
- Add item placeholders
- Upload overlays on images
- Status badges (Hidden, Options)
