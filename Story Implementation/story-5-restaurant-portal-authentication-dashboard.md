# Story 5: Restaurant Portal Authentication & Dashboard UI

Status: ready-for-dev

## Story

As a **restaurant owner/staff member**,
I want **to log into a dedicated restaurant portal with my credentials and see a dashboard interface**,
so that **I can access my restaurant's order management system securely**.

## Acceptance Criteria

1. **Restaurant Login Page Implemented**
   - Login page accessible at `/restaurant/login`
   - Form with username and password fields
   - Clean, professional UI with restaurant branding
   - "Login" button to submit credentials
   - Error messages for invalid credentials
   - Loading state during authentication
   - Cannot access if already logged in (redirect to dashboard)
   - Link to admin contact for password reset requests

2. **Next-Auth Credential Authentication Working**
   - Uses Next-Auth (Auth.js) with CredentialsProvider
   - Validates username and password against Users table
   - Checks user role is "restaurant" (not admin)
   - Verifies password using bcrypt comparison
   - Creates session on successful authentication
   - Session includes: user ID, role, restaurant_id
   - Session persists across browser refreshes
   - Session expires after reasonable timeout (7 days default)

3. **Role-Based Access Control (RBAC)**
   - Middleware or auth check protects `/restaurant/*` routes
   - Only users with role "restaurant" can access portal
   - Admin users redirected to admin portal if they try to access `/restaurant/login`
   - Unauthenticated users redirected to login page
   - Restaurant users cannot access `/admin/*` routes
   - Session includes restaurant_id for data scoping

4. **Restaurant Dashboard UI Created**
   - Dashboard accessible at `/restaurant/dashboard`
   - Protected route (requires authentication)
   - Clean, single-screen layout optimized for quick order viewing
   - Restaurant name displayed in header
   - Empty state message: "No orders yet. Waiting for customers..."
   - Placeholder for order list (to be implemented in Story 6)
   - Logout button in header/nav
   - Mobile-responsive design (works on phone, tablet, laptop)

5. **Restaurant-Scoped Data Access Pattern**
   - All database queries filter by restaurant_id from session
   - Restaurant can only see their own orders (not other restaurants)
   - Restaurant name fetched based on authenticated user's restaurant_id
   - Data access helper function created for scoping queries
   - Security: Prevents access to other restaurant data even with direct API calls

6. **Logout Functionality**
   - Logout button visible in dashboard header
   - Clicking logout terminates session
   - User redirected to `/restaurant/login` after logout
   - Session cleared from client and server
   - Confirmation message: "Logged out successfully"

7. **User Experience & Error Handling**
   - Form validation: required fields, minimum password length
   - Clear error messages: "Invalid username or password"
   - Rate limiting on login attempts (optional for MVP)
   - Remember session across browser tabs
   - Auto-redirect after login to dashboard
   - Loading indicators for async operations

## Tasks / Subtasks

