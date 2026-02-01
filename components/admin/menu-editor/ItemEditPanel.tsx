'use client'

import { useState, useEffect, useRef } from 'react'
import { MenuItem, CustomizationGroup, CustomizationOption } from './types'

interface ItemEditPanelProps {
  isOpen: boolean
  item: MenuItem | null
  categories: string[]
  restaurantId: number
  onClose: () => void
  onSave: (item: Partial<MenuItem> & { id?: number }) => Promise<void>
  uploadEndpoint?: string // Optional custom upload endpoint for restaurant portal
}

// Generate unique ID
const makeId = () => {
  if (typeof globalThis.crypto?.randomUUID === 'function') return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

// Format price
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price)
}

export default function ItemEditPanel({
  isOpen,
  item,
  categories,
  restaurantId,
  onClose,
  onSave,
  uploadEndpoint = '/api/admin/menu-items/upload'
}: ItemEditPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form state
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [customizations, setCustomizations] = useState<CustomizationGroup[]>([])

  // UI state
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Populate form when item changes
  useEffect(() => {
    if (item) {
      setName(item.name)
      setPrice(item.price.toString())
      setDescription(item.description || '')
      setCategory(item.category || '')
      setIsActive(item.is_active)
      setImagePreview(item.image_url)
      setCustomizations(item.customizations || [])
    } else {
      // Reset for new item
      setName('')
      setPrice('')
      setDescription('')
      setCategory('')
      setIsActive(true)
      setImage(null)
      setImagePreview(null)
      setCustomizations([])
    }
    setError('')
  }, [item, isOpen])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload JPG, PNG, or WebP image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5MB')
      return
    }

    setImage(file)
    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    setImage(null)
    setImagePreview(null)
  }

  // Customization handlers
  const addCustomizationGroup = () => {
    setCustomizations([...customizations, {
      id: makeId(),
      name: '',
      selection_type: 'single',
      required: false,
      options: [{ id: makeId(), label: '', price_delta: 0 }]
    }])
  }

  const removeCustomizationGroup = (groupId: string) => {
    setCustomizations(customizations.filter(g => g.id !== groupId))
  }

  const updateCustomizationGroup = (groupId: string, updates: Partial<CustomizationGroup>) => {
    setCustomizations(customizations.map(g =>
      g.id === groupId ? { ...g, ...updates } : g
    ))
  }

  const addOption = (groupId: string) => {
    setCustomizations(customizations.map(g =>
      g.id === groupId
        ? { ...g, options: [...g.options, { id: makeId(), label: '', price_delta: 0 }] }
        : g
    ))
  }

  const removeOption = (groupId: string, optionId: string) => {
    setCustomizations(customizations.map(g =>
      g.id === groupId
        ? { ...g, options: g.options.filter(o => o.id !== optionId) }
        : g
    ))
  }

  const updateOption = (groupId: string, optionId: string, updates: Partial<CustomizationOption>) => {
    setCustomizations(customizations.map(g =>
      g.id === groupId
        ? { ...g, options: g.options.map(o => o.id === optionId ? { ...o, ...updates } : o) }
        : g
    ))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!name.trim()) {
      setError('Item name is required')
      return
    }
    if (name.length > 200) {
      setError('Item name too long (max 200 characters)')
      return
    }

    const priceNum = parseFloat(price)
    if (!price || isNaN(priceNum) || priceNum <= 0) {
      setError('Price must be greater than 0')
      return
    }
    if (priceNum > 9999.99) {
      setError('Price is too high (max $9,999.99)')
      return
    }

    if (description && description.length > 2000) {
      setError('Description too long (max 2000 characters)')
      return
    }

    // Validate customizations
    for (const group of customizations) {
      if (!group.name.trim()) {
        setError('All customization group names are required')
        return
      }
      if (group.options.length === 0) {
        setError(`Group "${group.name}" needs at least one option`)
        return
      }
      for (const option of group.options) {
        if (!option.label.trim()) {
          setError(`All options in "${group.name}" need labels`)
          return
        }
      }
    }

    setSaving(true)

    try {
      // Upload image if new
      let imageUrl = item?.image_url || null
      if (image) {
        const formData = new FormData()
        formData.append('image', image)
        formData.append('restaurantId', restaurantId.toString())

        const uploadRes = await fetch(uploadEndpoint, {
          method: 'POST',
          body: formData
        })
        if (!uploadRes.ok) throw new Error('Failed to upload image')
        const uploadData = await uploadRes.json()
        imageUrl = uploadData.imageUrl || uploadData.url
      } else if (imagePreview === null && item?.image_url) {
        // Image was removed
        imageUrl = null
      }

      await onSave({
        id: item?.id,
        restaurant_id: restaurantId,
        name: name.trim(),
        price: priceNum,
        description: description.trim() || null,
        category: category.trim() || null,
        is_active: isActive,
        image_url: imageUrl,
        customizations: customizations.length > 0 ? customizations : null
      })

      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save item')
    } finally {
      setSaving(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-end">
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Panel */}
      <div className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-bold text-gray-900">
              {item ? 'Edit Item' : 'New Item'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mx-6 mt-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Form Fields */}
          <div className="p-6 space-y-6">
            {/* Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
              {imagePreview ? (
                <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-orange-400 hover:bg-orange-50 transition-colors"
                >
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm text-gray-500 mt-2">Click to upload image</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Item name"
                maxLength={200}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none"
              />
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="9999.99"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this item..."
                rows={3}
                maxLength={2000}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none resize-none"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Appetizers, Main Course"
                list="category-suggestions"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none"
              />
              <datalist id="category-suggestions">
                {categories.map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">Visible on Menu</div>
                <div className="text-sm text-gray-500">Hidden items won't appear to customers</div>
              </div>
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className={`relative w-14 h-8 rounded-full transition-colors ${isActive ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-transform ${isActive ? 'left-7' : 'left-1'}`} />
              </button>
            </div>

            {/* Customizations */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-medium text-gray-700">Customizations</label>
                <button
                  type="button"
                  onClick={addCustomizationGroup}
                  className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                >
                  + Add Group
                </button>
              </div>

              {customizations.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                  <p className="text-gray-500 text-sm">No customizations yet</p>
                  <button
                    type="button"
                    onClick={addCustomizationGroup}
                    className="mt-2 text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    Add your first customization group
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {customizations.map((group) => (
                    <div key={group.id} className="border border-gray-200 rounded-lg p-4">
                      {/* Group Header */}
                      <div className="flex items-start gap-3 mb-3">
                        <input
                          type="text"
                          value={group.name}
                          onChange={(e) => updateCustomizationGroup(group.id, { name: e.target.value })}
                          placeholder="Group name (e.g., Size)"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeCustomizationGroup(group.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>

                      {/* Group Settings */}
                      <div className="flex gap-4 mb-3 text-sm">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={group.selection_type === 'single'}
                            onChange={() => updateCustomizationGroup(group.id, { selection_type: 'single' })}
                          />
                          Single choice
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={group.selection_type === 'multiple'}
                            onChange={() => updateCustomizationGroup(group.id, { selection_type: 'multiple' })}
                          />
                          Multiple choice
                        </label>
                        <label className="flex items-center gap-2 ml-auto">
                          <input
                            type="checkbox"
                            checked={group.required}
                            onChange={(e) => updateCustomizationGroup(group.id, { required: e.target.checked })}
                          />
                          Required
                        </label>
                      </div>

                      {/* Options */}
                      <div className="space-y-2">
                        {group.options.map((option) => (
                          <div key={option.id} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={option.label}
                              onChange={(e) => updateOption(group.id, option.id, { label: e.target.value })}
                              placeholder="Option label"
                              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
                            />
                            <div className="relative w-24">
                              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                              <input
                                type="number"
                                step="0.01"
                                value={option.price_delta || ''}
                                onChange={(e) => updateOption(group.id, option.id, { price_delta: parseFloat(e.target.value) || 0 })}
                                placeholder="0.00"
                                className="w-full pl-6 pr-2 py-2 border border-gray-200 rounded-lg text-sm"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeOption(group.id, option.id)}
                              disabled={group.options.length === 1}
                              className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-30"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => addOption(group.id)}
                        className="mt-2 text-sm text-orange-600 hover:text-orange-700"
                      >
                        + Add option
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving && (
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
              {saving ? 'Saving...' : (item ? 'Save Changes' : 'Create Item')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
