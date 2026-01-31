# Story 4: Generate Restaurant Login Credentials

Status: ready-for-dev

## Story

As an **admin user (software owner)**,
I want **to generate login credentials for restaurant users and link them to their restaurant**,
so that **restaurant owners can access their dashboard to view incoming orders**.

## Acceptance Criteria

1. **Credentials Generation Page Implemented**
   - Page accessible at `/admin/restaurants/[id]/credentials`
   - Displays restaurant name at top for context
   - Shows auto-generated username suggestion based on restaurant slug
   - Option to customize username or accept suggestion
   - Auto-generates secure temporary password (visible to admin)
   - "Generate Credentials" button creates user account
   - Success message displays username and password clearly
   - Copy-to-clipboard functionality for credentials
   - Breadcrumb or back link to return to menu builder or dashboard

2. **Restaurant User Account Creation Working**
   - Creates user in Users table with role "restaurant"
   - Links user to restaurant via restaurant_id foreign key
   - Username must be unique (validate before creation)
   - Password is hashed before storing (bcrypt or similar)
   - Prevents duplicate accounts for same restaurant (one user per restaurant for MVP)
   - Sets created_at timestamp automatically
   - Returns success/error status

3. **Credential Display and Copy Features**
   - After generation, display credentials in prominent box/card
   - Format: "Username: [username]" and "Password: [password]"
   - Copy button next to each credential field
   - Visual confirmation when copied ("Copied!")
   - Warning message: "Save these credentials - password won't be shown again"
   - Link to restaurant dashboard login page for testing

4. **Credential Regeneration Functionality**
   - If credentials already exist for restaurant, show "Credentials Already Created"
   - Display existing username (password hidden for security)
   - "Regenerate Password" button to create new password
   - Confirmation dialog before regenerating ("This will invalidate old password")
   - New password displayed after regeneration
   - Option to delete and recreate user account if needed

5. **Integration with Admin Workflow**
   - Menu builder page shows "Generate Login" or "Credentials" button
   - Button links to `/admin/restaurants/[id]/credentials`
   - If credentials exist, button text changes to "View Credentials"
   - Admin dashboard shows credential status for each restaurant
   - Visual indicator: "✅ Credentials Created" or "⚠️ Credentials Needed"

6. **Security and Validation**
   - Username validation: alphanumeric, hyphens, underscores only
   - Username length: 3-50 characters
   - Password generation: minimum 12 characters, mix of letters/numbers/symbols
   - Hash passwords before database storage (never store plaintext)
   - Check for existing username conflicts across all users
   - Admin authentication required for all credential operations
   - HTTPS enforcement for credential display (production consideration)

7. **Restaurant Login Verification**
   - Generated credentials must work with existing auth system (from Story 2)
   - Restaurant user can log in at `/restaurant/login` (to be built in Story 5)
   - Role-based access control: restaurant users cannot access admin routes
   - Session correctly identifies user as "restaurant" role
   - Restaurant user sees only their restaurant's data (scoped by restaurant_id)

## Tasks / Subtasks