- [ ] **Task 1: Configure Next-Auth for Restaurant Role** (AC: #2)
  - [ ] Update `/app/api/auth/[...nextauth]/route.ts` with CredentialsProvider
  - [ ] Add authorize function to validate restaurant credentials
  - [ ] Query Users table for username match with role "restaurant"
  - [ ] Use bcrypt to compare password with password_hash
  - [ ] Return user object with id, username, role, restaurant_id on success
  - [ ] Return null on authentication failure
  - [ ] Configure session callback to include custom fields (role, restaurant_id)
  - [ ] Configure JWT callback to persist custom fields in token

- [ ] **Task 2: Create Restaurant Login Page** (AC: #1)
  - [ ] Create `/app/restaurant/login/page.tsx`
  - [ ] Build login form with username and password fields
  - [ ] Use Next.js App Router with client component for form state
  - [ ] Implement form validation (required fields)
  - [ ] Add loading state during authentication
  - [ ] Display error messages from Next-Auth
  - [ ] Style with Tailwind CSS (clean, professional look)
  - [ ] Add restaurant branding elements (logo, colors)
  - [ ] Make mobile-responsive

- [ ] **Task 3: Implement Auth Middleware for RBAC** (AC: #3)
  - [ ] Create or update `middleware.ts` in project root
  - [ ] Protect `/restaurant/*` routes with auth check
  - [ ] Verify user has role "restaurant" before allowing access
  - [ ] Redirect unauthenticated users to `/restaurant/login`
  - [ ] Redirect admin users to `/admin/dashboard` if they access restaurant portal
  - [ ] Allow public access to `/restaurant/login` page
  - [ ] Test middleware with different user roles

- [ ] **Task 4: Build Restaurant Dashboard UI** (AC: #4)
  - [ ] Create `/app/restaurant/dashboard/page.tsx`
  - [ ] Fetch authenticated user session (getServerSession)
  - [ ] Fetch restaurant name using restaurant_id from session
  - [ ] Display restaurant name in header
  - [ ] Create empty state component with message
  - [ ] Add logout button in header
  - [ ] Design single-screen layout for order viewing
  - [ ] Style with Tailwind CSS (optimized for quick scanning)
  - [ ] Make responsive for mobile, tablet, desktop

- [ ] **Task 5: Create Restaurant Data Scoping Helper** (AC: #5)
  - [ ] Create `/lib/restaurant-auth.ts` utility file
  - [ ] Export `requireRestaurantAuth()` function
  - [ ] Function fetches session and validates restaurant role
  - [ ] Returns session with restaurant_id for data scoping
  - [ ] Throws error or redirects if not authenticated
  - [ ] Export `getRestaurantData(restaurantId)` helper for queries
  - [ ] Ensure all restaurant queries filter by restaurant_id

- [ ] **Task 6: Implement Logout Functionality** (AC: #6)
  - [ ] Add logout button to dashboard header
  - [ ] Use `signOut()` from next-auth/react
  - [ ] Configure redirect to `/restaurant/login` after logout
  - [ ] Clear session from client
  - [ ] Add confirmation message (optional)
  - [ ] Test logout clears session completely

- [ ] **Task 7: Test Authentication Flow End-to-End** (AC: #7)
  - [ ] Test login with valid restaurant credentials (created in Story 4)
  - [ ] Test login with invalid credentials (error handling)
  - [ ] Test login with admin credentials (should redirect to admin portal)
  - [ ] Test accessing dashboard without login (should redirect to login)
  - [ ] Test logout and re-login
  - [ ] Test session persistence across page refreshes
  - [ ] Test mobile responsiveness
  - [ ] Test multiple restaurants can login simultaneously

## Dev Notes

### Technical Requirements

**Tech Stack:**
- **Framework:** Next.js 15 with App Router
- **Language:** TypeScript
- **Authentication:** Next-Auth (Auth.js) v5 (Auth.js is the evolution of NextAuth)
- **Password Verification:** bcrypt (from Story 4)
- **Database:** Same as previous stories (PostgreSQL/SQLite via Prisma)
- **Styling:** Tailwind CSS
- **Session Management:** JWT sessions (Next-Auth default)

**Environment Variables (No new additions needed):**
```bash
# Existing from Stories 1-2
DATABASE_URL="[connection string]"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="[secret key]"
```

### Next-Auth Configuration for Restaurant Role

**Update Next-Auth Route Handler:**

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcrypt';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: 'restaurant-credentials',
      name: 'Restaurant Credentials',
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        // Find user with matching username and restaurant role
        const user = await prisma.user.findFirst({
          where: {
            username: credentials.username,
            role: 'restaurant'
          },
          include: {
            restaurant: true // Include restaurant data
          }
        });

        if (!user) {
          return null; // User not found or not a restaurant user
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password_hash
        );

        if (!isPasswordValid) {
          return null; // Invalid password
        }

        // Return user object (will be stored in JWT)
        return {
          id: user.id.toString(),
          name: user.username,
          role: user.role,
          restaurantId: user.restaurant_id,
          restaurantName: user.restaurant?.name
        };
      }
    }),
    // Keep existing admin credentials provider if separate
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Persist custom fields in JWT token
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.restaurantId = user.restaurantId;
        token.restaurantName = user.restaurantName;
      }
      return token;
    },
    async session({ session, token }) {
      // Expose custom fields in session object
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.restaurantId = token.restaurantId as number;
        session.user.restaurantName = token.restaurantName as string;
      }
      return session;
    }
  },
  pages: {
    signIn: '/restaurant/login', // Custom login page
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  }
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

