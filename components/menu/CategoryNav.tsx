'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

interface NavItem {
  id: string
  label: string
}

interface CategoryNavProps {
  navItems: NavItem[]
}

export default function CategoryNav({ navItems }: CategoryNavProps) {
  const [showNav, setShowNav] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('')
  const containerRef = useRef<HTMLDivElement>(null)

  // Hero visibility observer
  useEffect(() => {
    const heroEl = document.getElementById('hero-section')
    if (!heroEl) return

    const observer = new IntersectionObserver(
      ([entry]) => setShowNav(!entry.isIntersecting),
      { threshold: 0 }
    )
    observer.observe(heroEl)
    return () => observer.disconnect()
  }, [])

  // Scroll spy
  useEffect(() => {
    const sections = document.querySelectorAll('[data-nav-section]')
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      {
        rootMargin: '-80px 0px -70% 0px',
        threshold: 0
      }
    )

    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  // Auto-scroll active pill into view
  useEffect(() => {
    if (!activeSection || !containerRef.current) return

    const activePill = containerRef.current.querySelector(`[data-nav-pill="${activeSection}"]`)
    if (!activePill) return

    const pillRect = activePill.getBoundingClientRect()
    const containerRect = containerRef.current.getBoundingClientRect()

    if (pillRect.left < containerRect.left || pillRect.right > containerRect.right) {
      activePill.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      })
    }
  }, [activeSection])

  // Click handler
  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (!element) return

    const navHeight = 64
    const elementPosition = element.getBoundingClientRect().top
    const offsetPosition = elementPosition + window.pageYOffset - navHeight - 16

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })

    setActiveSection(sectionId)
  }, [])

  if (navItems.length === 0) return null

  return (
    <nav
      role="navigation"
      aria-label="Menu sections"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        showNav
          ? 'translate-y-0 opacity-100'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-white border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div
            ref={containerRef}
            className="flex gap-1 overflow-x-auto py-3 scrollbar-hide"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                data-nav-pill={item.id}
                onClick={() => scrollToSection(item.id)}
                aria-current={activeSection === item.id ? 'true' : undefined}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeSection === item.id
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}
