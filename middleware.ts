import NextAuth from 'next-auth'
import { authConfig } from '@/lib/auth.config'
import { NextResponse } from 'next/server'

const { auth } = NextAuth(authConfig)

export default auth((req) => {
  const token = req.auth
  const path = req.nextUrl.pathname

  // Restaurant routes - require restaurant role
  if (path.startsWith('/restaurant') && path !== '/restaurant/login') {
    if (!token || token.user?.role !== 'restaurant') {
      return NextResponse.redirect(new URL('/restaurant/login', req.url))
    }
  }

  // Admin routes - require admin role
  if (path.startsWith('/admin') && path !== '/admin/login') {
    if (!token || token.user?.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login', req.url))
    }
  }

  // Let login pages handle already-logged-in users (they show switch account UI)
  return NextResponse.next()
})

export const config = {
  matcher: ['/restaurant/:path*', '/admin/:path*']
}
