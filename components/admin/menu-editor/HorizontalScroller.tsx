'use client'

import { ReactNode } from 'react'

interface HorizontalScrollerProps {
  children: ReactNode
  className?: string
  columns?: number
}

export default function HorizontalScroller({
  children,
  className = '',
  columns = 3
}: HorizontalScrollerProps) {
  return (
    <div
      className={`grid gap-4 ${className}`}
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`
      }}
    >
      {children}
    </div>
  )
}
