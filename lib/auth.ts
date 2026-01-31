import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import { prisma } from '@/lib/db'
import { redirect } from 'next/navigation'
import { authConfig } from './auth.config'

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    // Google OAuth for admin users
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    // Credentials for both admin and restaurant users
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { username: credentials.username as string },
          include: { restaurant: true }
        })

        if (!user || !user.password_hash) {
          return null
        }

        // Import bcrypt only when needed (server-side)
        const bcrypt = await import('bcrypt')
        const isPasswordValid = await bcrypt.default.compare(
          credentials.password as string,
          user.password_hash
        )

        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id.toString(),
          name: user.username,
          email: user.email,
          role: user.role,
          restaurantId: user.restaurant_id,
          restaurantName: user.restaurant?.name
        }
      }
    })
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      // For Google sign-in, verify the email is whitelisted
      if (account?.provider === 'google' && user.email) {
        const settings = await prisma.platformSettings.findFirst({
          where: { id: 1 }
        })
        const adminEmails = (settings?.admin_emails as string[]) || []

        if (!adminEmails.includes(user.email.toLowerCase())) {
          // Email not whitelisted
          return false
        }

        // Create or update the admin user in database
        await prisma.user.upsert({
          where: { email: user.email },
          update: {
            username: user.email.split('@')[0],
          },
          create: {
            email: user.email,
            username: user.email.split('@')[0],
            role: 'admin',
            password_hash: null
          }
        })
      }
      return true
    },
    async jwt({ token, user, account }: any) {
      if (user) {
        token.id = user.id
        token.role = user.role || 'admin' // Google users are always admin
        token.restaurantId = user.restaurantId
        token.restaurantName = user.restaurantName
      }
      // For Google sign-in, set role to admin
      if (account?.provider === 'google') {
        token.role = 'admin'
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
  },
})

export async function requireAdmin() {
  const session = await auth()

  if (!session) {
    redirect('/admin/login')
  }

  if (session.user.role !== 'admin') {
    redirect('/admin/login')
  }

  return session
}
