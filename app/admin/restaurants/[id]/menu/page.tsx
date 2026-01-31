'use client'

import { use } from 'react'
import { MenuEditorCanvas } from '@/components/admin/menu-editor'

interface PageProps {
  params: Promise<{ id: string }>
}

export default function MenuEditorPage({ params }: PageProps) {
  const { id } = use(params)
  const restaurantId = parseInt(id)

  if (isNaN(restaurantId)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>Invalid restaurant ID</p>
        </div>
      </div>
    )
  }

  return <MenuEditorCanvas restaurantId={restaurantId} />
}
