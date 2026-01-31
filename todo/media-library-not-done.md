# Media Library

## Priority: Should Have

## Problem
Currently, images are uploaded one at a time directly to menu items. When onboarding a restaurant, this is slow and doesn't allow for batch uploads or image reuse.

## Expected Behavior
1. Dedicated media library panel/modal in the editor
2. Batch upload multiple images at once
3. Gallery view of all uploaded images for the restaurant
4. When editing a menu item, can pick from library OR upload new
5. Ability to delete unused images
6. Images stored in Supabase Storage

## Technical Details

### Supabase Storage Setup

**Bucket Structure:**
```
menu-images/
  └── {restaurant_id}/
      ├── image-1234567890.jpg
      ├── image-1234567891.png
      └── ...
```

**Bucket Policies:**
- Public read access (images need to be viewable on live menu)
- Authenticated write access (only logged-in admins can upload)

### Database Schema Addition

**New Table: MediaAsset**
```prisma
model MediaAsset {
  id            Int       @id @default(autoincrement())
  restaurant_id Int
  filename      String    // Original filename
  storage_path  String    // Path in Supabase Storage
  url           String    // Public URL
  size_bytes    Int
  mime_type     String    // image/jpeg, image/png, image/webp
  created_at    DateTime  @default(now())

  restaurant    Restaurant @relation(fields: [restaurant_id], references: [id], onDelete: Cascade)

  @@index([restaurant_id])
}
```

### New API Endpoints

**1. GET /api/admin/media?restaurantId={id}**
```typescript
// Response
{
  assets: [
    {
      id: 1,
      filename: "kung-pao-chicken.jpg",
      url: "https://xxx.supabase.co/storage/v1/object/public/menu-images/3/image-123.jpg",
      size_bytes: 245000,
      mime_type: "image/jpeg",
      created_at: "2024-01-15T..."
    },
    ...
  ]
}
```

**2. POST /api/admin/media**
```typescript
// Request: FormData with multiple files
// - restaurantId: number
// - images: File[] (multiple)

// Response
{
  uploaded: [
    { id: 1, url: "...", filename: "..." },
    { id: 2, url: "...", filename: "..." }
  ],
  failed: [
    { filename: "too-large.jpg", error: "File exceeds 5MB limit" }
  ]
}
```

**3. DELETE /api/admin/media/{id}**
```typescript
// Deletes from Supabase Storage and database
// Should check if image is used by any menu item first

// Response
{ success: true }
// OR
{ error: "Image is used by 3 menu items. Remove from items first." }
```

### New Components

**1. MediaLibraryModal.tsx**
```typescript
interface MediaLibraryModalProps {
  isOpen: boolean
  onClose: () => void
  restaurantId: number
  onSelectImage?: (url: string) => void  // When picking for an item
  mode: 'manage' | 'pick'  // Full library vs picker mode
}
```

Features:
- Grid view of all images
- Drag-and-drop upload zone
- Multi-file upload progress
- Click to select (in pick mode)
- Delete button (in manage mode)
- Shows file size and upload date
- "Upload" button opens file picker

**2. MediaLibraryButton.tsx**
```typescript
// Button to open the library, shown in editor header
<MediaLibraryButton onClick={() => setShowMediaLibrary(true)} />
```

### Integration Points

**1. MenuEditorCanvas.tsx**
- Add "Media Library" button in header (next to Preview)
- Add state for `showMediaLibrary`
- Render `MediaLibraryModal`

**2. ItemEditPanel.tsx**
- Modify image upload section
- Add "Choose from Library" button
- Opens `MediaLibraryModal` in 'pick' mode
- On select, sets `image_url` to selected image URL

**3. MenuItemCard.tsx**
- Image hover overlay can show "Choose from Library" option

### UI Layout - Media Library Modal

```
┌─────────────────────────────────────────────────────────────┐
│  Media Library                                    [X Close] │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                      │   │
│  │     Drag and drop images here, or click to upload   │   │
│  │                    [Upload Images]                   │   │
│  │                                                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Your Images (12)                          [Delete Selected]│
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐              │
│  │  IMG   │ │  IMG   │ │  IMG   │ │  IMG   │              │
│  │        │ │        │ │        │ │        │              │
│  │  [ ]   │ │  [x]   │ │  [ ]   │ │  [ ]   │  <- checkbox │
│  └────────┘ └────────┘ └────────┘ └────────┘              │
│  kung-pao   fried-rice  spring...   beef-...              │
│  245 KB     189 KB      312 KB     156 KB                 │
│                                                             │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐              │
│  │  IMG   │ │  IMG   │ │  IMG   │ │  IMG   │              │
│  ...                                                        │
└─────────────────────────────────────────────────────────────┘
```

### Migration from Current System

Current images are stored in `public/menu-images/`. Options:

**Option A: Keep both systems**
- New uploads go to Supabase
- Existing images continue to work from `/menu-images/`
- Simpler migration

**Option B: Migrate existing images (later)**
- Write script to upload existing images to Supabase
- Update `image_url` in database
- Remove local files
- Do this as separate task after v1

**Recommendation: Option A for now**

## Acceptance Criteria
- [ ] Supabase Storage bucket created and configured
- [ ] MediaAsset table created in database
- [ ] Can upload multiple images at once via drag-drop or file picker
- [ ] Gallery shows all uploaded images with thumbnails
- [ ] Can delete images (with warning if image is in use)
- [ ] When editing menu item, can "Choose from Library"
- [ ] Selecting from library sets the item's image_url
- [ ] Upload progress indicator for batch uploads
- [ ] File size validation (max 5MB per image)
- [ ] File type validation (JPG, PNG, WebP only)
- [ ] Existing local images continue to work
