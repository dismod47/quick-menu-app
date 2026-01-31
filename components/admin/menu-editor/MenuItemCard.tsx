'use client'

import { forwardRef, useState, useRef, useEffect } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MenuItem } from './types'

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

// Format price
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price)
}

// Inline editable field component
const InlineField = ({
  value,
  onSave,
  type = 'text',
  className = '',
  placeholder = ''
}: {
  value: string
  onSave: (val: string) => void
  type?: 'text' | 'price' | 'textarea'
  className?: string
  placeholder?: string
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = () => {
    if (editValue !== value) {
      onSave(editValue)
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && type !== 'textarea') {
      e.preventDefault()
      handleSave()
    }
    if (e.key === 'Escape') {
      setEditValue(value)
      setIsEditing(false)
    }
  }

  if (isEditing) {
    if (type === 'textarea') {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          className={`w-full bg-white border border-neutral-300 rounded px-2 py-1 text-sm resize-none focus:outline-none focus:border-neutral-400 ${className}`}
          placeholder={placeholder}
          rows={2}
        />
      )
    }
    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type={type === 'price' ? 'number' : 'text'}
        step={type === 'price' ? '0.01' : undefined}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={`bg-white border border-neutral-300 rounded px-2 py-1 focus:outline-none focus:border-neutral-400 ${className}`}
        placeholder={placeholder}
      />
    )
  }

  return (
    <span
      onClick={(e) => {
        e.stopPropagation()
        setIsEditing(true)
      }}
      className={`cursor-text hover:bg-neutral-100 rounded px-1 -mx-1 transition-colors ${className}`}
      title="Click to edit"
    >
      {value || <span className="text-neutral-400 italic">{placeholder}</span>}
    </span>
  )
}

