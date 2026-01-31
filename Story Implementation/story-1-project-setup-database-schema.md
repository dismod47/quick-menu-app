# Story 1.1: Project Setup & Database Schema

Status: ready-for-dev

## Story

As a **developer**,
I want **a fully configured Next.js 15 project with App Router, local development environment, and complete database schema**,
so that **I have a solid foundation to build the restaurant online ordering application with proper authentication and data persistence**.

## Acceptance Criteria

1. **Next.js 15 Project Initialized**
   - Project created with TypeScript enabled
   - App Router configured (not Pages Router)
   - Development server runs successfully on localhost:3000
   - Basic project structure follows Next.js 15 conventions

2. **Database Configuration Complete**
   - Local database configured (SQLite for development OR PostgreSQL local instance)
   - Connection strings configured via environment variables
   - Database client/ORM installed and configured
   - Connection successfully tested

3. **Complete Database Schema Implemented**
   - Users table created with fields: id, username, password_hash, role (admin/restaurant), restaurant_id (nullable, FK)
   - Restaurants table created with fields: id, name, slug (unique), created_at
   - Menu_Items table created with fields: id, restaurant_id (FK), name, price, image_url, created_at
   - Orders table created with fields: id, restaurant_id (FK), customer_name, customer_phone, delivery_address, items (JSON), total_price, payment_intent_id, created_at
   - All foreign key relationships properly established
   - Database migrations/schema creation scripts ready

4. **Next-Auth Configured**
   - Next-Auth installed with credential provider
   - Authentication configuration supports both admin and restaurant roles
   - Session management configured
   - Role-based access control foundation in place

5. **Environment Setup Documented**
   - `.env.local` template created with all required variables
   - `.env.example` provided for reference
   - README includes setup instructions for local development
   - Database seeding instructions documented

6. **Database Seed Script Created**
   - Script to populate database with test data
   - At least one admin user seeded
   - Sample restaurant data (optional for initial setup)
   - Script is idempotent (can run multiple times safely)

## Tasks / Subtasks

