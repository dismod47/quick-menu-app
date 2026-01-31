'use client'

import { useSortable } from '@dnd-kit/sortable'
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useDroppable } from '@dnd-kit/core'
import { useState, useRef, useEffect } from 'react'
import MenuItemCard from './MenuItemCard'
import { MenuItem } from './types'

// Inline editable category name
function CategoryNameEditor({
  value,
  onSave,
  className
}: {
  value: string
  onSave: (val: string) => void
  className?: string
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = () => {
    if (editValue.trim() && editValue !== value) {
      onSave(editValue.trim())
    } else {
      setEditValue(value)
    }
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSave()
          if (e.key === 'Escape') {
            setEditValue(value)
            setIsEditing(false)
          }
        }}
        className="text-2xl font-semibold text-neutral-900 bg-transparent border-b-2 border-neutral-300 focus:border-neutral-900 outline-none px-1"
      />
    )
  }

  return (
    <h2
      onClick={() => setIsEditing(true)}
      className={`text-2xl font-semibold text-neutral-900 cursor-text hover:bg-neutral-100 rounded px-1 -mx-1 transition-colors ${className}`}
      title="Click to rename"
    >
      {value}
    </h2>
  )
}

// Add item placeholder card
function AddItemCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="
        bg-white border-2 border-dashed border-neutral-200 rounded-xl
        hover:border-neutral-400 hover:bg-neutral-50 transition-all
        flex items-center justify-center gap-2 p-4 min-h-[120px]
      "
    >
      <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      <span className="text-sm font-medium text-neutral-500">Add Item</span>
    </button>
  )
}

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

export default function CategorySection({
  id,
  name,
  items,
  onUpdateName,
  onDelete,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onDuplicateItem,
  onUpdateItemField,
  onItemImageChange,
  onOpenCustomizations,
  isCollapsed = false,
  onToggleCollapse
}: CategorySectionProps) {
  const [isHovered, setIsHovered] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id })

  // Make the category section a drop target for items
  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `category-drop-${id}`,
    data: { categoryId: id, categoryName: name }
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  const itemIds = items.map(item => item.id)

  return (
    <section
      ref={(node) => {
        setNodeRef(node)
        setDroppableRef(node)
      }}
      style={style}
      data-category-name={name}
      data-category-id={id}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        scroll-mt-20 mb-12 relative
        ${isDragging ? 'opacity-50' : ''}
        ${isOver ? 'ring-2 ring-neutral-400 ring-offset-4 rounded-lg' : ''}
      `}
    >
      {/* Category Header - matches live style */}
      <div className="flex items-center gap-3 mb-6">
        {/* Drag Handle - subtle */}
        <div
          {...attributes}
          {...listeners}
          className={`
            p-1.5 rounded cursor-grab active:cursor-grabbing transition-opacity
            ${isHovered ? 'opacity-100' : 'opacity-0'}
            hover:bg-neutral-100
          `}
          title="Drag to reorder category"
        >
          <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </div>

        {/* Category Name - click to edit */}
        <CategoryNameEditor
          value={name}
          onSave={onUpdateName}
        />

        {/* Item count badge */}
        <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>

        {/* Collapse toggle */}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className={`p-1 rounded hover:bg-neutral-100 transition-opacity ${isHovered ? 'opacity-100' : 'opacity-0'}`}
            title={isCollapsed ? 'Expand' : 'Collapse'}
          >
            <svg
              className={`w-4 h-4 text-neutral-500 transition-transform ${isCollapsed ? '-rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        )}

        {/* Delete category */}
        <button
          onClick={onDelete}
          className={`p-1 rounded hover:bg-red-50 transition-opacity ${isHovered ? 'opacity-100' : 'opacity-0'}`}
          title="Delete category"
        >
          <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>

        {/* Add item button */}
        <button
          onClick={onAddItem}
          className={`ml-auto h-8 px-3 text-sm font-medium rounded-full bg-neutral-900 text-white hover:bg-neutral-800 transition-all ${isHovered ? 'opacity-100' : 'opacity-0'}`}
        >
          + Add Item
        </button>
      </div>

      {/* Items Grid - matches live layout */}
      {!isCollapsed && (
        <SortableContext items={itemIds} strategy={rectSortingStrategy}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onEdit={() => onEditItem(item)}
                onDelete={() => onDeleteItem(item)}
                onDuplicate={onDuplicateItem ? () => onDuplicateItem(item) : undefined}
                onUpdateField={onUpdateItemField ? (field, value) => onUpdateItemField(item, field, value) : undefined}
                onImageChange={onItemImageChange ? (file) => onItemImageChange(item, file) : undefined}
                onOpenCustomizations={onOpenCustomizations ? () => onOpenCustomizations(item) : undefined}
              />
            ))}
            {/* Add item placeholder at the end */}
            <AddItemCard onClick={onAddItem} />
          </div>
        </SortableContext>
      )}

      {/* Collapsed state */}
      {isCollapsed && items.length > 0 && (
        <div className="py-4 text-center text-neutral-500 bg-neutral-50 rounded-lg border border-neutral-200">
          <span className="text-sm">{items.length} items hidden</span>
          <button
            onClick={onToggleCollapse}
            className="ml-2 text-sm text-neutral-700 hover:underline"
          >
            Show
          </button>
        </div>
      )}
    </section>
  )
}
