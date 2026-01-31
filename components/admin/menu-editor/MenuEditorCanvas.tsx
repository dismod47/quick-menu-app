'use client'

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  MeasuringStrategy
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable'

import BannerSection from './BannerSection'
import HighlightsSection from './HighlightsSection'
import CategorySection from './CategorySection'
import ItemEditPanel from './ItemEditPanel'
import { MenuItemCardStatic } from './MenuItemCard'
import { Restaurant, MenuItem, CategoryGroup } from './types'

interface MenuEditorCanvasProps {
  restaurantId: number
}

// Undo action types
type UndoAction = {
  type: 'delete_item'
  item: MenuItem
} | {
  type: 'update_item'
  previousItem: MenuItem
  currentItem: MenuItem
} | {
  type: 'delete_category'
  categoryName: string
  items: MenuItem[]
} | {
  type: 'reorder_items'
  categoryName: string
  previousOrder: { id: number; sort_order: number }[]
}

// Error handling types
interface EditorError {
  id: string
  message: string
  action?: string        // What failed: "save_item", "upload_image", etc.
  retryFn?: () => void   // Function to retry the operation
  timestamp: Date
}

// Delete confirmation modal
function DeleteConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel
}: {
  isOpen: boolean
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
            <p className="text-sm text-neutral-600 mt-1">{message}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-neutral-200 text-neutral-700 rounded-lg font-medium text-sm hover:bg-neutral-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium text-sm hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

// Error toast component
function ErrorToast({ error, onDismiss, onRetry }: {
  error: EditorError
  onDismiss: () => void
  onRetry?: () => void
}) {
  return (
    <div className="bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 max-w-md">
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className="flex-1">{error.message}</span>
      {onRetry && (
        <button
          onClick={() => {
            onRetry()
            onDismiss()
          }}
          className="px-2 py-1 bg-white/20 rounded hover:bg-white/30 text-sm font-medium"
        >
          Retry
        </button>
      )}
      <button onClick={onDismiss} className="hover:bg-white/20 rounded p-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

// Offline banner component
function OfflineBanner() {
  return (
    <div className="bg-yellow-500 text-yellow-900 px-4 py-2 text-center font-medium">
      <span className="flex items-center justify-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
        </svg>
        You&apos;re offline. Changes will save when you reconnect.
      </span>
    </div>
  )
}

export default function MenuEditorCanvas({ restaurantId }: MenuEditorCanvasProps) {
  const router = useRouter()

  // Data state
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])

  // UI state
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  // Enhanced error state - supports multiple errors with retry
  const [errors, setErrors] = useState<EditorError[]>([])

  // Network status
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true)

  // Edit panel state
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<string | null>(null)

  // New category dialog
  const [showNewCategoryDialog, setShowNewCategoryDialog] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')

  // Delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean
    title: string
    message: string
    onConfirm: () => void
  } | null>(null)

  // Undo state
  const [undoStack, setUndoStack] = useState<UndoAction[]>([])

  // Collapsed categories
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set())

  // Stable category ID map (persists across renames)
  const categoryIdMapRef = useRef<Record<string, string>>({})

  // Drag state for overlay
  const [activeId, setActiveId] = useState<string | number | null>(null)
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null)

  // Validation errors
  const [validationErrors, setValidationErrors] = useState<Record<number, string>>({})

  // DnD sensors with improved smoothness
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Reduced for quicker response
      }
    }),
    useSensor(KeyboardSensor)
  )

  // Error management functions
  const addError = useCallback((message: string, action?: string, retryFn?: () => void) => {
    setErrors(prev => [...prev, {
      id: crypto.randomUUID(),
      message,
      action,
      retryFn,
      timestamp: new Date()
    }])
  }, [])

  const dismissError = useCallback((id: string) => {
    setErrors(prev => prev.filter(e => e.id !== id))
  }, [])

  const clearAllErrors = useCallback(() => {
    setErrors([])
  }, [])

  // Network online/offline detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      // Clear any offline-related errors
      setErrors(prev => prev.filter(e => e.action !== 'network_offline'))
    }
    const handleOffline = () => {
      setIsOnline(false)
      addError("You're offline. Changes will save when you reconnect.", 'network_offline')
    }
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [addError])

  // Unsaved changes warning before leaving page
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const [restaurantRes, itemsRes] = await Promise.all([
          fetch(`/api/admin/restaurants/${restaurantId}`),
          fetch(`/api/admin/menu-items?restaurantId=${restaurantId}`)
        ])

        if (!restaurantRes.ok) {
          router.push('/admin/dashboard')
          return
        }

        const restaurantData = await restaurantRes.json()
        setRestaurant(restaurantData)

        if (itemsRes.ok) {
          const itemsData = await itemsRes.json()
          const items = Array.isArray(itemsData) ? itemsData : itemsData.menuItems || itemsData.items || []
          setMenuItems(items)
        }
      } catch (err) {
        addError('Failed to load restaurant data. Please refresh the page.', 'load_data')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [restaurantId, router, addError])

  // Auto-hide saved status after 3 seconds
  useEffect(() => {
    if (saveStatus === 'saved') {
      const timer = setTimeout(() => setSaveStatus('idle'), 3000)
      return () => clearTimeout(timer)
    }
  }, [saveStatus])

  // Get unique categories from items
  const existingCategories = useMemo(() => {
    const cats = new Set<string>()
    menuItems.forEach(item => {
      if (item.category?.trim()) cats.add(item.category)
    })
    return Array.from(cats).sort()
  }, [menuItems])

  // Get category order (from restaurant config or derive from items)
  const categoryOrder = useMemo(() => {
    if (restaurant?.category_order) {
      // Handle JSON string from database
      let order = restaurant.category_order
      if (typeof order === 'string') {
        try {
          order = JSON.parse(order)
        } catch {
          order = []
        }
      }
      if (Array.isArray(order)) {
        // Include any categories that exist in items but aren't in the saved order
        const ordered = [...order]
        existingCategories.forEach(cat => {
          if (!ordered.includes(cat)) ordered.push(cat)
        })
        // Return all categories from the order - don't filter out empty ones!
        // Empty categories are valid (user just created them, ready for items)
        return ordered
      }
    }
    return existingCategories
  }, [restaurant?.category_order, existingCategories])

  // Parse highlight IDs from restaurant state
  const highlightIds = useMemo(() => {
    if (!restaurant?.highlight_item_ids) return []
    if (typeof restaurant.highlight_item_ids === 'string') {
      try {
        return JSON.parse(restaurant.highlight_item_ids)
      } catch {
        return []
      }
    }
    return restaurant.highlight_item_ids
  }, [restaurant?.highlight_item_ids])

  // Group items by category
  const categoryGroups = useMemo((): (CategoryGroup & { stableId: string })[] => {
    const groups: Record<string, MenuItem[]> = {}
    menuItems.forEach(item => {
      const cat = item.category || 'Uncategorized'
      if (!groups[cat]) groups[cat] = []
      groups[cat].push(item)
    })

    // Sort items within each category by sort_order
    Object.values(groups).forEach(items => {
      items.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    })

    // Return in order with stable IDs
    return categoryOrder.map(name => {
      // Generate stable ID if not exists
      if (!categoryIdMapRef.current[name]) {
        categoryIdMapRef.current[name] = `cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      }
      return {
        name,
        items: groups[name] || [],
        stableId: categoryIdMapRef.current[name]
      }
    }).filter(g => g.items.length > 0 || categoryOrder.includes(g.name))
  }, [menuItems, categoryOrder])


  // Save functions with status indicator
  const saveRestaurant = useCallback(async (updates: Partial<Restaurant>) => {
    if (!restaurant) return

    // Check offline status first
    if (!isOnline) {
      addError("You're offline. Please check your connection and try again.", 'save_restaurant', () => saveRestaurant(updates))
      return
    }

    setSaveStatus('saving')
    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/restaurants/${restaurantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `Failed to save: ${res.status} ${res.statusText}`)
      }
      const updated = await res.json()
      setRestaurant(updated)
      setLastSaved(new Date())
      setHasUnsavedChanges(false)
      setSaveStatus('saved')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save restaurant info. Check your connection and try again.'
      addError(message, 'save_restaurant', () => saveRestaurant(updates))
      setSaveStatus('error')
    } finally {
      setIsSaving(false)
    }
  }, [restaurant, restaurantId, isOnline, addError])

  // Update highlights
  const handleUpdateHighlights = (ids: number[]) => {
    saveRestaurant({ highlight_item_ids: ids })
  }

  // Update restaurant field
  const updateRestaurantField = (field: keyof Restaurant, value: any) => {
    if (!restaurant) return
    setRestaurant({ ...restaurant, [field]: value })
    setHasUnsavedChanges(true)

    // Debounce auto-save
    const timeout = setTimeout(() => {
      saveRestaurant({ [field]: value })
    }, 1500)

    return () => clearTimeout(timeout)
  }

  // Banner upload
  const handleBannerUpload = async (file: File) => {
    // Check offline status
    if (!isOnline) {
      addError("You're offline. Please check your connection and try again.", 'upload_banner', () => handleBannerUpload(file))
      return
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      addError('Failed to upload banner image. File is too large (max 5MB).', 'upload_banner')
      return
    }

    setSaveStatus('saving')
    try {
      const formData = new FormData()
      formData.append('image', file)
      formData.append('restaurantId', restaurantId.toString())
      formData.append('type', 'banner')

      const res = await fetch(`/api/admin/restaurants/${restaurantId}/banner`, {
        method: 'POST',
        body: formData
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to upload banner')
      }
      const data = await res.json()
      setRestaurant(prev => prev ? { ...prev, banner_image_url: data.url } : null)
      setLastSaved(new Date())
      setSaveStatus('saved')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload banner image. File may be too large or invalid format.'
      addError(message, 'upload_banner', () => handleBannerUpload(file))
      setSaveStatus('error')
    }
  }

  const handleBannerRemove = async () => {
    await saveRestaurant({ banner_image_url: null })
  }

  // Category collapse toggle
  const toggleCategoryCollapse = (categoryName: string) => {
    setCollapsedCategories(prev => {
      const next = new Set(prev)
      if (next.has(categoryName)) {
        next.delete(categoryName)
      } else {
        next.add(categoryName)
      }
      return next
    })
  }

  // Undo functionality
  const pushUndo = (action: UndoAction) => {
    setUndoStack(prev => [...prev.slice(-19), action]) // Keep last 20 actions
  }

  const handleUndo = async () => {
    const action = undoStack[undoStack.length - 1]
    if (!action) return

    // Check offline status
    if (!isOnline) {
      addError("You're offline. Cannot undo while offline.", 'undo')
      return
    }

    setUndoStack(prev => prev.slice(0, -1))
    setSaveStatus('saving')

    try {
      if (action.type === 'delete_item') {
        // Restore deleted item
        const res = await fetch('/api/admin/menu-items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            restaurant_id: restaurantId,
            name: action.item.name,
            price: action.item.price,
            description: action.item.description,
            category: action.item.category,
            is_active: action.item.is_active,
            image_url: action.item.image_url,
            customizations: action.item.customizations,
            sort_order: action.item.sort_order
          })
        })
        if (!res.ok) {
          throw new Error(`Failed to restore item: ${res.status}`)
        }
        const restored = await res.json()
        setMenuItems(prev => [...prev, restored])
        setSaveStatus('saved')
      } else if (action.type === 'update_item') {
        // Restore previous version
        const res = await fetch(`/api/admin/menu-items/${action.previousItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.previousItem)
        })
        if (!res.ok) {
          throw new Error(`Failed to restore item: ${res.status}`)
        }
        const restored = await res.json()
        setMenuItems(prev => prev.map(i => i.id === restored.id ? restored : i))
        setSaveStatus('saved')
      } else if (action.type === 'reorder_items') {
        // Restore previous sort order
        await Promise.all(
          action.previousOrder.map(({ id, sort_order }) =>
            fetch(`/api/admin/menu-items/${id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sort_order })
            })
          )
        )
        // Update local state
        setMenuItems(prev => prev.map(item => {
          const prevOrder = action.previousOrder.find(o => o.id === item.id)
          return prevOrder ? { ...item, sort_order: prevOrder.sort_order } : item
        }))
        setSaveStatus('saved')
      } else if (action.type === 'delete_category') {
        // Restore category items
        await Promise.all(
          action.items.map(item =>
            fetch(`/api/admin/menu-items/${item.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ category: action.categoryName })
            })
          )
        )
        setMenuItems(prev => prev.map(item => {
          const restored = action.items.find(i => i.id === item.id)
          return restored ? { ...item, category: action.categoryName } : item
        }))
        setSaveStatus('saved')
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to undo. Please try again.'
      addError(message, 'undo', handleUndo)
      // Re-add the action to the undo stack since it failed
      setUndoStack(prev => [...prev, action])
      setSaveStatus('error')
    }
  }

  // Category drag end
  const handleCategoryDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = categoryOrder.indexOf(active.id as string)
    const newIndex = categoryOrder.indexOf(over.id as string)

    if (oldIndex !== -1 && newIndex !== -1) {
      const newOrder = arrayMove(categoryOrder, oldIndex, newIndex)
      saveRestaurant({ category_order: newOrder })
    }
  }

  // Item drag handlers for cross-category movement
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    setActiveId(active.id)
    const item = menuItems.find(i => i.id === active.id)
    setActiveItem(item || null)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    // Check if we're over a category drop zone
    if (String(overId).startsWith('category-drop-')) {
      const targetCategory = over.data.current?.categoryName
      const item = menuItems.find(i => i.id === activeId)
      if (item && item.category !== targetCategory) {
        // Preview: move item to new category
        setMenuItems(prev => prev.map(i =>
          i.id === activeId ? { ...i, category: targetCategory } : i
        ))
      }
    }
  }

  const handleItemDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    setActiveItem(null)

    if (!over) return

    const activeId = active.id as number
    const overId = over.id

    // If dropped on a category
    if (String(overId).startsWith('category-drop-')) {
      const targetCategory = over.data.current?.categoryName
      const item = menuItems.find(i => i.id === activeId)
      if (item && item.category !== targetCategory) {
        // Update on server
        await fetch(`/api/admin/menu-items/${activeId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: targetCategory })
        })
        setSaveStatus('saved')
      }
      return
    }

    // Handle reordering within same category (swap behavior)
    const draggedItem = menuItems.find(i => i.id === activeId)
    const targetItem = menuItems.find(i => i.id === overId)

    if (!draggedItem || !targetItem) return
    if (draggedItem.category !== targetItem.category) return
    if (activeId === overId) return

    const categoryName = draggedItem.category || 'Uncategorized'

    // Save previous order for undo (only the two swapped items)
    const previousOrder = [
      { id: draggedItem.id, sort_order: draggedItem.sort_order || 0 },
      { id: targetItem.id, sort_order: targetItem.sort_order || 0 }
    ]

    // Swap: dragged item gets target's sort_order, target gets dragged's sort_order
    const updates = [
      { id: draggedItem.id, sort_order: targetItem.sort_order || 0 },
      { id: targetItem.id, sort_order: draggedItem.sort_order || 0 }
    ]

    // Push undo action
    pushUndo({
      type: 'reorder_items',
      categoryName,
      previousOrder
    })

    // Optimistic local update
    setMenuItems(prev => prev.map(item => {
      const update = updates.find(u => u.id === item.id)
      return update ? { ...item, sort_order: update.sort_order } : item
    }))

    // Persist to server
    setSaveStatus('saving')
    try {
      await Promise.all(
        updates.map(({ id, sort_order }) =>
          fetch(`/api/admin/menu-items/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sort_order })
          })
        )
      )
      setSaveStatus('saved')
    } catch {
      addError('Failed to save new order. Please try again.', 'reorder_items')
      setSaveStatus('error')
    }
  }

  // Category actions
  const handleUpdateCategoryName = async (oldName: string, newName: string) => {
    if (!newName.trim() || newName === oldName) return

    // Check offline status
    if (!isOnline) {
      addError("You're offline. Cannot rename category while offline.", 'rename_category')
      return
    }

    // Preserve the stable ID for the renamed category
    const stableId = categoryIdMapRef.current[oldName]
    if (stableId) {
      categoryIdMapRef.current[newName] = stableId
      delete categoryIdMapRef.current[oldName]
    }

    // Update all items with this category (optimistic update)
    const originalItems = [...menuItems]
    const updatedItems = menuItems.map(item =>
      item.category === oldName ? { ...item, category: newName } : item
    )
    setMenuItems(updatedItems)
    setSaveStatus('saving')

    try {
      // Batch update on server
      const itemsToUpdate = updatedItems.filter(item => item.category === newName)
      const results = await Promise.all(
        itemsToUpdate.map(item =>
          fetch(`/api/admin/menu-items/${item.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category: newName })
          })
        )
      )

      // Check if any failed
      const failed = results.filter(r => !r.ok)
      if (failed.length > 0) {
        throw new Error(`Failed to update ${failed.length} item(s)`)
      }

      // Update category order
      const newOrder = categoryOrder.map(cat => cat === oldName ? newName : cat)
      await saveRestaurant({ category_order: newOrder })
      setSaveStatus('saved')
    } catch (err) {
      // Rollback on error
      setMenuItems(originalItems)
      if (stableId) {
        categoryIdMapRef.current[oldName] = stableId
        delete categoryIdMapRef.current[newName]
      }
      const message = err instanceof Error ? err.message : `Failed to rename category "${oldName}". Please try again.`
      addError(message, 'rename_category', () => handleUpdateCategoryName(oldName, newName))
      setSaveStatus('error')
    }
  }

  const handleDeleteCategory = (categoryName: string) => {
    const itemsInCategory = menuItems.filter(item => item.category === categoryName)

    // Check offline status
    if (!isOnline) {
      addError("You're offline. Cannot delete category while offline.", 'delete_category')
      return
    }

    setDeleteConfirm({
      isOpen: true,
      title: 'Delete Category',
      message: `Delete "${categoryName}"? ${itemsInCategory.length} items will become uncategorized.`,
      onConfirm: async () => {
        // Push undo action
        pushUndo({
          type: 'delete_category',
          categoryName,
          items: itemsInCategory
        })

        // Update items to remove category (optimistic update)
        const originalItems = [...menuItems]
        const updatedItems = menuItems.map(item =>
          item.category === categoryName ? { ...item, category: null } : item
        )
        setMenuItems(updatedItems)
        setSaveStatus('saving')

        try {
          // Batch update on server
          const results = await Promise.all(
            itemsInCategory.map(item =>
              fetch(`/api/admin/menu-items/${item.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ category: null })
              })
            )
          )

          // Check if any failed
          const failed = results.filter(r => !r.ok)
          if (failed.length > 0) {
            throw new Error(`Failed to update ${failed.length} item(s)`)
          }

          // Remove from category order
          const newOrder = categoryOrder.filter(cat => cat !== categoryName)
          await saveRestaurant({ category_order: newOrder })
          setSaveStatus('saved')
        } catch (err) {
          // Rollback on error
          setMenuItems(originalItems)
          setUndoStack(prev => prev.slice(0, -1)) // Remove the undo action
          const message = err instanceof Error ? err.message : `Failed to delete category "${categoryName}". Please try again.`
          addError(message, 'delete_category', () => handleDeleteCategory(categoryName))
          setSaveStatus('error')
        }

        setDeleteConfirm(null)
      }
    })
  }

  const handleAddCategory = () => {
    const trimmedName = newCategoryName.trim()
    if (!trimmedName) return
    if (categoryOrder.includes(trimmedName)) {
      alert('Category already exists')
      return
    }

    const newOrder = [...categoryOrder, trimmedName]

    // Optimistic update - update local state immediately so category appears
    setRestaurant(prev => prev ? { ...prev, category_order: newOrder } : null)

    // Generate stable ID for the new category
    categoryIdMapRef.current[trimmedName] = `cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Close dialog and clear input
    setNewCategoryName('')
    setShowNewCategoryDialog(false)

    // Save to server (don't await - optimistic update already done)
    saveRestaurant({ category_order: newOrder })

    // Auto-scroll to new category after a brief delay for render
    setTimeout(() => {
      const categoryId = categoryIdMapRef.current[trimmedName]
      const element = document.querySelector(`[data-category-id="${categoryId}"]`) ||
                      document.querySelector(`[data-category-name="${trimmedName}"]`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }, 100)
  }

  // Item actions
  const handleAddItem = (category: string | null) => {
    setEditingItem(null)
    setEditingCategory(category)
    setIsEditPanelOpen(true)
  }

  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item)
    setEditingCategory(item.category)
    setIsEditPanelOpen(true)
  }

  const handleDeleteItem = (item: MenuItem) => {
    // Check offline status
    if (!isOnline) {
      addError("You're offline. Cannot delete item while offline.", 'delete_item')
      return
    }

    setDeleteConfirm({
      isOpen: true,
      title: 'Delete Item',
      message: `Are you sure you want to delete "${item.name}"?`,
      onConfirm: async () => {
        // Push undo action
        pushUndo({ type: 'delete_item', item })
        setSaveStatus('saving')

        try {
          const res = await fetch(`/api/admin/menu-items/${item.id}`, { method: 'DELETE' })
          if (!res.ok) throw new Error('Failed to delete')
          setMenuItems(prev => prev.filter(i => i.id !== item.id))
          setSaveStatus('saved')
        } catch (err) {
          // Remove the undo action since delete failed
          setUndoStack(prev => prev.slice(0, -1))
          addError(`Failed to delete "${item.name}". Please try again.`, 'delete_item', () => handleDeleteItem(item))
          setSaveStatus('error')
        }
        setDeleteConfirm(null)
      }
    })
  }

  const handleDuplicateItem = async (item: MenuItem) => {
    // Check offline status
    if (!isOnline) {
      addError("You're offline. Cannot duplicate item while offline.", 'duplicate_item')
      return
    }

    try {
      setSaveStatus('saving')
      const res = await fetch('/api/admin/menu-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurant_id: restaurantId,
          name: `${item.name} (Copy)`,
          price: item.price,
          description: item.description,
          category: item.category,
          is_active: false, // Start as hidden
          image_url: item.image_url,
          customizations: item.customizations,
          sort_order: (item.sort_order || 0) + 1
        })
      })
      if (!res.ok) throw new Error('Failed to duplicate')
      const newItem = await res.json()
      setMenuItems(prev => [...prev, newItem])
      setSaveStatus('saved')
    } catch (err) {
      addError(`Failed to duplicate "${item.name}". Please try again.`, 'duplicate_item', () => handleDuplicateItem(item))
      setSaveStatus('error')
    }
  }

  // Update item field inline with validation
  const handleUpdateItemField = async (item: MenuItem, field: keyof MenuItem, value: any) => {
    // Validation
    if (field === 'name' && (!value || !String(value).trim())) {
      setValidationErrors(prev => ({ ...prev, [item.id]: 'Name is required' }))
      return
    }
    if (field === 'price' && (isNaN(value) || value <= 0)) {
      setValidationErrors(prev => ({ ...prev, [item.id]: 'Price must be greater than 0' }))
      return
    }

    // Check offline status
    if (!isOnline) {
      addError("You're offline. Cannot save changes while offline.", 'update_item')
      return
    }

    // Clear validation error
    setValidationErrors(prev => {
      const next = { ...prev }
      delete next[item.id]
      return next
    })

    // Push undo
    pushUndo({ type: 'update_item', previousItem: item, currentItem: { ...item, [field]: value } })

    // Optimistic update
    const originalItems = [...menuItems]
    setMenuItems(prev => prev.map(i =>
      i.id === item.id ? { ...i, [field]: value } : i
    ))

    // Save to server
    setSaveStatus('saving')
    try {
      const res = await fetch(`/api/admin/menu-items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value })
      })
      if (!res.ok) throw new Error('Failed to save')
      setSaveStatus('saved')
    } catch (err) {
      // Rollback on error
      setMenuItems(originalItems)
      setUndoStack(prev => prev.slice(0, -1)) // Remove the undo action
      addError(`Failed to save changes to "${item.name}".`, 'update_item', () => handleUpdateItemField(item, field, value))
      setSaveStatus('error')
    }
  }

  // Handle image change for item
  const handleItemImageChange = async (item: MenuItem, file: File) => {
    // Check offline status
    if (!isOnline) {
      addError("You're offline. Cannot upload image while offline.", 'upload_image')
      return
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      addError('Failed to upload image. Max size is 5MB.', 'upload_image')
      return
    }

    try {
      setSaveStatus('saving')

      const formData = new FormData()
      formData.append('image', file)
      formData.append('restaurantId', restaurantId.toString())

      const uploadRes = await fetch('/api/admin/menu-items/upload', {
        method: 'POST',
        body: formData
      })
      if (!uploadRes.ok) {
        const data = await uploadRes.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to upload image')
      }
      const uploadData = await uploadRes.json()
      const imageUrl = uploadData.imageUrl || uploadData.url

      // Update item
      const res = await fetch(`/api/admin/menu-items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: imageUrl })
      })
      if (!res.ok) throw new Error('Failed to update')

      setMenuItems(prev => prev.map(i =>
        i.id === item.id ? { ...i, image_url: imageUrl } : i
      ))
      setSaveStatus('saved')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload image. Max size is 5MB.'
      addError(message, 'upload_image', () => handleItemImageChange(item, file))
      setSaveStatus('error')
    }
  }

  // Open customizations panel
  const handleOpenCustomizations = (item: MenuItem) => {
    setEditingItem(item)
    setEditingCategory(item.category)
    setIsEditPanelOpen(true)
    // Could scroll to customizations section in the panel
  }

  const handleSaveItem = async (itemData: Partial<MenuItem> & { id?: number }) => {
    // Check offline status
    if (!isOnline) {
      addError("You're offline. Cannot save item while offline.", 'save_item', () => handleSaveItem(itemData))
      throw new Error("You're offline")
    }

    const isNew = !itemData.id
    const url = isNew ? '/api/admin/menu-items' : `/api/admin/menu-items/${itemData.id}`
    const method = isNew ? 'POST' : 'PUT'

    // If creating new item, use the editingCategory
    if (isNew && editingCategory) {
      itemData.category = editingCategory
    }

    setSaveStatus('saving')
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData)
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `Failed to save: ${res.status} ${res.statusText}`)
      }
      const savedItem = await res.json()

      if (isNew) {
        setMenuItems(prev => [...prev, savedItem])
      } else {
        // Push undo for edit
        const oldItem = menuItems.find(i => i.id === savedItem.id)
        if (oldItem) {
          pushUndo({ type: 'update_item', previousItem: oldItem, currentItem: savedItem })
        }
        setMenuItems(prev => prev.map(i => i.id === savedItem.id ? savedItem : i))
      }
      setSaveStatus('saved')
    } catch (err) {
      const itemName = itemData.name || 'item'
      const message = err instanceof Error ? err.message : `Failed to save changes to "${itemName}".`
      addError(message, 'save_item', () => handleSaveItem(itemData))
      setSaveStatus('error')
      throw err // Re-throw so ItemEditPanel knows it failed
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin w-8 h-8 text-neutral-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-neutral-500 text-sm">Loading menu editor...</p>
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>Restaurant not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header - matches live meta bar style */}
      <header className="sticky top-0 bg-white border-b border-neutral-100 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-lg font-semibold text-neutral-900">Menu Editor</h1>
              <p className="text-sm text-neutral-500">{restaurant.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Undo button */}
            {undoStack.length > 0 && (
              <button
                onClick={handleUndo}
                className="px-3 py-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg font-medium text-sm flex items-center gap-1.5 transition-colors"
                title={`Undo (${undoStack.length} actions)`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
                Undo
              </button>
            )}

            {/* Save status */}
            <div className="flex items-center gap-2 min-w-[80px]">
              {saveStatus === 'saving' && (
                <span className="text-sm text-neutral-500 flex items-center gap-1.5">
                  <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving...
                </span>
              )}
              {saveStatus === 'saved' && (
                <span className="text-sm text-emerald-600 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Saved
                </span>
              )}
              {saveStatus === 'error' && (
                <span className="text-sm text-red-600 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Error
                </span>
              )}
            </div>

            {/* Preview link */}
            <a
              href={`/${restaurant.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 text-neutral-700 hover:bg-neutral-100 rounded-lg font-medium text-sm flex items-center gap-1.5 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Preview
            </a>
          </div>
        </div>
      </header>

      {/* Offline Banner */}
      {!isOnline && <OfflineBanner />}

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Banner Section */}
        <BannerSection
          restaurant={restaurant}
          onUpdateName={(name) => updateRestaurantField('name', name)}
          onUpdateDescription={(description) => updateRestaurantField('description', description)}
          onUploadBanner={handleBannerUpload}
          onRemoveBanner={handleBannerRemove}
        />

        {/* Highlights Section */}
        <div className="mt-8">
          <HighlightsSection
            allItems={menuItems}
            highlightIds={highlightIds}
            onUpdateHighlights={handleUpdateHighlights}
            onEditItem={handleEditItem}
          />
        </div>

        {/* Categories Header - matches live menu */}
        <div className="flex items-center justify-between mt-12 mb-6">
          <h2 className="text-2xl font-semibold text-neutral-900">Categories</h2>
          <button
            onClick={() => setShowNewCategoryDialog(true)}
            className="h-8 px-4 text-sm font-medium rounded-full bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
          >
            + Add Category
          </button>
        </div>

        {/* Categories with DnD */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={(event) => {
            // Determine if this is a category drag or item drag
            if (categoryOrder.includes(event.active.id as string)) {
              handleCategoryDragEnd(event)
            } else {
              handleItemDragEnd(event)
            }
          }}
          measuring={{
            droppable: {
              strategy: MeasuringStrategy.Always
            }
          }}
        >
          <SortableContext
            items={categoryOrder}
            strategy={verticalListSortingStrategy}
          >
            {categoryGroups.map((group) => (
              <CategorySection
                key={group.stableId}
                id={group.name}
                name={group.name}
                items={group.items}
                onUpdateName={(newName) => handleUpdateCategoryName(group.name, newName)}
                onDelete={() => handleDeleteCategory(group.name)}
                onAddItem={() => handleAddItem(group.name)}
                onEditItem={handleEditItem}
                onDeleteItem={handleDeleteItem}
                onDuplicateItem={handleDuplicateItem}
                onUpdateItemField={handleUpdateItemField}
                onItemImageChange={handleItemImageChange}
                onOpenCustomizations={handleOpenCustomizations}
                isCollapsed={collapsedCategories.has(group.name)}
                onToggleCollapse={() => toggleCategoryCollapse(group.name)}
              />
            ))}
          </SortableContext>

          {/* Drag overlay for smooth animation */}
          <DragOverlay>
            {activeItem ? (
              <div className="opacity-80">
                <MenuItemCardStatic
                  item={activeItem}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Empty state */}
        {categoryGroups.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-neutral-900 mb-2">No menu items yet</h3>
            <p className="text-neutral-500 mb-6">Start by creating a category and adding your first menu item.</p>
            <button
              onClick={() => setShowNewCategoryDialog(true)}
              className="h-8 px-4 text-sm font-medium rounded-full bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
            >
              + Create First Category
            </button>
          </div>
        )}

        {/* Uncategorized items */}
        {menuItems.filter(item => !item.category).length > 0 && (
          <CategorySection
            id="uncategorized"
            name="Uncategorized"
            items={menuItems.filter(item => !item.category)}
            onUpdateName={() => {}}
            onDelete={() => {}}
            onAddItem={() => handleAddItem(null)}
            onEditItem={handleEditItem}
            onDeleteItem={handleDeleteItem}
            onDuplicateItem={handleDuplicateItem}
            onUpdateItemField={handleUpdateItemField}
            onItemImageChange={handleItemImageChange}
            onOpenCustomizations={handleOpenCustomizations}
          />
        )}
      </main>

      {/* New Category Dialog */}
      {showNewCategoryDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Add New Category</h3>
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Category name (e.g., Appetizers)"
              className="w-full px-3 py-2 border border-neutral-200 rounded-lg focus:border-neutral-400 focus:ring-2 focus:ring-neutral-100 outline-none mb-4 text-sm"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowNewCategoryDialog(false)}
                className="flex-1 px-4 py-2 border border-neutral-200 text-neutral-700 rounded-lg font-medium text-sm hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCategory}
                disabled={!newCategoryName.trim()}
                className="flex-1 px-4 py-2 bg-neutral-900 text-white rounded-lg font-medium text-sm hover:bg-neutral-800 disabled:opacity-50 transition-colors"
              >
                Add Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <DeleteConfirmModal
          isOpen={deleteConfirm.isOpen}
          title={deleteConfirm.title}
          message={deleteConfirm.message}
          onConfirm={deleteConfirm.onConfirm}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}

      {/* Error Toasts Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {/* API/Operation errors */}
        {errors.map((error) => (
          <ErrorToast
            key={error.id}
            error={error}
            onDismiss={() => dismissError(error.id)}
            onRetry={error.retryFn}
          />
        ))}

        {/* Inline validation errors */}
        {Object.entries(validationErrors).map(([itemId, errorMsg]) => (
          <div
            key={`validation-${itemId}`}
            className="bg-orange-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 max-w-md"
          >
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="flex-1">{errorMsg}</span>
            <button
              onClick={() => setValidationErrors(prev => {
                const next = { ...prev }
                delete next[parseInt(itemId)]
                return next
              })}
              className="hover:bg-orange-600 rounded p-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Item Edit Panel */}
      <ItemEditPanel
        isOpen={isEditPanelOpen}
        item={editingItem}
        categories={existingCategories}
        restaurantId={restaurantId}
        onClose={() => {
          setIsEditPanelOpen(false)
          setEditingItem(null)
          setEditingCategory(null)
        }}
        onSave={handleSaveItem}
      />
    </div>
  )
}