**TypeScript Type Extensions:**

```typescript
// types/next-auth.d.ts
import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    role?: string;
    restaurantId?: number;
    restaurantName?: string;
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      role: string;
      restaurantId: number;
      restaurantName: string;
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string;
    restaurantId?: number;
    restaurantName?: string;
  }
}
```

### Restaurant Login Page Implementation

**Login Page Component:**

```typescript
// app/restaurant/login/page.tsx
'use client';

import { useState, FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function RestaurantLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('restaurant-credentials', {
        username,
        password,
        redirect: false
      });

      if (result?.error) {
        setError('Invalid username or password');
        setLoading(false);
        return;
      }

      // Successful login - redirect to dashboard
      router.push('/restaurant/dashboard');
      router.refresh();
    } catch (err) {
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        {/* Header */}
        <div>
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Restaurant Portal
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to view your orders
          </p>
        </div>

        {/* Login Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your username"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="text-center text-sm text-gray-600">
            Forgot password?{' '}
            <a href="mailto:admin@yourapp.com" className="text-blue-600 hover:text-blue-500">
              Contact admin
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
```

### Restaurant Dashboard Implementation

**Dashboard Page Component:**

```typescript
// app/restaurant/dashboard/page.tsx
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { requireRestaurantAuth } from '@/lib/restaurant-auth';
import LogoutButton from '@/components/restaurant/LogoutButton';

export default async function RestaurantDashboard() {
  // Require authentication and get session
  const session = await requireRestaurantAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {session.user.restaurantName}
            </h1>
            <p className="text-sm text-gray-600">Order Dashboard</p>
          </div>
          <LogoutButton />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Empty State - Will be replaced with order list in Story 6 */}
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="text-gray-400 mb-4">
            <svg
              className="mx-auto h-24 w-24"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No orders yet
          </h3>
          <p className="text-gray-500">
            Waiting for customers to place orders...
          </p>
          <p className="text-sm text-gray-400 mt-4">
            New orders will appear here in real-time
          </p>
        </div>
      </main>
    </div>
  );
}
```

**Logout Button Component:**

```typescript
// components/restaurant/LogoutButton.tsx
'use client';

import { signOut } from 'next-auth/react';

export default function LogoutButton() {
  const handleLogout = async () => {
    await signOut({ callbackUrl: '/restaurant/login' });
  };

  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
    >
      Logout
    </button>
  );
}
```

### Auth Middleware for RBAC

**Middleware Configuration:**

```typescript
// middleware.ts (in project root)
import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Restaurant routes - require restaurant role
    if (path.startsWith('/restaurant') && path !== '/restaurant/login') {
      if (!token || token.role !== 'restaurant') {
        return NextResponse.redirect(new URL('/restaurant/login', req.url));
      }
    }

    // Admin routes - require admin role
    if (path.startsWith('/admin') && path !== '/admin/login') {
      if (!token || token.role !== 'admin') {
        return NextResponse.redirect(new URL('/admin/login', req.url));
      }
    }

    // Redirect admins away from restaurant login
    if (path === '/restaurant/login' && token?.role === 'admin') {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    }

    // Redirect restaurants away from admin login
    if (path === '/admin/login' && token?.role === 'restaurant') {
      return NextResponse.redirect(new URL('/restaurant/dashboard', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow access to login pages without token
        const path = req.nextUrl.pathname;
        if (path === '/restaurant/login' || path === '/admin/login') {
          return true;
        }
        // Require token for protected routes
        return !!token;
      }
    }
  }
);

export const config = {
  matcher: ['/restaurant/:path*', '/admin/:path*']
};
```

### Restaurant-Scoped Data Access Helper

**Auth Helper Utilities:**

```typescript
// lib/restaurant-auth.ts
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';

export async function requireRestaurantAuth() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/restaurant/login');
  }

  if (session.user.role !== 'restaurant') {
    throw new Error('Unauthorized: Restaurant access only');
  }

  return session;
}

export async function getRestaurantId() {
  const session = await requireRestaurantAuth();
  return session.user.restaurantId;
}

// Helper to ensure queries are scoped to restaurant
export function scopeToRestaurant<T extends { restaurant_id: number }>(
  restaurantId: number,
  query: any
): any {
  return {
    ...query,
    where: {
      ...query.where,
      restaurant_id: restaurantId
    }
  };
}
```

