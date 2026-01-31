# Components Reference

Reference for all React components in the project.

---

## Admin Menu Editor Components

Location: `components/admin/menu-editor/`

### MenuEditorCanvas
**File:** `MenuEditorCanvas.tsx`
**Purpose:** Main container that orchestrates the entire WYSIWYG editor

**Props:**
```typescript
interface MenuEditorCanvasProps {
  restaurantId: number
}
```

**Features:**
- Fetches restaurant and menu items on mount
- Manages all editor state (restaurant, items, UI)
- Handles category drag-and-drop reordering
- Cross-category item drag and drop
- Undo functionality (stores last 20 actions)
- Auto-saves changes with status indicator (Saving.../Saved/Error)
- Delete confirmation modal (in-page, not browser confirm)
- Inline validation errors for required fields
- Category collapse/expand state management
- Coordinates all child components

---

### BannerSection
**File:** `BannerSection.tsx`
**Purpose:** Restaurant banner with image upload or auto-generated gradient

**Props:**
```typescript
interface BannerSectionProps {
  restaurant: Restaurant
  onUpdateName: (name: string) => void
  onUploadBanner: (file: File) => Promise<void>
  onRemoveBanner: () => void
  isUploading?: boolean
}
```

**Features:**
- Drag-and-drop image upload
- Click to select file
- Auto-generates gradient from restaurant name if no image
- Inline editable restaurant name overlay

---

### RestaurantInfoSection
**File:** `RestaurantInfoSection.tsx`
**Purpose:** Editable business information (address, phone, hours, description)

**Props:**
```typescript
interface RestaurantInfoSectionProps {
  restaurant: Restaurant
  onUpdate: (field: keyof Restaurant, value: string | Record<string, string>) => void
}
```

**Features:**
- Inline editable fields for address, phone, description
- Hours grid for each day of the week
- Icons for visual context

---

### HighlightsSection
**File:** `HighlightsSection.tsx`
**Purpose:** Featured items section with horizontal scroll

**Props:**
```typescript
interface HighlightsSectionProps {
  allItems: MenuItem[]
  highlightIds: number[]
  onUpdateHighlights: (ids: number[]) => void
  onEditItem: (item: MenuItem) => void
}
```

**Features:**
- Horizontal scrolling row of featured items
- Opens HighlightPickerModal to select items
- Remove button on each highlight item

---

### HighlightPickerModal
**File:** `HighlightPickerModal.tsx`
**Purpose:** Modal to select which items to feature as highlights

**Props:**
```typescript
interface HighlightPickerModalProps {
  isOpen: boolean
  onClose: () => void
  allItems: MenuItem[]
  selectedIds: number[]
  onSave: (ids: number[]) => void
}
```

**Features:**
- Search/filter items
- Groups items by category
- Multi-select with checkboxes
- Visual preview of each item

---

### CategorySection
**File:** `CategorySection.tsx`
**Purpose:** Draggable category block with horizontal item scroll

**Props:**
```typescript
interface CategorySectionProps {
  id: string
  name: string
  items: MenuItem[]
  onUpdateName: (name: string) => void
  onDelete: () => void
  onAddItem: () => void
  onEditItem: (item: MenuItem) => void
  onDeleteItem: (item: MenuItem) => void
  onDuplicateItem?: (item: MenuItem) => void
  onUpdateItemField?: (item: MenuItem, field: keyof MenuItem, value: any) => void
  onItemImageChange?: (item: MenuItem, file: File) => void
  onOpenCustomizations?: (item: MenuItem) => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
}
```

**Features:**
- Drag handle for category reordering
- Inline editable category name (click to edit)
- Delete icon next to category name
- Item count badge
- Add Item button
- Collapse/expand toggle outside the card
- Droppable zone for cross-category item movement
- Contains HorizontalScroller with MenuItemCards

---

### MenuItemCard
**File:** `MenuItemCard.tsx`
**Purpose:** Sortable menu item card for the editor

**Props:**
```typescript
interface MenuItemCardProps {
  item: MenuItem
  onEdit: () => void
  onDelete: () => void
  onDuplicate?: () => void
  onUpdateField?: (field: keyof MenuItem, value: any) => void
  onImageChange?: (file: File) => void
  onOpenCustomizations?: () => void
  isDragging?: boolean
}
```

**Features:**
- Entire card is draggable (no separate drag handle)
- Image or gradient placeholder with hover overlay for image change
- Status badges (HIDDEN, CUSTOMIZABLE)
- Hover shows action icons: customizations, duplicate, delete
- Inline editing for name, price, description when onUpdateField provided
- Uses @dnd-kit/sortable

**Also exports:** `MenuItemCardStatic` - Non-sortable version for highlights

---

### ItemEditPanel
**File:** `ItemEditPanel.tsx`
**Purpose:** Slide-out panel for full menu item editing

**Props:**
```typescript
interface ItemEditPanelProps {
  isOpen: boolean
  item: MenuItem | null
  categories: string[]
  restaurantId: number
  onClose: () => void
  onSave: (item: Partial<MenuItem> & { id?: number }) => Promise<void>
}
```