- [ ] **Task 1: Initialize Next.js Project** (AC: #1)
  - [ ] Run `npx create-next-app@latest` with TypeScript and App Router options
  - [ ] Configure `tsconfig.json` for strict type checking
  - [ ] Verify project structure matches Next.js 15 conventions
  - [ ] Test development server starts on localhost:3000

- [ ] **Task 2: Install and Configure Database** (AC: #2)
  - [ ] Choose between SQLite (simpler for local dev) or PostgreSQL
  - [ ] Install database client/ORM (e.g., Prisma, Drizzle, or native pg client)
  - [ ] Create database configuration file
  - [ ] Set up connection strings in `.env.local`
  - [ ] Test database connection

- [ ] **Task 3: Create Database Schema** (AC: #3)
  - [ ] Define Users table schema with role-based fields
  - [ ] Define Restaurants table schema with unique slug
  - [ ] Define Menu_Items table schema with restaurant relationship
  - [ ] Define Orders table schema with JSON items field
  - [ ] Establish all foreign key relationships
  - [ ] Create migration/schema initialization script
  - [ ] Run migration to create all tables

- [ ] **Task 4: Configure Next-Auth** (AC: #4)
  - [ ] Install `next-auth` package
  - [ ] Create `[...nextauth]/route.ts` in app/api/auth
  - [ ] Configure credential provider for username/password auth
  - [ ] Set up session strategy and callbacks for role management
  - [ ] Configure NEXTAUTH_SECRET in environment variables
  - [ ] Test authentication flow (basic setup)

- [ ] **Task 5: Document Environment Setup** (AC: #5)
  - [ ] Create `.env.local` with all required variables
  - [ ] Create `.env.example` as template
  - [ ] Document setup steps in README.md
  - [ ] Include database initialization instructions
  - [ ] Document how to run the dev server

- [ ] **Task 6: Create Database Seed Script** (AC: #6)
  - [ ] Create seed script in `/scripts` folder
  - [ ] Add admin user creation (hashed password)
  - [ ] Make script idempotent (check before insert)
  - [ ] Add instructions to run seed script
  - [ ] Test seed script execution

## Dev Notes

### Technical Requirements

**Tech Stack:**
- **Framework:** Next.js 15 with App Router (not Pages Router)
- **Language:** TypeScript (strict mode recommended)
- **Database:** SQLite (simple for MVP) OR PostgreSQL (production-ready)
- **ORM/Client:** Prisma (recommended for type safety) or Drizzle ORM
- **Authentication:** Next-Auth v5 (or latest stable)

**Environment Variables Required:**
```
DATABASE_URL="[connection string]"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="[generate random secret]"
```

### Database Schema Details

**Users Table:**
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, -- or SERIAL for PostgreSQL
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin', 'restaurant')),
  restaurant_id INTEGER, -- nullable, FK to restaurants.id
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
);
```

**Restaurants Table:**
```sql
CREATE TABLE restaurants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL, -- URL-friendly identifier
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Menu_Items Table:**
```sql
CREATE TABLE menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  restaurant_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  price REAL NOT NULL, -- or DECIMAL for PostgreSQL
  image_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);
```

**Orders Table:**
```sql
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  restaurant_id INTEGER NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  items TEXT NOT NULL, -- JSON string of ordered items
  total_price REAL NOT NULL,
  payment_intent_id TEXT, -- Stripe payment reference
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
);
```

### Project Structure Requirements

**Recommended folder structure:**
```
project-root/
├── app/
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── db.ts (database client)
│   └── auth.ts (auth utilities)
├── prisma/ (if using Prisma)
│   └── schema.prisma
├── scripts/
│   └── seed.ts (database seed script)
├── public/
│   └── uploads/ (for menu item images)
├── .env.local
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

### Architecture Compliance

- **App Router Only:** Do NOT use Pages Router (`/pages` directory)
- **Server Components by Default:** Use React Server Components unless client interactivity is needed
- **API Routes in App Router:** Place API routes in `app/api/[route]/route.ts`
- **Database Connection Singleton:** Create a single database connection instance to prevent connection pool exhaustion

### Library/Framework Requirements

**Core Dependencies:**
```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "next-auth": "^5.0.0-beta",
    "prisma": "^6.0.0",
    "@prisma/client": "^6.0.0",
    "bcrypt": "^5.1.1",
    "typescript": "^5.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^19.0.0",
    "@types/bcrypt": "^5.0.0"
  }
}
```

**Why These Choices:**
- **Prisma:** Type-safe ORM with excellent TypeScript support and migrations
- **Next-Auth v5:** Latest version with improved App Router support
- **bcrypt:** Industry-standard password hashing (alternative: argon2)

### Testing Requirements

**For This Story:**
- Manual testing of development server startup
- Manual verification of database connection
- Manual test of database queries (CRUD operations)
- Verify all tables created with correct schema
- Test admin user seed script creates user successfully

**No automated tests required for initial setup story**, but ensure:
- Development server starts without errors
- Database migrations run successfully
- Seed script executes without errors
- Next-Auth configuration loads correctly

### Security Considerations

- **Password Hashing:** MUST use bcrypt or argon2 (NEVER store plain passwords)
- **Environment Variables:** NEVER commit `.env.local` to git (add to `.gitignore`)
- **NEXTAUTH_SECRET:** Generate a strong random secret (min 32 characters)
- **Database Access:** Limit database user permissions in production

### Common Pitfalls to Avoid

1. **Using Pages Router by mistake** - Ensure you select App Router during create-next-app
2. **Database connection leaks** - Use connection pooling or singleton pattern
3. **Forgetting to hash passwords** - ALWAYS hash before storing
4. **Hard-coding secrets** - Use environment variables for ALL sensitive data
5. **Skipping migrations** - Create proper migration scripts, don't manually create tables
6. **Not testing seed script** - Seed script should be idempotent and well-tested

### Project Context Reference

This is the foundational story for the entire Restaurant Online Ordering MVP. All subsequent stories depend on this setup:
- Story 2 builds admin authentication on top of this auth config
- Story 3 uses the restaurants and menu_items tables
- Story 6+ use the orders table for real-time functionality

### References

- [Next.js 15 Documentation](https://nextjs.org/docs) - App Router setup
- [Next-Auth Documentation](https://next-auth.js.org/) - Authentication configuration
- [Prisma Documentation](https://www.prisma.io/docs) - Database ORM and migrations
- [Source: Story Documentation/story-1-instructions.md] - Original requirements

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

- [ ] All tables created successfully
- [ ] Database migrations run without errors
- [ ] Admin user seeded successfully
- [ ] Development server starts on localhost:3000
- [ ] Next-Auth configuration tested
- [ ] README documentation complete

### File List

_To be filled by dev agent with actual files created_

**Expected files:**
- `app/api/auth/[...nextauth]/route.ts`
- `lib/db.ts`
- `lib/auth.ts`
- `prisma/schema.prisma` (if using Prisma)
- `scripts/seed.ts`
- `.env.example`
- `README.md` (updated)