- [ ] **Task 1: Create Credentials Generation Page** (AC: #1)
  - [ ] Create `/app/admin/restaurants/[id]/credentials/page.tsx`
  - [ ] Fetch restaurant by ID to display name
  - [ ] Generate default username from restaurant slug
  - [ ] Add username input field with auto-populated suggestion
  - [ ] Display auto-generated secure password
  - [ ] Add "Generate Credentials" button
  - [ ] Style page with Tailwind (consistent with admin portal)
  - [ ] Add back/breadcrumb navigation

- [ ] **Task 2: Implement Password Generation Logic** (AC: #6)
  - [ ] Create utility function `generateSecurePassword()`
  - [ ] Generate 12+ character password with mixed character types
  - [ ] Include uppercase, lowercase, numbers, special characters
  - [ ] Make password cryptographically random (crypto.randomBytes)
  - [ ] Test password strength meets security requirements
  - [ ] Make password readable (avoid ambiguous characters like 0/O, 1/l)

- [ ] **Task 3: Build Username Generation Logic** (AC: #1, #6)
  - [ ] Create utility function `generateUsername(slug: string)`
  - [ ] Base username on restaurant slug
  - [ ] Ensure alphanumeric + hyphens/underscores only
  - [ ] Validate username length (3-50 chars)
  - [ ] Add uniqueness check against existing usernames
  - [ ] If conflict, append number (e.g., "pizza-palace-2")

- [ ] **Task 4: Create Restaurant User API Route** (AC: #2)
  - [ ] Create `/app/api/admin/restaurant-users/route.ts` (POST)
  - [ ] Accept restaurant_id, username, password in request body
  - [ ] Validate all inputs on server side
  - [ ] Check username uniqueness across Users table
  - [ ] Check if restaurant already has user (one user per restaurant for MVP)
  - [ ] Hash password using bcrypt (salt rounds: 10)
  - [ ] Create user with role "restaurant" and restaurant_id FK
  - [ ] Return success with username (do not return password hash)
  - [ ] Handle errors: duplicate username, restaurant not found, DB failure

- [ ] **Task 5: Implement Credential Display UI** (AC: #3)
  - [ ] Create success state component with credential display box
  - [ ] Show username and password in large, readable format
  - [ ] Add copy-to-clipboard button for username
  - [ ] Add copy-to-clipboard button for password
  - [ ] Show "Copied!" confirmation on click
  - [ ] Add warning message about saving credentials
  - [ ] Include link to restaurant login page for testing
  - [ ] Style with attention-grabbing colors (success green)

- [ ] **Task 6: Build Credential Regeneration Feature** (AC: #4)
  - [ ] Check if restaurant user already exists when page loads
  - [ ] If exists, fetch and display username (hide password)
  - [ ] Show "Regenerate Password" button instead of "Generate"
  - [ ] Create confirmation dialog for regeneration
  - [ ] Create PUT endpoint `/app/api/admin/restaurant-users/[id]` for password update
  - [ ] Generate new password and hash it
  - [ ] Update user record with new password hash
  - [ ] Display new password after regeneration
  - [ ] Add optional "Delete User" button for complete recreation

- [ ] **Task 7: Integrate with Menu Builder and Dashboard** (AC: #5)
  - [ ] Update `/app/admin/restaurants/[id]/menu/page.tsx`
  - [ ] Add "Generate Login" button in menu builder header
  - [ ] Check credential status for button text ("Generate" vs "View")
  - [ ] Link button to `/admin/restaurants/[id]/credentials`
  - [ ] Update `/app/admin/dashboard/page.tsx`
  - [ ] Add credential status column to restaurant list
  - [ ] Show ✅ "Credentials Created" or ⚠️ "Credentials Needed"
  - [ ] Make status clickable to go to credentials page

- [ ] **Task 8: Security Implementation** (AC: #6, #7)
  - [ ] Implement bcrypt password hashing in API route
  - [ ] Add username validation (regex: /^[a-zA-Z0-9_-]{3,50}$/)
  - [ ] Verify admin authentication using requireAdmin middleware
  - [ ] Add CSRF protection if not already implemented
  - [ ] Test role-based access control (restaurant users can't access admin)
  - [ ] Ensure restaurant user scoping by restaurant_id
  - [ ] Add rate limiting to credential generation (optional for MVP)

## Dev Notes

### Technical Requirements

**Tech Stack:**
- **Framework:** Next.js 15 with App Router
- **Language:** TypeScript
- **Database:** Same as Stories 1-3 (PostgreSQL or SQLite)
- **Password Hashing:** bcrypt
- **Authentication:** Next-Auth (Auth.js) from Story 2
- **Styling:** Tailwind CSS

**Environment Variables (No new additions needed):**
```
# Existing from Stories 1-2
DATABASE_URL="[connection string]"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="[secret]"
```

### Password Generation Logic

**Secure Password Generator:**
```typescript
// lib/password.ts
import crypto from 'crypto';

export function generateSecurePassword(length: number = 12): string {
  const lowercase = 'abcdefghjkmnpqrstuvwxyz'; // Removed i, l, o
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Removed I, O
  const numbers = '23456789'; // Removed 0, 1
  const symbols = '!@#$%^&*-_+=';

  const allChars = lowercase + uppercase + numbers + symbols;

  // Ensure at least one of each type
  let password = '';
  password += lowercase[crypto.randomInt(lowercase.length)];
  password += uppercase[crypto.randomInt(uppercase.length)];
  password += numbers[crypto.randomInt(numbers.length)];
  password += symbols[crypto.randomInt(symbols.length)];

  // Fill remaining length with random characters
  for (let i = password.length; i < length; i++) {
    password += allChars[crypto.randomInt(allChars.length)];
  }

  // Shuffle the password
  return password.split('').sort(() => crypto.randomInt(3) - 1).join('');
}

// Example output: "mK7$pQz3@nRx"
```

**Username Generator:**
```typescript
// lib/username.ts
export function generateUsername(restaurantSlug: string): string {
  // Use restaurant slug as base
  let username = restaurantSlug.toLowerCase();

  // Ensure valid characters only
  username = username.replace(/[^a-z0-9-_]/g, '');

  // Ensure length constraints
  if (username.length < 3) {
    username = `restaurant-${username}`;
  }
  if (username.length > 50) {
    username = username.substring(0, 50);
  }

  return username;
}

// Example: "pizza-palace" → "pizza-palace"
```

**Username Uniqueness Check:**
```typescript
// Check if username exists
const existingUser = await prisma.user.findUnique({
  where: { username }
});

if (existingUser) {
  // Append incrementing number
  let counter = 2;
  let newUsername = `${username}-${counter}`;

  while (await prisma.user.findUnique({ where: { username: newUsername } })) {
    counter++;
    newUsername = `${username}-${counter}`;
  }

  username = newUsername;
}
```

### Password Hashing Implementation

**Install bcrypt:**
```bash
npm install bcrypt
npm install --save-dev @types/bcrypt
```

**Hash Password in API Route:**
```typescript
// app/api/admin/restaurant-users/route.ts
import bcrypt from 'bcrypt';

export async function POST(req: NextRequest) {
  const { restaurant_id, username, password } = await req.json();

  // Validate inputs
  if (!username || !password) {
    return NextResponse.json(
      { error: 'Username and password required' },
      { status: 400 }
    );
  }

  // Validate username format
  if (!/^[a-zA-Z0-9_-]{3,50}$/.test(username)) {
    return NextResponse.json(
      { error: 'Invalid username format' },
      { status: 400 }
    );
  }

  // Check username uniqueness
  const existingUser = await prisma.user.findUnique({
    where: { username }
  });

  if (existingUser) {
    return NextResponse.json(
      { error: 'Username already exists' },
      { status: 409 }
    );
  }

  // Check if restaurant already has user
  const existingRestaurantUser = await prisma.user.findFirst({
    where: {
      restaurant_id,
      role: 'restaurant'
    }
  });

  if (existingRestaurantUser) {
    return NextResponse.json(
      { error: 'Restaurant already has user account' },
      { status: 409 }
    );
  }

  // Hash password
  const saltRounds = 10;
  const password_hash = await bcrypt.hash(password, saltRounds);

  // Create user
  const user = await prisma.user.create({
    data: {
      username,
      password_hash,
      role: 'restaurant',
      restaurant_id,
      created_at: new Date()
    }
  });

  return NextResponse.json({
    success: true,
    username: user.username,
    user_id: user.id
  });
}
```

### Database Queries

**Create Restaurant User:**
```typescript
const user = await prisma.user.create({
  data: {
    username: 'pizza-palace',
    password_hash: '$2b$10$...', // bcrypt hash
    role: 'restaurant',
    restaurant_id: 1,
    created_at: new Date()
  }
});
```

**Check Existing Restaurant User:**
```typescript
const existingUser = await prisma.user.findFirst({
  where: {
    restaurant_id: restaurantId,
    role: 'restaurant'
  },
  select: {
    id: true,
    username: true,
    created_at: true
  }
});
```

**Update Password (Regeneration):**
```typescript
const newPasswordHash = await bcrypt.hash(newPassword, 10);

await prisma.user.update({
  where: { id: userId },
  data: { password_hash: newPasswordHash }
});
```

**Delete Restaurant User:**
```typescript
await prisma.user.delete({
  where: { id: userId }
});
```

### UI Component Requirements

**Credentials Generation Page (`/admin/restaurants/[id]/credentials`):**

**Before Generation:**
- Page header: "[Restaurant Name] - Login Credentials"
- Back link to menu builder
- Username field with suggestion pre-filled
- Edit button to customize username
- Generated password displayed (read-only, can regenerate)
- "Generate Credentials" button (primary, prominent)
- Info box: "These credentials will allow the restaurant to log in and view orders."

**After Generation (Success State):**
- Large success card with green border/background
- Heading: "✅ Credentials Created Successfully"
- Credential display:
  ```
  Username: pizza-palace          [Copy]
  Password: mK7$pQz3@nRx          [Copy]
  ```
- Warning banner: "⚠️ IMPORTANT: Save these credentials now. The password will not be shown again."
- "Test Login" button (opens restaurant login in new tab)
- "Done" button to return to dashboard
- Optional "Regenerate Password" button below

**Existing Credentials View:**
- Show username (plain text)
- Password shown as "••••••••" (hidden)
- "Regenerate Password" button
- Confirmation dialog on click: "This will invalidate the current password. Continue?"
- After regeneration, display new password in success card
- "Delete User Account" button (with strong confirmation)

**Copy-to-Clipboard Functionality:**
```typescript
'use client';

import { useState } from 'react';

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
    >
      {copied ? '✓ Copied!' : `Copy ${label}`}
    </button>
  );
}
```

### Form Validation

**Username Validation:**
- Required: "Username is required"
- Format: "Username must contain only letters, numbers, hyphens, and underscores"
- Length: "Username must be 3-50 characters"
- Uniqueness: "This username is already taken"

**Restaurant Validation:**
- Restaurant must exist: "Restaurant not found"
- No existing user: "This restaurant already has a user account"

**Password Requirements:**
- Minimum 12 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character
- Display requirements on page for transparency

### Security Considerations

1. **Password Security:**
   - Use bcrypt with salt rounds >= 10
   - Generate cryptographically secure random passwords (crypto.randomBytes)
   - Never log or store plaintext passwords
   - Display password only once at creation/regeneration
   - Force HTTPS in production (environment check)

2. **Access Control:**
   - All routes require admin authentication (requireAdmin middleware)
   - Restaurant users cannot access `/admin/*` routes
   - Restaurant users can only see data for their restaurant_id
   - Validate restaurant_id matches authenticated user

3. **Input Validation:**
   - Validate username format with regex
   - Sanitize all inputs to prevent XSS
   - Check for SQL injection (Prisma handles this)
   - Rate limit credential generation (optional)

4. **Session Management:**
   - Ensure restaurant user sessions are properly scoped
   - Invalidate old sessions on password regeneration (optional)
   - Set appropriate session expiration times

5. **Audit Trail:**
   - Log credential generation events
   - Log password regeneration events
   - Include admin user who performed action (optional for MVP)

### Common Pitfalls to Avoid

1. **Storing Plaintext Passwords** - Always hash with bcrypt
2. **Weak Password Generation** - Use crypto.randomBytes, not Math.random()
3. **Username Collisions** - Always check uniqueness before creation
4. **Missing Copy Buttons** - Users need easy way to copy credentials
5. **No Warning About Password** - Users must know to save it immediately
6. **Showing Password Later** - Once page closes, password should never be shown again
7. **No Regeneration Option** - Restaurants may lose password, need way to reset
8. **Missing Role-Based Access** - Restaurant users must not access admin routes
9. **No Confirmation on Regeneration** - Regeneration invalidates old password, warn user
10. **Not Testing Login Flow** - Generated credentials must actually work for login

### Architecture Compliance

- **Server Components:** Use for data fetching (restaurant info, existing user check)
- **Client Components:** Credential form needs 'use client' for state and copy functionality
- **API Routes:** All mutations (create user, update password) via API routes
- **Type Safety:** Define RestaurantUser interface, credentials types
- **Error Handling:** Comprehensive error messages for all failure scenarios
- **Auth Middleware:** Reuse requireAdmin from Story 2

### File Structure for This Story

```
app/
├── admin/
│   ├── dashboard/
│   │   └── page.tsx (updated: add credential status indicator)
│   └── restaurants/
│       └── [id]/
│           ├── menu/
│           │   └── page.tsx (updated: add "Generate Login" button)
│           └── credentials/
│               └── page.tsx (new: credential generation page)
├── api/
│   └── admin/
│       └── restaurant-users/
│           ├── route.ts (new: POST create restaurant user)
│           └── [id]/
│               └── route.ts (new: PUT update password, DELETE user)
lib/
├── password.ts (new: password generation utilities)
├── username.ts (new: username generation utilities)
└── auth.ts (existing: may need updates for restaurant role)
components/
└── admin/
    ├── CredentialDisplay.tsx (new: credential display component)
    ├── CopyButton.tsx (new: copy-to-clipboard button)
    └── ConfirmDialog.tsx (optional: confirmation dialog component)
```

### TypeScript Interfaces

```typescript
// types/index.ts
export interface User {
  id: number;
  username: string;
  password_hash: string;
  role: 'admin' | 'restaurant' | 'customer';
  restaurant_id: number | null;
  created_at: Date;
}

export interface RestaurantUser {
  id: number;
  username: string;
  restaurant_id: number;
  created_at: Date;
}

export interface GeneratedCredentials {
  username: string;
  password: string; // Only available at creation time
  user_id: number;
}

export interface CredentialFormData {
  restaurant_id: number;
  username: string;
  password: string;
}
```

### Helper Functions

**Check Password Strength:**
```typescript
export function isPasswordStrong(password: string): boolean {
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*\-_+=]/.test(password);
  const isLongEnough = password.length >= 12;

  return hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar && isLongEnough;
}
```

**Format Credential Display:**
```typescript
export function formatCredentialDisplay(username: string, password: string) {
  return {
    username: {
      label: 'Username',
      value: username,
      copyText: username
    },
    password: {
      label: 'Password',
      value: password,
      copyText: password
    }
  };
}
```

### Testing Requirements

**Manual Testing Checklist:**
- [ ] Navigate to menu builder - "Generate Login" button visible
- [ ] Click "Generate Login" - redirects to `/admin/restaurants/[id]/credentials`
- [ ] Restaurant name displays at top of credentials page
- [ ] Username suggestion auto-populated from restaurant slug
- [ ] Password auto-generated and displayed
- [ ] Click "Generate Credentials" - user created in database
- [ ] Success card displays with username and password
- [ ] Copy username button works - "Copied!" confirmation shows
- [ ] Copy password button works - "Copied!" confirmation shows
- [ ] Warning message displays about saving password
- [ ] "Test Login" link opens restaurant login page
- [ ] Verify user exists in database with role "restaurant"
- [ ] Verify password is hashed in database (not plaintext)
- [ ] Return to credentials page - shows existing user
- [ ] Click "Regenerate Password" - confirmation dialog appears
- [ ] Confirm regeneration - new password displayed
- [ ] Old password no longer works for login
- [ ] New password works for login
- [ ] Admin dashboard shows "✅ Credentials Created" for restaurant
- [ ] Try to create duplicate username - error message shows
- [ ] Try to create second user for same restaurant - error shows
- [ ] Generated credentials work with restaurant login (Story 5)

**Edge Cases to Test:**
- Restaurant name with special characters (generates valid username)
- Very short restaurant name (username still valid length)
- Conflicting username (auto-appends number)
- Regenerate password multiple times in succession
- Navigate away and return - password hidden
- Delete user and recreate - works correctly
- Test username with exactly 3 characters (minimum)
- Test username with exactly 50 characters (maximum)
- Invalid restaurant ID - shows 404 or error
- Non-admin user tries to access page - denied

**Security Tests:**
- [ ] Password stored as hash in database (not plaintext)
- [ ] Generated password meets strength requirements
- [ ] Username validation prevents invalid characters
- [ ] Restaurant user cannot access `/admin/*` routes
- [ ] Restaurant user can only access their own restaurant data
- [ ] Password not logged in server logs
- [ ] Regeneration invalidates old password

### Project Context Reference

**Dependency Chain:**
- **Depends on:** Stories 1-3 (database, auth, admin dashboard, restaurants)
- **Enables:** Story 5 (restaurant dashboard login - uses these credentials)
- **Blocks:** Cannot build restaurant portal without user accounts

**Three-User System (from brainstorming):**
- **Admin (You):** This story completes admin's ability to grant access ✅
- **Restaurant:** This story creates restaurant user accounts ✅
- **Customer:** No impact (customers don't need accounts)

**Admin Workflow After This Story:**
1. Login to admin portal ✅ (Story 2)
2. Add new restaurant ✅ (Story 3)
3. Build restaurant menu ✅ (Story 3)
4. Create restaurant account ✅ (This story)
5. Share credentials with restaurant ✅ (This story)
6. Restaurant logs in to view orders ❌ (Story 5)

**Data Flow:**
- Admin creates Restaurant (Story 3) → Admin generates credentials (This story)
- Restaurant user created with restaurant_id FK
- Restaurant logs in with username/password → Next-Auth validates
- Session includes role: "restaurant" and restaurant_id
- Restaurant dashboard shows orders filtered by restaurant_id

### Integration Points

**Next-Auth Configuration:**
Ensure Next-Auth (from Story 2) supports restaurant role:

```typescript
// app/api/auth/[...nextauth]/route.ts
export const authOptions = {
  callbacks: {
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role; // "admin" or "restaurant"
        session.user.restaurant_id = token.restaurant_id; // null for admin
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.restaurant_id = user.restaurant_id;
      }
      return token;
    }
  }
};
```

**Auth Middleware for Restaurant Routes:**
```typescript
// lib/auth.ts
export async function requireRestaurantAuth(restaurantId?: number) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/restaurant/login');
  }

  if (session.user.role !== 'restaurant') {
    throw new Error('Unauthorized: Restaurant access only');
  }

  // If restaurantId provided, verify it matches user's restaurant
  if (restaurantId && session.user.restaurant_id !== restaurantId) {
    throw new Error('Unauthorized: Cannot access other restaurant data');
  }

  return session;
}
```

### References

- [bcrypt npm package](https://www.npmjs.com/package/bcrypt) - Password hashing library
- [Node.js crypto](https://nodejs.org/api/crypto.html) - Secure random generation
- [Next-Auth Callbacks](https://next-auth.js.org/configuration/callbacks) - Session customization
- [OWASP Password Guidelines](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) - Security best practices
- [Source: Story Documentation/story-4-instructions.md] - Original requirements

### Success Criteria Summary

**This story is complete when:**
1. Credentials generation page accessible at `/admin/restaurants/[id]/credentials`
2. Username auto-generated from restaurant slug
3. Secure password auto-generated (12+ chars, mixed types)
4. "Generate Credentials" button creates restaurant user in database
5. Password hashed with bcrypt before storage
6. Success card displays username and password clearly
7. Copy-to-clipboard buttons work for both fields
8. Warning message reminds admin to save credentials
9. Regenerate password functionality works
10. Old password invalidated after regeneration
11. Duplicate username prevention works
12. One user per restaurant enforcement works
13. Menu builder shows "Generate Login" button
14. Admin dashboard shows credential status
15. All validations work correctly
16. Generated credentials work with restaurant login
17. All manual and security tests pass

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

- [ ] Credentials generation page implemented
- [ ] Password generation utility created and tested
- [ ] Username generation utility created
- [ ] bcrypt installed and configured
- [ ] Restaurant user creation API route implemented
- [ ] Password hashing working correctly
- [ ] Username uniqueness validation working
- [ ] One user per restaurant enforcement working
- [ ] Credential display UI created with copy buttons
- [ ] Copy-to-clipboard functionality working
- [ ] Warning message displayed
- [ ] Password regeneration feature implemented
- [ ] Regeneration confirmation dialog working
- [ ] Update password API route created
- [ ] Menu builder updated with "Generate Login" button
- [ ] Admin dashboard updated with credential status
- [ ] Role-based access control tested
- [ ] Restaurant user session scoping verified
- [ ] All form validations working
- [ ] All manual tests passed
- [ ] All security tests passed
- [ ] README updated with Story 4 instructions

### File List

_To be filled by dev agent with actual files created_

**Expected files:**
- `app/admin/dashboard/page.tsx` - Updated with credential status
- `app/admin/restaurants/[id]/menu/page.tsx` - Updated with "Generate Login" button
- `app/admin/restaurants/[id]/credentials/page.tsx` - Credential generation page
- `app/api/admin/restaurant-users/route.ts` - Create restaurant user API
- `app/api/admin/restaurant-users/[id]/route.ts` - Update/delete user API
- `lib/password.ts` - Password generation utilities
- `lib/username.ts` - Username generation utilities
- `lib/auth.ts` - Updated with restaurant auth middleware
- `components/admin/CredentialDisplay.tsx` - Credential display component
- `components/admin/CopyButton.tsx` - Copy button component
- `components/admin/ConfirmDialog.tsx` - Confirmation dialog (optional)
- `types/index.ts` - Updated with User and RestaurantUser interfaces
- `README.md` - Updated with Story 4 instructions
- `package.json` - Updated with bcrypt dependency
