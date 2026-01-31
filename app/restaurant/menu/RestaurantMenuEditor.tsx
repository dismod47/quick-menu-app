'use client'

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import Link from 'next/link'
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

import BannerSection from '@/components/admin/menu-editor/BannerSection'
import HighlightsSection from '@/components/admin/menu-editor/HighlightsSection'
import CategorySection from '@/components/admin/menu-editor/CategorySection'
import AddButton from '@/components/admin/menu-editor/AddButton'
import ItemEditPanel from '@/components/admin/menu-editor/ItemEditPanel'
import { MenuItemCardStatic } from '@/components/admin/menu-editor/MenuItemCard'
import { Restaurant, MenuItem, CategoryGroup } from '@/components/admin/menu-editor/types'

interface RestaurantMenuEditorProps {
  restaurantId: number
  restaurantName: string
}

// Error handling types
interface EditorError {
  id: string
  message: string
  action?: string
  retryFn?: () => void
  timestamp: Date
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
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{title}</h3>
            <p className="text-gray-600">{message}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default function RestaurantMenuEditor({ restaurantId, restaurantName }: RestaurantMenuEditorProps) {
  // Data state
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])

  // UI state
  const [isLoading, setIsLoading] = useState(true)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [errors, setErrors] = useState<EditorError[]>([])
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

  // Collapsed categories
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set())

  // Stable category ID map
  const categoryIdMapRef = useRef<Record<string, string>>({})

  // Drag state
  const [activeId, setActiveId] = useState<string | number | null>(null)
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null)

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 }
    }),
    useSensor(KeyboardSensor)
  )

  // Error management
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

  // Network detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Fetch data - using restaurant API endpoints
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const [restaurantRes, itemsRes] = await Promise.all([
          fetch('/api/restaurant/info'),
          fetch('/api/restaurant/menu-items')
        ])

        if (!restaurantRes.ok) {
          throw new Error('Failed to load restaurant data')
        }

        const restaurantData = await restaurantRes.json()
        setRestaurant(restaurantData)

        if (itemsRes.ok) {
          const itemsData = await itemsRes.json()
          const items = Array.isArray(itemsData) ? itemsData : itemsData.menuItems || itemsData.items || []
          setMenuItems(items)
        }
      } catch (err) {
        addError('Failed to load data. Please refresh the page.', 'load_data')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [addError])

  // Auto-hide saved status
  useEffect(() => {
    if (saveStatus === 'saved') {
      const timer = setTimeout(() => setSaveStatus('idle'), 3000)
      return () => clearTimeout(timer)
    }
  }, [saveStatus])

  // Get unique categories
  const existingCategories = useMemo(() => {
    const cats = new Set<string>()
    menuItems.forEach(item => {
      if (item.category?.trim()) cats.add(item.category)
    })
    return Array.from(cats).sort()
  }, [menuItems])

  // Get category order
  const categoryOrder = useMemo(() => {
    if (restaurant?.category_order) {
      let order = restaurant.category_order
      if (typeof order === 'string') {
        try {
          order = JSON.parse(order)
        } catch {
          order = []
        }
      }
      if (Array.isArray(order)) {
        const ordered = [...order]
        existingCategories.forEach(cat => {
          if (!ordered.includes(cat)) ordered.push(cat)
        })
        return ordered.filter(cat => existingCategories.includes(cat))
      }
    }
    return existingCategories
  }, [restaurant?.category_order, existingCategories])

  // Parse highlight IDs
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

    Object.values(groups).forEach(items => {
      items.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    })

    return categoryOrder.map(name => {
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

  // Save restaurant info - using restaurant API
  const saveRestaurant = useCallback(async (updates: Partial<Restaurant>) => {
    if (!restaurant || !isOnline) {
      if (!isOnline) addError("You're offline. Please try again later.", 'save_restaurant')
      return
    }

    setSaveStatus('saving')
    try {
      const res = await fetch('/api/restaurant/info', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to save')
      }
      const updated = await res.json()
      setRestaurant(updated)
      setSaveStatus('saved')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save changes.'
      addError(message, 'save_restaurant', () => saveRestaurant(updates))
      setSaveStatus('error')
    }
  }, [restaurant, isOnline, addError])

  // Update highlights
  const handleUpdateHighlights = (ids: number[]) => {
    saveRestaurant({ highlight_item_ids: ids })
  }

  // Update restaurant field
  const updateRestaurantField = (field: keyof Restaurant, value: any) => {
    if (!restaurant) return
    setRestaurant({ ...restaurant, [field]: value })

    const timeout = setTimeout(() => {
      saveRestaurant({ [field]: value })
    }, 1500)

    return () => clearTimeout(timeout)
  }

  // Banner upload - using restaurant API
  const handleBannerUpload = async (file: File) => {
    if (!isOnline) {
      addError("You're offline.", 'upload_banner')
      return
    }

    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      addError('File too large (max 10MB).', 'upload_banner')
      return
    }

    setSaveStatus('saving')
    try {
      const formData = new FormData()
      formData.append('image', file)

      const res = await fetch('/api/restaurant/info/banner', {
        method: 'POST',
        body: formData
      })

      if (!res.ok) throw new Error('Failed to upload banner')
      const data = await res.json()
      setRestaurant(prev => prev ? { ...prev, banner_image_url: data.url } : null)
      setSaveStatus('saved')
    } catch (err) {
      addError('Failed to upload banner.', 'upload_banner', () => handleBannerUpload(file))
      setSaveStatus('error')
    }
  }

  const handleBannerRemove = async () => {
    try {
      await fetch('/api/restaurant/info/banner', { method: 'DELETE' })
      setRestaurant(prev => prev ? { ...prev, banner_image_url: null } : null)
    } catch {
      addError('Failed to remove banner.')
    }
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

  // Item drag handlers
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id)
    const item = menuItems.find(i => i.id === event.active.id)
    setActiveItem(item || null)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    if (String(over.id).startsWith('category-drop-')) {
      const targetCategory = over.data.current?.categoryName
      const item = menuItems.find(i => i.id === active.id)
      if (item && item.category !== targetCategory) {
        setMenuItems(prev => prev.map(i =>
          i.id === active.id ? { ...i, category: targetCategory } : i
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

    if (String(overId).startsWith('category-drop-')) {
      const targetCategory = over.data.current?.categoryName
      const item = menuItems.find(i => i.id === activeId)
      if (item && item.category !== targetCategory) {
        await fetch(`/api/restaurant/menu-items/${activeId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: targetCategory })
        })
        setSaveStatus('saved')
      }
      return
    }

    // Handle reordering
    const draggedItem = menuItems.find(i => i.id === activeId)
    const targetItem = menuItems.find(i => i.id === overId)

    if (!draggedItem || !targetItem) return
    if (draggedItem.category !== targetItem.category) return
    if (activeId === overId) return

    const updates = [
      { id: draggedItem.id, sort_order: targetItem.sort_order || 0 },
      { id: targetItem.id, sort_order: draggedItem.sort_order || 0 }
    ]

    setMenuItems(prev => prev.map(item => {
      const update = updates.find(u => u.id === item.id)
      return update ? { ...item, sort_order: update.sort_order } : item
    }))

    setSaveStatus('saving')
    try {
      await Promise.all(
        updates.map(({ id, sort_order }) =>
          fetch(`/api/restaurant/menu-items/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sort_order })
          })
        )
      )
      setSaveStatus('saved')
    } catch {
      addError('Failed to save order.', 'reorder_items')
      setSaveStatus('error')
    }
  }

  // Category actions
  const handleUpdateCategoryName = async (oldName: string, newName: string) => {
    if (!newName.trim() || newName === oldName || !isOnline) return

    const stableId = categoryIdMapRef.current[oldName]
    if (stableId) {
      categoryIdMapRef.current[newName] = stableId
      delete categoryIdMapRef.current[oldName]
    }

    const updatedItems = menuItems.map(item =>
      item.category === oldName ? { ...item, category: newName } : item
    )
    setMenuItems(updatedItems)
    setSaveStatus('saving')

    try {
      const itemsToUpdate = updatedItems.filter(item => item.category === newName)
      await Promise.all(
        itemsToUpdate.map(item =>
          fetch(`/api/restaurant/menu-items/${item.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category: newName })
          })
        )
      )

      const newOrder = categoryOrder.map(cat => cat === oldName ? newName : cat)
      await saveRestaurant({ category_order: newOrder })
      setSaveStatus('saved')
    } catch (err) {
      addError('Failed to rename category.', 'rename_category')
      setSaveStatus('error')
    }
  }

  const handleDeleteCategory = (categoryName: string) => {
    const itemsInCategory = menuItems.filter(item => item.category === categoryName)

    setDeleteConfirm({
      isOpen: true,
      title: 'Delete Category',
      message: `Delete "${categoryName}"? ${itemsInCategory.length} items will become uncategorized.`,
      onConfirm: async () => {
        const updatedItems = menuItems.map(item =>
          item.category === categoryName ? { ...item, category: null } : item
        )
        setMenuItems(updatedItems)
        setSaveStatus('saving')

        try {
          await Promise.all(
            itemsInCategory.map(item =>
              fetch(`/api/restaurant/menu-items/${item.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ category: null })
              })
            )
          )

          const newOrder = categoryOrder.filter(cat => cat !== categoryName)
          await saveRestaurant({ category_order: newOrder })
          setSaveStatus('saved')
        } catch {
          addError('Failed to delete category.', 'delete_category')
          setSaveStatus('error')
        }

        setDeleteConfirm(null)
      }
    })
  }

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return
    if (categoryOrder.includes(newCategoryName.trim())) {
      alert('Category already exists')
      return
    }

    const newOrder = [...categoryOrder, newCategoryName.trim()]
    saveRestaurant({ category_order: newOrder })
    setNewCategoryName('')
    setShowNewCategoryDialog(false)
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
    setDeleteConfirm({
      isOpen: true,
      title: 'Delete Item',
      message: `Delete "${item.name}"?`,
      onConfirm: async () => {
        setSaveStatus('saving')
        try {
          const res = await fetch(`/api/restaurant/menu-items/${item.id}`, { method: 'DELETE' })
          if (!res.ok) throw new Error('Failed to delete')
          setMenuItems(prev => prev.filter(i => i.id !== item.id))
          setSaveStatus('saved')
        } catch {
          addError(`Failed to delete "${item.name}".`, 'delete_item')
          setSaveStatus('error')
        }
        setDeleteConfirm(null)
      }
    })
  }

  const handleDuplicateItem = async (item: MenuItem) => {
    if (!isOnline) {
      addError("You're offline.", 'duplicate_item')
      return
    }

    try {
      setSaveStatus('saving')
      const res = await fetch('/api/restaurant/menu-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${item.name} (Copy)`,
          price: item.price,
          description: item.description,
          category: item.category,
          is_active: false,
          image_url: item.image_url,
          customizations: item.customizations,
          sort_order: (item.sort_order || 0) + 1
        })
      })
      if (!res.ok) throw new Error('Failed to duplicate')
      const newItem = await res.json()
      setMenuItems(prev => [...prev, newItem])
      setSaveStatus('saved')
    } catch {
      addError(`Failed to duplicate "${item.name}".`, 'duplicate_item')
      setSaveStatus('error')
    }
  }

  const handleUpdateItemField = async (item: MenuItem, field: keyof MenuItem, value: any) => {
    if (!isOnline) {
      addError("You're offline.", 'update_item')
      return
    }

    setMenuItems(prev => prev.map(i =>
      i.id === item.id ? { ...i, [field]: value } : i
    ))

    setSaveStatus('saving')
    try {
      const res = await fetch(`/api/restaurant/menu-items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value })
      })
      if (!res.ok) throw new Error('Failed to save')
      setSaveStatus('saved')
    } catch {
      addError(`Failed to save changes.`, 'update_item')
      setSaveStatus('error')
    }
  }

  const handleItemImageChange = async (item: MenuItem, file: File) => {
    if (!isOnline) {
      addError("You're offline.", 'upload_image')
      return
    }

    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      addError('File too large (max 5MB).', 'upload_image')
      return
    }

    try {
      setSaveStatus('saving')

      const formData = new FormData()
      formData.append('image', file)

      const uploadRes = await fetch('/api/restaurant/menu-items/upload', {
        method: 'POST',
        body: formData
      })
      if (!uploadRes.ok) throw new Error('Failed to upload')
      const uploadData = await uploadRes.json()
      const imageUrl = uploadData.imageUrl || uploadData.url

      await fetch(`/api/restaurant/menu-items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: imageUrl })
      })

      setMenuItems(prev => prev.map(i =>
        i.id === item.id ? { ...i, image_url: imageUrl } : i
      ))
      setSaveStatus('saved')
    } catch {
      addError('Failed to upload image.', 'upload_image')
      setSaveStatus('error')
    }
  }

  const handleOpenCustomizations = (item: MenuItem) => {
    setEditingItem(item)
    setEditingCategory(item.category)
    setIsEditPanelOpen(true)
  }

  const handleSaveItem = async (itemData: Partial<MenuItem> & { id?: number }) => {
    if (!isOnline) {
      addError("You're offline.", 'save_item')
      throw new Error("You're offline")
    }

    const isNew = !itemData.id
    const url = isNew ? '/api/restaurant/menu-items' : `/api/restaurant/menu-items/${itemData.id}`
    const method = isNew ? 'POST' : 'PUT'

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
        throw new Error(data.error || 'Failed to save')
      }
      const savedItem = await res.json()

      if (isNew) {
        setMenuItems(prev => [...prev, savedItem])
      } else {
        setMenuItems(prev => prev.map(i => i.id === savedItem.id ? savedItem : i))
      }
      setSaveStatus('saved')
    } catch (err) {
      addError('Failed to save item.', 'save_item')
      setSaveStatus('error')
      throw err
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin w-12 h-12 text-orange-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-gray-600">Loading menu editor...</p>
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>Restaurant not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      {/* Header */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm border-b border-gray-200 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/restaurant"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Menu Editor</h1>
              <p className="text-sm text-gray-500">{restaurant.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Save status */}
            <div className="flex items-center gap-2 min-w-[100px]">
              {saveStatus === 'saving' && (
                <span className="text-sm text-gray-500 flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving...
                </span>
              )}
              {saveStatus === 'saved' && (
                <span className="text-sm text-green-600 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Saved
                </span>
              )}
              {saveStatus === 'error' && (
                <span className="text-sm text-red-600 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Preview
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Banner Section */}
        <BannerSection
          restaurant={restaurant}
          onUpdateName={(name) => updateRestaurantField('name', name)}
          onUpdateDescription={(description) => updateRestaurantField('description', description)}
          onUploadBanner={handleBannerUpload}
          onRemoveBanner={handleBannerRemove}
        />

        {/* Highlights Section */}
        <HighlightsSection
          allItems={menuItems}
          highlightIds={highlightIds}
          onUpdateHighlights={handleUpdateHighlights}
          onEditItem={handleEditItem}
        />

        {/* Our Menu Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-bold text-gray-900">Our Menu</h2>
            <p className="text-gray-600 mt-1">Drag categories to reorder. Click items to edit.</p>
          </div>
          <AddButton
            onClick={() => setShowNewCategoryDialog(true)}
            label="Add Category"
            variant="primary"
          />
        </div>

        {/* Categories with DnD */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={(event) => {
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
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No menu items yet</h3>
            <p className="text-gray-500 mb-6">Start by creating a category and adding your first menu item.</p>
            <AddButton
              onClick={() => setShowNewCategoryDialog(true)}
              label="Create First Category"
              variant="primary"
            />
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
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Category</h3>
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Category name (e.g., Appetizers)"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none mb-4"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowNewCategoryDialog(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCategory}
                disabled={!newCategoryName.trim()}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50"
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

      {/* Error Toasts */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {errors.map((error) => (
          <ErrorToast
            key={error.id}
            error={error}
            onDismiss={() => dismissError(error.id)}
            onRetry={error.retryFn}
          />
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
        uploadEndpoint="/api/restaurant/menu-items/upload"
      />
    </div>
  )
}
