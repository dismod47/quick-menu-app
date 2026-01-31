import Link from 'next/link'
import { LucideIcon } from 'lucide-react'
import { ReactNode } from 'react'

interface NavCardProps {
  href: string
  icon: LucideIcon | ReactNode
  title: string
  description: string
  iconColor?: string // e.g., "bg-blue-50 text-blue-600 border-blue-200"
  disabled?: boolean
  count?: number | string
}

function isLucideIcon(icon: LucideIcon | ReactNode): icon is LucideIcon {
  // Lucide icons are ForwardRefExoticComponent (objects with render), not plain functions
  return typeof icon === 'function' || (typeof icon === 'object' && icon !== null && 'render' in icon)
}

export default function NavCard({
  href,
  icon,
  title,
  description,
  iconColor,
  disabled = false,
  count
}: NavCardProps) {
  const renderIcon = () => {
    if (isLucideIcon(icon)) {
      const Icon = icon
      return <Icon className="w-6 h-6" />
    }
    return icon
  }

  // If iconColor is provided, use new styling, otherwise use legacy styling
  const hasNewStyling = !!iconColor

  const content = hasNewStyling ? (
    <>
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 border ${iconColor} ${disabled ? 'opacity-50' : ''}`}>
        {renderIcon()}
      </div>
      <h3 className={`font-medium mb-1 transition-colors ${disabled ? 'text-gray-400' : 'text-gray-900 group-hover:text-gray-700'}`}>
        {title}
        {disabled && <span className="ml-2 text-xs font-normal text-gray-400">(Coming Soon)</span>}
      </h3>
      <p className={`text-sm ${disabled ? 'text-gray-400' : 'text-gray-600'}`}>{description}</p>
      {count !== undefined && !disabled && (
        <span className="absolute top-4 right-4 text-sm text-gray-600 bg-gray-100 px-2.5 py-1 rounded">
          {count}
        </span>
      )}
    </>
  ) : (
    // Legacy styling for RestaurantDashboardClient
    <>
      <div className="text-[#6b7280] group-hover:text-[#4b5563]">
        {renderIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-base md:text-lg font-semibold text-[#111827]">{title}</h3>
        <p className="text-sm text-[#6b7280] truncate">{description}</p>
      </div>
      {count !== undefined && (
        <span className="text-sm text-[#6b7280] bg-[#f3f4f6] px-2.5 py-1 rounded">
          {count}
        </span>
      )}
    </>
  )

  if (disabled) {
    return (
      <div className="relative bg-white border border-gray-200 rounded-xl p-6 opacity-60 cursor-not-allowed">
        {content}
      </div>
    )
  }

  if (hasNewStyling) {
    return (
      <Link
        href={href}
        className="relative bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 hover:shadow-md transition-all text-left group block"
      >
        {content}
      </Link>
    )
  }

  // Legacy styling
  return (
    <Link
      href={href}
      className="flex items-center gap-4 bg-white rounded-md p-4 md:p-5 hover:bg-[#f9fafb] transition-colors duration-150 group"
    >
      {content}
    </Link>
  )
}
