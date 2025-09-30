# Connectly - Social Network Platform

## Overview

Connectly is a professional social networking platform built with a modern full-stack architecture. It enables users to create posts with privacy controls, engage through comments and likes, and build professional networks through a follow system. The application features a LinkedIn-style interface for professional networking and content sharing.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Technology Stack

**Frontend Architecture**
- **React 18+ with TypeScript**: Component-based UI built with functional components and hooks
- **Vite**: Build tool and development server for fast HMR and optimized production builds
- **Wouter**: Lightweight client-side routing solution
- **TailwindCSS**: Utility-first CSS framework with custom design tokens
- **shadcn/ui**: Reusable component library built on Radix UI primitives
- **React Query (@tanstack/react-query)**: Server state management and data fetching with automatic caching

**Backend Architecture**
- **Express.js**: RESTful API server with TypeScript
- **Node.js**: Runtime environment with ESM module support
- **DatabaseStorage**: PostgreSQL-backed storage using Drizzle ORM implementing IStorage interface
- **Session Management**: Express sessions with Passport.js authentication

**Database Layer**
- **Drizzle ORM**: Type-safe database toolkit with schema definitions
- **PostgreSQL**: Relational database (Neon serverless) with persistent storage
- **Schema Location**: `shared/schema.ts` for database models shared between client and server
- **Data Integrity**: Unique indexes on likes and follows to prevent duplicates

### Data Models

The application uses the following core entities defined in the Drizzle schema:

1. **Users**: Authentication and profile information including username, password, profile details, and role-based access
2. **Posts**: User-generated content with privacy levels (public, followers, private), media support, and soft deletion
3. **Comments**: Threaded discussions on posts with author references
4. **Likes**: User engagement tracking with unique constraints
5. **Follows**: Social graph relationships between users

### API Architecture

**RESTful Endpoints** (defined in `server/routes.ts` and `server/auth.ts`):
- `/api/register` - User registration with Zod validation and password hashing (min 6 chars)
- `/api/login` - User login with Passport.js local strategy and input validation
- `/api/logout` - User logout with session destruction and cookie clearing
- `/api/user` - Get current authenticated user
- `/api/users` - Get all users with optional search, limit, offset; returns isConnected status (optimized with single follow query)
- `/api/users/:id/followers` - Get user's followers with enriched user data
- `/api/users/:id/following` - Get user's following list with enriched user data
- `/api/users/:id/follow` - Follow/unfollow operations (requires auth)
- `/api/users/:id/stats` - User statistics aggregation
- `/api/posts` - Post CRUD operations with filtering by user (requires auth for POST)
- `/api/posts/:id/comments` - Comment management (requires auth for POST)
- `/api/posts/:id/like` - Like/unlike functionality (requires auth)

**Request/Response Pattern**:
- JSON payloads for all API communication
- Zod schema validation using `drizzle-zod` for type-safe input validation
- Sanitized responses that remove sensitive data (passwords) before sending to client
- Error handling with appropriate HTTP status codes

### State Management

**Client-Side State**:
- React Query for server state with query key patterns like `["/api/posts"]`
- Custom hooks for common patterns (`useAuth`, `useToast`, `useIsMobile`)
- Optimistic updates and automatic cache invalidation on mutations

**Data Fetching Strategy**:
- Query functions centralized in `client/src/lib/api.ts`
- Infinite stale time configuration to prevent unnecessary refetches
- Manual invalidation after mutations for precise cache updates

### Authentication & Authorization

**Implementation** (Passport.js Local Strategy):
- Password hashing using scrypt with salt
- Session-based authentication with express-session
- Protected routes using requireAuth middleware
- User sanitization removing passwords before client exposure

**Security Enhancements** (September 2025):
- Strict input validation with Zod schemas (registerSchema, loginSchema)
- Whitelisted fields in registration to prevent privilege escalation
- Password requirements enforced (minimum 6 characters)
- SESSION_SECRET validation at startup (minimum 32 characters)
- Complete logout with session destruction and cookie clearing
- Timing-safe password comparison to prevent timing attacks

**Authentication Flow**:
- Registration: `/api/register` - Validates input, checks username availability, hashes password with scrypt, creates user, auto-login
- Login: `/api/login` - Validates credentials, authenticates via Passport.js local strategy with timing-safe comparison
- Logout: `/api/logout` - Destroys session and clears connect.sid cookie
- Session check: `/api/user` - Returns sanitized authenticated user or 401

**Client-Side Auth**:
- AuthProvider context wrapping the app
- useAuth hook providing user, login/register/logout mutations
- ProtectedRoute component redirecting to `/auth` if not authenticated
- Auth page with login and registration forms

**Role-Based Access**:
- User roles defined in schema: 'user', 'moderator', 'admin'
- Privacy levels on posts: public, followers-only, private
- Post visibility filtering based on user relationships

### UI Component Architecture

**Design System**:
- Radix UI primitives for accessible components (Dialog, Dropdown, Popover, etc.)
- Custom theming via CSS variables in `index.css`
- Responsive design with Tailwind breakpoints
- Glass morphism effects and gradient styling

**Key Component Patterns**:
- Composition: PostCard includes nested CommentWithAuthor components
- Modal dialogs for post creation (PostCompositionModal)
- Reusable cards for sidebar content (TrendingTopics, SuggestedConnections)
- Form handling with react-hook-form and Zod validation

**Network Page** (`client/src/pages/network.tsx`):
- Real-time user search with debounced API calls
- Three-tab filtering: All, Connections (following), Suggestions (not following)
- Follow/unfollow functionality with optimistic updates
- Loading skeletons for better UX during data fetching
- Integrated with `/api/users` endpoint for live data
- Automatic cache invalidation after follow/unfollow actions

### Build & Deployment

**Development**:
- `npm run dev`: Starts Vite dev server with Express backend
- Hot module replacement for frontend
- TypeScript compilation checking via `npm run check`

**Production**:
- `npm run build`: Bundles React app with Vite + bundles Express server with esbuild
- Output: `dist/public` (frontend), `dist/index.js` (backend)
- `npm start`: Runs production build

**Database Migrations**:
- `npm run db:push`: Pushes Drizzle schema changes to PostgreSQL
- Migration files stored in `./migrations` directory

## External Dependencies

### Third-Party Services

**Neon Database** (@neondatabase/serverless):
- Serverless PostgreSQL provider
- Connection via DATABASE_URL environment variable
- Configured in `drizzle.config.ts`

**Replit-Specific Integrations**:
- `@replit/vite-plugin-runtime-error-modal`: Development error overlay
- `@replit/vite-plugin-cartographer`: Code navigation enhancement
- `@replit/vite-plugin-dev-banner`: Development mode indicator
- Conditional loading based on REPL_ID environment variable

### UI Component Libraries

- **Radix UI**: Comprehensive suite of unstyled, accessible component primitives (~25 packages)
- **cmdk**: Command palette component
- **embla-carousel-react**: Carousel/slider functionality
- **lucide-react**: Icon library
- **vaul**: Drawer component for mobile interfaces
- **react-day-picker**: Date picker with calendar UI

### Utility Libraries

- **date-fns**: Date formatting and manipulation
- **zod**: Schema validation and type inference
- **class-variance-authority (cva)**: Component variant styling
- **tailwind-merge**: Intelligent Tailwind class merging
- **nanoid**: Unique ID generation

### Development Tools

- **TypeScript**: Strict type checking with ESNext modules
- **ESBuild**: Fast JavaScript/TypeScript bundler for server code
- **PostCSS + Autoprefixer**: CSS processing pipeline
- **tsx**: TypeScript execution for development server