**Example Usage in API Routes:**

```typescript
// Example: API route to fetch restaurant orders
// app/api/restaurant/orders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireRestaurantAuth } from '@/lib/restaurant-auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await requireRestaurantAuth();
    const restaurantId = session.user.restaurantId;

    // Fetch orders scoped to this restaurant only
    const orders = await prisma.order.findMany({
      where: {
        restaurant_id: restaurantId
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    return NextResponse.json({ orders });
  } catch (error) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
}
```

### Security Considerations

**1. Session Security:**
- JWT tokens are signed with NEXTAUTH_SECRET
- HTTPOnly cookies prevent XSS attacks
- Secure cookies in production (HTTPS only)
- SameSite cookie policy prevents CSRF

**2. Role-Based Access:**
- Middleware checks role before allowing access
- Server components verify role in getServerSession
- API routes validate role in every request
- No client-side role checking (easily bypassed)

**3. Password Security:**
- Passwords never stored in plaintext
- bcrypt comparison in authorize function
- Rate limiting on login attempts (optional)
- No password hints or recovery without admin

**4. Data Scoping:**
- All queries filter by restaurant_id from session
- Restaurant cannot modify other restaurants' data
- Session restaurant_id is server-verified
- No client-provided restaurant_id accepted

**5. Session Management:**
- Sessions expire after 7 days (configurable)
- Logout clears both client and server sessions
- Session includes only necessary data
- No sensitive data in JWT (passwords, etc.)