const MenuItemCardBase = forwardRef<HTMLDivElement, MenuItemCardProps & {
  dragProps?: any
  style?: React.CSSProperties
}>(
  ({ item, onEdit, onDelete, onDuplicate, onUpdateField, onImageChange, onOpenCustomizations, isDragging, dragProps, style }, ref) => {
    const [isHovered, setIsHovered] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const isOutOfStock = item.in_stock === false
    const hasCustomizations = item.customizations && item.customizations.length > 0

    const handleImageClick = (e: React.MouseEvent) => {
      e.stopPropagation()
      if (onImageChange) {
        fileInputRef.current?.click()
      }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file && onImageChange) {
        onImageChange(file)
      }
      e.target.value = ''
    }

    const handleFieldUpdate = (field: keyof MenuItem, value: any) => {
      if (onUpdateField) {
        onUpdateField(field, value)
      }
    }

    return (
      <article
        ref={ref}
        style={style}
        {...dragProps}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          relative group bg-white border border-neutral-200 rounded-xl overflow-hidden transition-all duration-200
          ${isDragging ? 'opacity-50 scale-[1.02] shadow-lg z-50 border-neutral-400' : ''}
          ${isOutOfStock ? 'opacity-60' : 'hover:border-neutral-300 hover:shadow-sm'}
          ${!item.is_active ? 'bg-neutral-50' : ''}
          cursor-grab active:cursor-grabbing
        `}
      >
        {/* Horizontal layout matching live view */}
        <div className="flex gap-4 p-4">
          {/* Content - left side */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              {/* Name - editable */}
              {onUpdateField ? (
                <h3 className={`font-medium leading-tight ${isOutOfStock ? 'text-neutral-500' : 'text-neutral-900'}`}>
                  <InlineField
                    value={item.name}
                    onSave={(val) => handleFieldUpdate('name', val)}
                    placeholder="Item name"
                    className="font-medium"
                  />
                </h3>
              ) : (
                <h3 className={`font-medium leading-tight ${isOutOfStock ? 'text-neutral-500' : 'text-neutral-900'}`}>
                  {item.name}
                </h3>
              )}

              {/* Status badges */}
              <div className="flex flex-col gap-1 flex-shrink-0">
                {!item.is_active && (
                  <span className="text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded font-medium">
                    Hidden
                  </span>
                )}
                {hasCustomizations && !isOutOfStock && (
                  <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
                    Options
                  </span>
                )}
              </div>
            </div>

            {/* Description - editable */}
            {onUpdateField ? (
              <div className="mt-1 text-sm text-neutral-500 line-clamp-2">
                <InlineField
                  value={item.description || ''}
                  onSave={(val) => handleFieldUpdate('description', val || null)}
                  type="textarea"
                  placeholder="Add description..."
                  className="text-sm text-neutral-500"
                />
              </div>
            ) : item.description ? (
              <p className="mt-1 text-sm text-neutral-500 line-clamp-2">
                {item.description}
              </p>
            ) : null}

            {/* Price and actions row */}
            <div className="mt-3 flex items-center justify-between gap-3">
              {/* Price - editable */}
              {onUpdateField ? (
                <span className={`text-base font-semibold ${isOutOfStock ? 'text-neutral-400' : 'text-neutral-900'}`}>
                  <InlineField
                    value={item.price.toString()}
                    onSave={(val) => handleFieldUpdate('price', parseFloat(val) || 0)}
                    type="price"
                    placeholder="0.00"
                    className="text-base font-semibold w-20"
                  />
                </span>
              ) : (
                <span className={`text-base font-semibold ${isOutOfStock ? 'text-neutral-400' : 'text-neutral-900'}`}>
                  {formatPrice(item.price)}
                </span>
              )}

              {/* Status indicator or Edit button */}
              {isOutOfStock ? (
                <span className="text-xs text-neutral-400 font-medium">
                  Sold out
                </span>
              ) : (
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit(); }}
                  className="h-8 px-3 text-sm font-medium rounded-full bg-neutral-900 text-white hover:bg-neutral-800 transition-colors opacity-0 group-hover:opacity-100"
                >
                  Edit
                </button>
              )}
            </div>
          </div>

          {/* Image - right side (matches live 24x24 = w-24 h-24) */}
          <div
            className={`relative flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-neutral-100 ${isOutOfStock ? 'grayscale' : ''}`}
            onClick={handleImageClick}
          >
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  isOutOfStock ? '' : 'group-hover:scale-105'
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-8 h-8 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}

            {/* Image change overlay - editor only */}
            {onImageChange && (
              <div
                className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity cursor-pointer ${isHovered ? 'opacity-100' : 'opacity-0'}`}
              >
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            )}
          </div>
        </div>

        {/* Hover action bar - minimal */}
        <div className={`absolute top-2 right-2 flex gap-1 transition-opacity ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          {/* Stock toggle */}
          {onUpdateField && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleFieldUpdate('in_stock', !item.in_stock)
              }}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors shadow-sm ${
                item.in_stock !== false
                  ? 'bg-white hover:bg-neutral-100'
                  : 'bg-red-50 hover:bg-red-100'
              }`}
              title={item.in_stock !== false ? 'Mark as out of stock' : 'Mark as in stock'}
            >
              {item.in_stock !== false ? (
                <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          )}

          {/* Visibility toggle */}
          {onUpdateField && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleFieldUpdate('is_active', !item.is_active)
              }}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors shadow-sm ${
                item.is_active !== false
                  ? 'bg-white hover:bg-neutral-100'
                  : 'bg-amber-50 hover:bg-amber-100'
              }`}
              title={item.is_active !== false ? 'Hide item' : 'Show item'}
            >
              {item.is_active !== false ? (
                <svg className="w-3.5 h-3.5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              )}
            </button>
          )}

          {/* Customizations */}
          {onOpenCustomizations && (
            <button
              onClick={(e) => { e.stopPropagation(); onOpenCustomizations(); }}
              className="w-7 h-7 bg-white rounded-full flex items-center justify-center hover:bg-neutral-100 transition-colors shadow-sm"
              title="Edit options"
            >
              <svg className="w-3.5 h-3.5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </button>
          )}

          {/* Duplicate */}
          {onDuplicate && (
            <button
              onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
              className="w-7 h-7 bg-white rounded-full flex items-center justify-center hover:bg-neutral-100 transition-colors shadow-sm"
              title="Duplicate"
            >
              <svg className="w-3.5 h-3.5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          )}

          {/* Delete */}
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="w-7 h-7 bg-white rounded-full flex items-center justify-center hover:bg-red-50 transition-colors shadow-sm"
            title="Delete"
          >
            <svg className="w-3.5 h-3.5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </article>
    )
  }
)

MenuItemCardBase.displayName = 'MenuItemCardBase'

// Sortable wrapper - entire card is draggable
export default function MenuItemCard(props: MenuItemCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: props.item.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  return (
    <MenuItemCardBase
      {...props}
      ref={setNodeRef}
      style={style}
      isDragging={isDragging}
      dragProps={{ ...attributes, ...listeners }}
    />
  )
}

// Non-sortable version for highlights
export function MenuItemCardStatic(props: MenuItemCardProps) {
  return <MenuItemCardBase {...props} />
}
