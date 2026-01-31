'use client'

import { useState, ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LucideIcon, User, LogOut, Menu, X } from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: LucideIcon | ReactNode
}

interface DashboardSidebarProps {
  title: string
  brandIcon?: LucideIcon
  navItems: NavItem[]
  username: string
  onLogout: () => void
  variant?: 'light' | 'dark'
}

function isLucideIcon(icon: LucideIcon | ReactNode): icon is LucideIcon {
  // Lucide icons are ForwardRefExoticComponent (objects with render), not plain functions
  return typeof icon === 'function' || (typeof icon === 'object' && icon !== null && 'render' in icon)
}

export default function DashboardSidebar({
  title,
  brandIcon: BrandIcon,
  navItems,
  username,
  onLogout,
  variant = 'dark'
}: DashboardSidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isLight = variant === 'light'

  const renderIcon = (icon: LucideIcon | ReactNode, className?: string) => {
    if (isLucideIcon(icon)) {
      const Icon = icon
      return <Icon className={className || "w-5 h-5"} />
    }
    return icon
  }

  const sidebarContent = (
    <>
      {/* Header/Brand */}
      <div className={`p-6 border-b ${isLight ? 'border-gray-200' : 'border-[#3d3d3d]'}`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
            {BrandIcon ? (
              <BrandIcon className="w-5 h-5 text-white" />
            ) : (
              <span className="text-white font-semibold text-sm">{title.charAt(0)}</span>
            )}
          </div>
          <span className={`font-semibold text-lg ${isLight ? 'text-gray-900' : 'text-[#e5e5e5]'}`}>
            {title}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                    isActive
                      ? isLight
                        ? 'bg-gray-900 text-white'
                        : 'bg-[#3d3d3d] text-white border-l-2 border-gray-500'
                      : isLight
                        ? 'text-gray-700 hover:bg-gray-100'
                        : 'text-[#a3a3a3] hover:bg-[#383838] hover:text-[#e5e5e5]'
                  }`}
                >
                  <span className="w-5 h-5">{renderIcon(item.icon)}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Section */}
      <div className={`p-4 border-t ${isLight ? 'border-gray-200' : 'border-[#3d3d3d]'}`}>
        {isLight ? (
          <>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100">
                <User className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate text-gray-900">
                  Admin User
                </div>
                <div className="text-xs truncate text-gray-500">
                  {username}@restaurant.com
                </div>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors bg-gray-100 hover:bg-gray-200 text-gray-700"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <button
            onClick={onLogout}
            className="flex items-center gap-3 w-full px-2 py-2 text-sm text-[#a3a3a3] hover:text-[#e5e5e5] hover:bg-[#383838] rounded transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="truncate">{username}</span>
            <svg className="w-4 h-4 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        )}
      </div>
    </>
  )

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className={`md:hidden fixed top-4 left-4 z-40 p-2 rounded-lg ${isLight ? 'bg-white border border-gray-200 text-gray-700' : 'bg-[#2d2d2d] text-white'}`}
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`md:hidden fixed top-0 left-0 h-full w-64 z-50 flex flex-col transform transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isLight ? 'bg-white border-r border-gray-200' : 'bg-[#2d2d2d]'}`}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className={`absolute top-4 right-4 ${isLight ? 'text-gray-400 hover:text-gray-600' : 'text-[#a3a3a3] hover:text-white'}`}
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className={`hidden md:flex fixed top-0 left-0 h-full ${isLight ? 'w-64' : 'w-[220px]'} flex-col z-30 ${isLight ? 'bg-white border-r border-gray-200' : 'bg-[#2d2d2d]'}`}>
        {sidebarContent}
      </aside>
    </>
  )
}
