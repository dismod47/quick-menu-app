'use client'

import { useState, useRef, useEffect, KeyboardEvent } from 'react'

interface InlineEditableTextProps {
  value: string
  onSave: (value: string) => void
  placeholder?: string
  className?: string
  inputClassName?: string
  multiline?: boolean
  maxLength?: number
}

export default function InlineEditableText({
  value,
  onSave,
  placeholder = 'Click to edit',
  className = '',
  inputClassName = '',
  multiline = false,
  maxLength
}: InlineEditableTextProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const [displayValue, setDisplayValue] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  // Only sync from prop when the external value actually changes
  // (not from our own save action)
  useEffect(() => {
    setEditValue(value)
    setDisplayValue(value)
  }, [value])

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = () => {
    const trimmed = editValue.trim()
    // Update display value immediately for seamless UX
    setDisplayValue(trimmed || value)
    setIsEditing(false)
    if (trimmed !== value) {
      onSave(trimmed)
    }
  }

  const handleCancel = () => {
    setEditValue(value)
    setIsEditing(false)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      // Shift+Enter allows newline in multiline mode
      if (multiline && e.shiftKey) {
        return // Let default behavior add newline
      }
      e.preventDefault()
      handleSave()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      handleCancel()
    }
  }

  const handleClick = () => {
    setIsEditing(true)
  }

  if (isEditing) {
    const sharedProps = {
      ref: inputRef as any,
      value: editValue,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setEditValue(e.target.value),
      onBlur: handleSave,
      onKeyDown: handleKeyDown,
      maxLength,
      className: `w-full bg-white border-2 border-orange-400 rounded px-2 py-1 outline-none focus:border-orange-500 ${inputClassName}`
    }

    if (multiline) {
      return (
        <textarea
          {...sharedProps}
          rows={3}
        />
      )
    }

    return <input type="text" {...sharedProps} />
  }

  return (
    <span
      onClick={handleClick}
      className={`cursor-pointer hover:bg-orange-100 rounded px-1 -mx-1 transition-colors ${className} ${!displayValue ? 'text-gray-400 italic' : ''}`}
      title="Click to edit"
    >
      {displayValue || placeholder}
    </span>
  )
}
