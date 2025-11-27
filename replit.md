# Interactive Language Learning Platform

## Overview

LinguaLearn is an interactive language learning platform designed to help users master new languages through engaging lessons, exercises, and gamified progress tracking. The application features distinct experiences for students (learners) and administrators, with students focusing on language acquisition through structured lessons and exercises, while administrators manage content, users, and system configuration.

The platform supports multiple languages (English, Spanish, French, German, Japanese, Arabic) and implements a comprehensive CEFR-based progression system (A1-C2 levels) with points, achievements, and streak tracking to maintain learner engagement.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized production builds
- Wouter for lightweight client-side routing (separate routes for students and admins)

**UI Component Strategy**
- shadcn/ui component library (New York style variant) built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Design system based on Material Design principles with Duolingo/Memrise-inspired engagement patterns
- Typography: Inter for UI/body text, Poppins for headings and emphasis
- Responsive layouts with distinct container widths: student interface (max-w-4xl), admin dashboard (max-w-7xl)

**State Management**
- TanStack Query (React Query) for server state management and caching
- Query client configured with infinite stale time and disabled refetching for performance
- Local component state using React hooks for UI interactions

**Key Design Patterns**
- Theme support (light/dark mode) via Context API with localStorage persistence
- Sidebar navigation pattern with mobile/desktop responsive behavior
- Separate sidebar components for student and admin experiences
- Progress visualization components (ProgressRing, Progress bars) for gamification
- Loading states handled through dedicated spinner components (PageLoader, CardLoader, LoadingSpinner)

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Node.js HTTP server for WebSocket upgrade capability
- Custom middleware for request logging with timestamps and duration tracking

**Authentication & Sessions**
- Replit Auth (OpenID Connect) integration via passport.js strategy
- PostgreSQL-backed session storage using connect-pg-simple
- Session middleware with 7-day cookie expiration and HttpOnly/Secure flags
- Role-based access control: `student` (default) and `admin` roles
- Authentication middleware: `isAuthenticated` and `isAdmin` guards

**API Architecture**
- RESTful API design with `/api` prefix for all endpoints
- Public routes: language listings, lesson content
- Protected routes: user progress, achievements, exercises
- Admin routes: user management, lesson editing, language configuration
- Request/response logging for debugging and monitoring

**Data Access Layer**
- Storage interface pattern (`IStorage`) for database abstraction
- Drizzle ORM for type-safe database queries with PostgreSQL dialect
- Neon serverless PostgreSQL with WebSocket support for connection pooling
- Transaction support for complex operations (e.g., lesson completion with achievement checks)

### Database Schema Design

**Core Tables**
- `users`: User profiles with Replit Auth integration (UUID primary key), role assignment, progress metrics (points, streak, level)
- `languages`: Language catalog with native names, ISO codes, flag emojis, and active status
- `userLanguages`: Many-to-many relationship for user language selections
- `lessons`: Lesson metadata with language association, CEFR level, ordering, time estimates, and publication status
- `lessonContent`: Ordered content blocks within lessons (text, audio, explanations)
- `exercises`: Interactive exercises linked to lessons with type classification and answer validation
- `userProgress`: Lesson completion tracking with start/end times and completion percentage
- `exerciseAttempts`: Individual exercise attempt history for analytics
- `achievements`: Achievement definitions with icons, conditions, and point rewards
- `userAchievements`: User achievement unlocks with timestamps
- `notifications`: User notification queue with read/unread status
- `adminLogs`: Audit trail for administrative actions
- `sessions`: Session storage for Replit Auth (managed by connect-pg-simple)

**Indexing Strategy**
- Session expiration index for cleanup queries
- User email uniqueness for auth lookups
- Language code uniqueness for language selection

**Relationships**
- Drizzle relations defined for ORM convenience (languages→lessons, lessons→exercises, etc.)
- Cascade behavior handled in application logic rather than database constraints

### External Dependencies

**Database & Hosting**
- Neon serverless PostgreSQL (via `@neondatabase/serverless`) for database hosting
- WebSocket constructor override using `ws` package for Neon compatibility
- Drizzle Kit for schema migrations and database management

**Authentication Provider**
- Replit Auth as the identity provider (OpenID Connect)
- OAuth 2.0 flow with token refresh capability
- User claims extracted from JWT tokens

**UI Component Libraries**
- Radix UI primitives for accessible, unstyled components (accordion, dialog, dropdown, select, etc.)
- Lucide React for consistent iconography
- class-variance-authority for component variant management
- tailwind-merge for conditional class merging

**Form & Validation**
- React Hook Form for form state management
- Zod for schema validation
- @hookform/resolvers for RHF-Zod integration
- drizzle-zod for automatic schema generation from database models

**Development Tools**
- Vite plugins for development experience (runtime error overlay, cartographer, dev banner)
- TypeScript for type checking across client, server, and shared code
- esbuild for server bundling with selective dependency inclusion

**Data Handling**
- date-fns for date manipulation and formatting
- nanoid for unique ID generation

**Type Safety**
- Shared schema types between client and server via `@shared/schema` path alias
- Drizzle ORM inference for type-safe database operations
- Zod schemas for runtime validation matching database constraints