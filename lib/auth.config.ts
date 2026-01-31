import type { NextAuthConfig } from 'next-auth'

// Edge-compatible auth config (no Prisma/database imports)
// This is used by middleware for JWT validation only
export const authConfig: NextAuthConfig = {
  providers: [], // Providers configured in auth.ts (server-side only)
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.restaurantId = user.restaurantId
        token.restaurantName = user.restaurantName
      }
      return token
    },
    async session({ session, token }: any) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.restaurantId = token.restaurantId as number | null
        session.user.restaurantName = token.restaurantName as string | undefined
      }
      return session
    },
    authorized({ auth, request: { nextUrl } }) {
      const token = auth
      const path = nextUrl.pathname

      // Restaurant routes - require restaurant role
      if (path.startsWith('/restaurant') && path !== '/restaurant/login') {
        return token?.user?.role === 'restaurant'
      }

      // Admin routes - require admin role
      if (path.startsWith('/admin') && path !== '/admin/login') {
        return token?.user?.role === 'admin'
      }

      return true
    }
  },
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
}