**Features:**
- Image upload with preview
- All item fields (name, price, description, category)
- Visibility toggle
- Full customizations builder (groups + options)
- Validation with error display

---

### InlineEditableText
**File:** `InlineEditableText.tsx`
**Purpose:** Reusable click-to-edit text component

**Props:**
```typescript
interface InlineEditableTextProps {
  value: string
  onSave: (value: string) => void
  placeholder?: string
  className?: string
  inputClassName?: string
  multiline?: boolean
  maxLength?: number
}
```

**Features:**
- Click text to enter edit mode
- Escape to cancel, Enter to save (single line)
- Click outside to save
- Supports multiline (textarea)
- Shows placeholder when empty

---

### AddButton
**File:** `AddButton.tsx`
**Purpose:** Reusable + button component

**Props:**
```typescript
interface AddButtonProps {
  onClick: () => void
  label?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'secondary' | 'ghost'
  className?: string
}
```

**Features:**
- Three sizes (sm/md/lg)
- Three variants (primary/secondary/ghost)
- Optional text label
- Plus icon

---

### HorizontalScroller
**File:** `HorizontalScroller.tsx`
**Purpose:** 2-row horizontal scroll with arrow navigation

**Props:**
```typescript
interface HorizontalScrollerProps {
  children: ReactNode
  className?: string
  itemWidth?: number  // default: 280
  rows?: number       // default: 2
}
```

**Features:**
- CSS Grid with auto-flow column
- Left/right arrow buttons (appear on hover)
- Gradient fade overlays
- Hides scrollbar
- Configurable item width and row count

---

## Other Admin Components

### RestaurantCard
**File:** `components/admin/RestaurantCard.tsx`
**Purpose:** Restaurant card on admin dashboard

### LogoutButton
**File:** `components/admin/LogoutButton.tsx`
**Purpose:** Sign out button

### CopyButton
**File:** `components/admin/CopyButton.tsx`
**Purpose:** Copy text to clipboard button

---

## Public Components

### MenuSection
**File:** `components/menu/MenuSection.tsx`
**Purpose:** Main menu display with categories, add to cart, and floating cart button

**Props:**
```typescript
interface MenuSectionProps {
  categoryGroups: CategoryGroup[]
  highlightItems: MenuItem[]
  restaurant: RestaurantInfo
}
```

**Features:**
- Displays menu items grouped by category
- "Add to Cart" buttons on each item
- Opens AddToCartModal for items with customizations
- Floating cart button with item count badge
- Integrates with cart context

---

## Cart Components

### CartContext / CartProvider
**File:** `components/cart/CartContext.tsx`
**Purpose:** React context for global cart state management

**Exports:**
- `CartProvider` - Wrap app to provide cart state
- `useCart` - Hook to access cart state and actions

**Hook returns:**
```typescript
{
  cart: Cart | null
  addItem: (item, restaurant) => void
  updateQuantity: (menuItemId, customizations, quantity) => void
  removeItem: (menuItemId, customizations) => void
  clearCart: () => void
  setSpecialInstructions: (instructions) => void
  itemCount: number
  isCartOpen: boolean
  openCart: () => void
  closeCart: () => void
}
```

### AddToCartModal
**File:** `components/cart/AddToCartModal.tsx`
**Purpose:** Modal for selecting customizations before adding to cart

**Props:**
```typescript
interface AddToCartModalProps {
  isOpen: boolean
  onClose: () => void
  item: CartMenuItem | null
  restaurant: RestaurantInfo
}
```

**Features:**
- Displays item info (name, description, base price)
- Radio buttons for single-select customization groups
- Checkboxes for multi-select groups
- Required groups marked with asterisk
- Price delta shown next to options
- Quantity selector
- Real-time total price calculation
- Validation before add

### CartItem
**File:** `components/cart/CartItem.tsx`
**Purpose:** Individual cart item display for use in CartDrawer

**Props:**
```typescript
interface CartItemProps {
  item: CartItem
}
```

**Features:**
- Item name and customizations
- Quantity +/- controls
- Line total display
- Remove button

### CartDrawer
**File:** `components/cart/CartDrawer.tsx`
**Purpose:** Shopping cart slide-out drawer

**Features:**
- Header with restaurant name and close button
- Empty state with "Browse Menu" button
- Scrollable list of CartItem components
- Clear cart button
- Sticky footer with subtotal
- Checkout button linking to `/{slug}/checkout`

---

## Import Patterns

```typescript
// Import from menu-editor barrel
import { MenuEditorCanvas, BannerSection, MenuItem } from '@/components/admin/menu-editor'

// Import individual component
import MenuEditorCanvas from '@/components/admin/menu-editor/MenuEditorCanvas'

// Import types only
import type { Restaurant, MenuItem, CustomizationGroup } from '@/components/admin/menu-editor/types'

// Import from cart barrel
import { CartProvider, useCart, AddToCartModal, CartDrawer } from '@/components/cart'

// Import cart types
import type { CartItem, Cart, SelectedCustomization, RestaurantInfo, CartMenuItem } from '@/components/cart'
```
