// Menu Editor TypeScript Types

export interface Restaurant {
  id: number
  name: string
  slug: string
  created_at: string
  address: string | null
  phone: string | null
  description: string | null
  hours: Record<string, string> | null
  banner_image_url: string | null
  highlight_item_ids: number[] | null
  category_order: string[] | null
}

export interface MenuItem {
  id: number
  restaurant_id: number
  name: string
  price: number
  image_url: string | null
  description: string | null
  category: string | null
  is_active: boolean
  in_stock: boolean
  customizations: CustomizationGroup[] | null
  sort_order: number
  created_at: string
}

export interface CustomizationGroup {
  id: string
  name: string
  selection_type: 'single' | 'multiple'
  required: boolean
  options: CustomizationOption[]
}

export interface CustomizationOption {
  id: string
  label: string
  price_delta: number
}

export interface MenuEditorState {
  restaurant: Restaurant | null
  menuItems: MenuItem[]
  isLoading: boolean
  isSaving: boolean
  hasUnsavedChanges: boolean
  error: string | null
}

export interface CategoryGroup {
  name: string
  items: MenuItem[]
}
