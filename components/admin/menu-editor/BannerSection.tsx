'use client'

import { useRef, useState, useEffect } from 'react'
import { Restaurant } from './types'

interface BannerSectionProps {
  restaurant: Restaurant
  onUpdateName: (name: string) => void
  onUpdateDescription: (description: string) => void
  onUploadBanner: (file: File) => Promise<void>
  onRemoveBanner: () => void
  isUploading?: boolean
}

// Inline editable text component
function InlineText({
  value,
  onSave,
  placeholder,
  className,
  inputClassName
}: {
  value: string
  onSave: (val: string) => void
  placeholder: string
  className?: string
  inputClassName?: string
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setEditValue(value)
  }, [value])

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = () => {
    if (editValue.trim() !== value) {
      onSave(editValue.trim())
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
        className={`bg-white/90 backdrop-blur rounded px-2 py-1 outline-none ${inputClassName}`}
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
      className={`cursor-text hover:bg-white/20 rounded px-2 -mx-2 py-1 transition-colors ${className}`}
      title="Click to edit"
    >
      {value || <span className="opacity-60">{placeholder}</span>}
    </span>
  )
}

export default function BannerSection({
  restaurant,
  onUpdateName,
  onUpdateDescription,
  onUploadBanner,
  onRemoveBanner,
  isUploading = false
}: BannerSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const handleFileSelect = async (file: File) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a JPG, PNG, or WebP image')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Image must be smaller than 10MB')
      return
    }
    await onUploadBanner(file)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileSelect(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFileSelect(file)
  }

  return (
    <header
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      {/* Banner Image or Gradient - matches live dimensions */}
      {restaurant.banner_image_url ? (
        <div className="h-[280px] md:h-[360px] relative overflow-hidden rounded-xl">
          <img
            src={restaurant.banner_image_url}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        </div>
      ) : (
        <div className="h-[200px] md:h-[280px] bg-gradient-to-br from-neutral-900 to-neutral-800 rounded-xl" />
      )}

      {/* Restaurant Info Overlay - bottom positioned like live */}
      <div className="absolute bottom-0 left-0 right-0">
        <div className="px-6 pb-6">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-white tracking-tight">
            <InlineText
              value={restaurant.name}
              onSave={onUpdateName}
              placeholder="Restaurant Name"
              className="text-white"
              inputClassName="text-3xl md:text-4xl font-semibold text-neutral-900"
            />
          </h1>
          <p className="mt-2 text-white/80 text-sm md:text-base max-w-2xl">
            <InlineText
              value={restaurant.description || ''}
              onSave={onUpdateDescription}
              placeholder="Click to add a tagline or description"
              className="text-white/80"
              inputClassName="text-sm md:text-base text-neutral-900 w-full max-w-lg"
            />
          </p>
        </div>
      </div>

      {/* Upload controls - appear on hover */}
      <div className={`absolute top-4 right-4 flex gap-2 transition-opacity ${isHovered || dragOver ? 'opacity-100' : 'opacity-0'}`}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleInputChange}
          className="hidden"
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="h-8 px-3 bg-white/90 backdrop-blur hover:bg-white text-neutral-800 rounded-full font-medium text-sm shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Uploading...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {restaurant.banner_image_url ? 'Change' : 'Upload'}
            </>
          )}
        </button>

        {restaurant.banner_image_url && (
          <button
            onClick={onRemoveBanner}
            className="h-8 px-3 bg-red-500/90 backdrop-blur hover:bg-red-500 text-white rounded-full font-medium text-sm shadow-sm transition-all"
          >
            Remove
          </button>
        )}
      </div>

      {/* Upload hint when no banner */}
      {!restaurant.banner_image_url && !isUploading && (
        <div className={`absolute inset-0 flex items-center justify-center transition-opacity rounded-xl ${dragOver ? 'opacity-100 bg-neutral-900/50' : isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <div className="text-center text-white">
            <svg className="w-10 h-10 mx-auto mb-2 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm font-medium opacity-80">
              {dragOver ? 'Drop image here' : 'Click or drag to upload banner'}
            </p>
          </div>
        </div>
      )}

      {/* Drop zone highlight */}
      {dragOver && (
        <div className="absolute inset-0 border-2 border-dashed border-white/50 rounded-xl pointer-events-none" />
      )}
    </header>
  )
}