**Critical Security Update (2026):**
According to [Next.js security advisory](https://nextjs.org/docs/pages/guides/authentication), ensure Next.js version is updated to 15.2.3+ or 14.2.25+ to address authentication vulnerabilities.

### Common Pitfalls to Avoid

1. **Checking Role Client-Side Only** - Always verify on server
2. **Trusting Client-Provided Data** - Use session.user.restaurantId, not request params
3. **Missing Middleware Protection** - Protect all restaurant routes
4. **Weak Session Secrets** - Use strong NEXTAUTH_SECRET (32+ chars)
5. **No HTTPS in Production** - Secure cookies require HTTPS
6. **Exposing Sensitive Session Data** - Keep JWT minimal
7. **Not Handling Auth Errors** - Show user-friendly messages
8. **Hardcoding Restaurant IDs** - Always use session data
9. **Mixing Admin and Restaurant Auth** - Keep separate providers/logic
10. **No Logout Functionality** - Users must be able to sign out

### Testing Requirements

**Manual Testing Checklist:**
- [ ] Navigate to `/restaurant/login` - page displays
- [ ] Login with valid restaurant credentials from Story 4
- [ ] Redirected to `/restaurant/dashboard` after successful login
- [ ] Dashboard shows correct restaurant name
- [ ] Empty state message displays (no orders yet)
- [ ] Logout button visible in header
- [ ] Click logout - redirected to login page
- [ ] Session cleared after logout
- [ ] Try accessing `/restaurant/dashboard` without login - redirected to login
- [ ] Login with invalid credentials - error message shows
- [ ] Login with admin credentials - redirected to admin dashboard (not restaurant)
- [ ] Restaurant user cannot access `/admin/*` routes
- [ ] Session persists across page refreshes
- [ ] Session persists across browser tabs
- [ ] Mobile responsive - works on phone screen
- [ ] Tablet responsive - works on tablet screen
- [ ] Desktop responsive - works on laptop/desktop

**Edge Cases to Test:**
- Empty username or password (validation)
- Very long username/password (field limits)
- Special characters in credentials
- Rapid repeated login attempts
- Logging in from multiple tabs
- Session expiration after 7 days
- Browser back button after logout
- Direct URL access to dashboard without auth
- Manipulating session data client-side (should fail)
- Accessing other restaurant's data via API (should fail)

**Security Tests:**
- [ ] Password not visible in network requests
- [ ] Session token is HTTPOnly cookie
- [ ] Cannot access restaurant dashboard without valid session
- [ ] Restaurant user scoped to their restaurant_id only
- [ ] Admin cannot access restaurant portal (role check)
- [ ] Restaurant cannot access admin portal (role check)
- [ ] Logout clears session completely
- [ ] Session includes correct custom fields (role, restaurantId)

### Architecture Compliance

**Next.js 15 App Router Patterns:**
- **Server Components:** Dashboard page fetches session server-side
- **Client Components:** Login form and logout button use 'use client'
- **API Routes:** Auth handler at `/app/api/auth/[...nextauth]/route.ts`
- **Middleware:** Root-level `middleware.ts` for route protection
- **Type Safety:** TypeScript interfaces for session and user types
- **Error Handling:** Try-catch blocks with user-friendly messages

**Auth.js Best Practices (2026):**
- CredentialsProvider for username/password auth
- JWT strategy for stateless sessions
- Custom callbacks for session/JWT customization
- Secure cookie configuration
- Role-based access control at middleware level
- Sources: [Auth.js Documentation](https://medium.com/@vetriselvan_11/auth-js-nextauth-v5-credentials-authentication-in-next-js-app-router-complete-guide-ef77aaae7fdf), [Next.js Auth Guide](https://clerk.com/articles/complete-authentication-guide-for-nextjs-app-router)

### File Structure for This Story

```
app/
├── api/
│   └── auth/
│       └── [...nextauth]/
│           └── route.ts (updated: add restaurant CredentialsProvider)
├── restaurant/
│   ├── login/
│   │   └── page.tsx (new: restaurant login page)
│   └── dashboard/
│       └── page.tsx (new: restaurant dashboard with empty state)
middleware.ts (updated: add restaurant RBAC)
lib/
├── restaurant-auth.ts (new: auth helper utilities)
└── prisma.ts (existing: database client)
components/
└── restaurant/
    └── LogoutButton.tsx (new: logout button component)
types/
└── next-auth.d.ts (new: Next-Auth type extensions)
```

### TypeScript Interfaces

```typescript
// types/index.ts (additions)
export interface RestaurantSession {
  user: {
    id: string;
    name: string;
    role: 'restaurant';
    restaurantId: number;
    restaurantName: string;
  };
  expires: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthError {
  message: string;
  code?: string;
}
```

### Integration Points

**Depends on Story 4:**
- Restaurant user accounts created in Users table
- Username and password_hash stored with bcrypt
- Role set to "restaurant"
- restaurant_id foreign key linked to Restaurants table

**Enables Story 6:**
- Authentication established for restaurant portal
- Session includes restaurant_id for data scoping
- Dashboard UI ready for real-time order display
- Protected routes prevent unauthorized access

**Database Queries:**

```typescript
// Find restaurant user by username
const user = await prisma.user.findFirst({
  where: {
    username: credentials.username,
    role: 'restaurant'
  },
  include: {
    restaurant: true
  }
});

// Fetch restaurant data by ID from session
const restaurant = await prisma.restaurant.findUnique({
  where: { id: session.user.restaurantId }
});

// Fetch orders scoped to restaurant (prepared for Story 6)
const orders = await prisma.order.findMany({
  where: { restaurant_id: session.user.restaurantId },
  orderBy: { created_at: 'desc' }
});
```

### Project Context Reference

**Dependency Chain:**
- **Depends on:** Stories 1-4 (database, admin auth, restaurant creation, user credentials)
- **Enables:** Story 6 (real-time order display - needs auth context)
- **Blocks:** Cannot display restaurant orders without authentication system

**Three-User System (from brainstorming):**
- **Admin:** Separate auth system (already implemented in Story 2) ✅
- **Restaurant:** This story implements restaurant authentication ✅
- **Customer:** No authentication needed (guest checkout) ✅

**Restaurant Workflow After This Story:**
1. Admin creates restaurant account (Story 4) ✅
2. Restaurant receives username/password from admin ✅
3. Restaurant logs in at `/restaurant/login` ✅ (This story)
4. Restaurant sees dashboard with empty state ✅ (This story)
5. Restaurant receives orders in real-time ❌ (Story 6)
6. Customer places orders ❌ (Stories 7-8)

**Data Flow:**
- Login credentials → Next-Auth authorize → bcrypt verify → Session created
- Session includes: user ID, role "restaurant", restaurant_id
- Dashboard fetches session server-side → Displays restaurant name
- All future queries filter by session.user.restaurantId

### References

**Authentication Research Sources:**
- [Next.js Authentication Guide](https://nextjs.org/learn/dashboard-app/adding-authentication) - Official Next.js auth patterns
- [Auth.js Credentials Guide (2026)](https://medium.com/@vetriselvan_11/auth-js-nextauth-v5-credentials-authentication-in-next-js-app-router-complete-guide-ef77aaae7fdf) - Complete Auth.js v5 implementation
- [Next.js 15 Authentication Best Practices](https://javascript.plainenglish.io/stop-crying-over-auth-a-senior-devs-guide-to-next-js-15-auth-js-v5-42a57bc5b4ce) - Senior dev guide
- [WorkOS Auth Solutions 2026](https://workos.com/blog/top-authentication-solutions-nextjs-2026) - Top auth solutions comparison

**Technical Documentation:**
- [Next-Auth Callbacks](https://next-auth.js.org/configuration/callbacks) - Session and JWT customization
- [bcrypt npm package](https://www.npmjs.com/package/bcrypt) - Password hashing
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware) - Route protection

**Story Documentation:**
- [Source: Story Documentation/story-5-instructions.md] - Original requirements
- [Source: Story Implementation/story-4-generate-restaurant-credentials.md] - Credential generation context
- [Source: _bmad-output/analysis/brainstorming-session-2026-01-23.md] - Three-user system architecture

### Success Criteria Summary

**This story is complete when:**
1. Restaurant login page accessible at `/restaurant/login`
2. Login form validates username and password
3. Next-Auth authenticates restaurant users with bcrypt
4. Sessions include custom fields (role, restaurant_id, restaurant_name)
5. Middleware protects `/restaurant/*` routes
6. Only restaurant role can access restaurant portal
7. Restaurant dashboard accessible at `/restaurant/dashboard`
8. Dashboard displays correct restaurant name from session
9. Empty state message shows "No orders yet"
10. Logout button works and clears session
11. All RBAC rules enforced (admin/restaurant separation)
12. Restaurant data queries scoped by restaurant_id
13. Mobile-responsive UI works on all devices
14. All manual and security tests pass
15. Authentication flow works end-to-end
16. Session persists across page refreshes
17. Error handling works for invalid credentials

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

- [ ] Next-Auth route handler updated with CredentialsProvider
- [ ] Restaurant credentials provider configured
- [ ] Session callbacks include custom fields (role, restaurantId)
- [ ] JWT callbacks persist custom fields
- [ ] TypeScript type extensions created (next-auth.d.ts)
- [ ] Restaurant login page created at `/restaurant/login`
- [ ] Login form with validation implemented
- [ ] Error handling for invalid credentials
- [ ] Loading states during authentication
- [ ] Restaurant dashboard page created at `/restaurant/dashboard`
- [ ] Dashboard displays restaurant name from session
- [ ] Empty state UI implemented
- [ ] Logout button component created
- [ ] Logout functionality working (clears session)
- [ ] Middleware configured for RBAC
- [ ] Restaurant routes protected with role check
- [ ] Admin/restaurant role separation enforced
- [ ] Restaurant auth helper utilities created (`lib/restaurant-auth.ts`)
- [ ] `requireRestaurantAuth()` function working
- [ ] Data scoping helper functions created
- [ ] Mobile-responsive design implemented
- [ ] All auth flows tested end-to-end
- [ ] Security tests passed
- [ ] Session persistence verified
- [ ] Documentation updated with Story 5

### File List

_To be filled by dev agent with actual files created_

**Expected files:**
- `app/api/auth/[...nextauth]/route.ts` - Updated with restaurant CredentialsProvider
- `app/restaurant/login/page.tsx` - Restaurant login page
- `app/restaurant/dashboard/page.tsx` - Restaurant dashboard with empty state
- `components/restaurant/LogoutButton.tsx` - Logout button component
- `lib/restaurant-auth.ts` - Restaurant auth helper utilities
- `types/next-auth.d.ts` - Next-Auth type extensions
- `middleware.ts` - Updated with restaurant RBAC
- `README.md` - Updated with Story 5 instructions
