# Wickenby Aerodrome Operations

## Overview

A flight management system for Wickenby Aerodrome that enables pilots to file flight plans and provides an operations dashboard for tracking active flights. The application features real-time flight status monitoring, overdue flight alerts, and a clean aviation-themed interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state with 30-second auto-refresh for the ops dashboard
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for smooth transitions
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with hot module replacement

### Backend Architecture
- **Framework**: Express 5 (ESM modules)
- **Runtime**: Node.js with tsx for TypeScript execution
- **API Pattern**: REST endpoints defined in shared/routes.ts with Zod schemas for type-safe request/response validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect

### Project Structure
```
client/           # React frontend application
  src/
    components/   # Reusable UI components
    pages/        # Route components (Home, OpsDashboard)
    hooks/        # Custom hooks (useFlights, useToast)
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API endpoint definitions
  storage.ts      # Database access layer
  db.ts           # Database connection
shared/           # Shared code between client/server
  schema.ts       # Drizzle database schema
  routes.ts       # API route definitions with Zod validation
```

### Data Flow
1. Frontend uses React Query hooks to fetch/mutate flight data
2. API routes validate requests using shared Zod schemas
3. Storage layer uses Drizzle ORM for database operations
4. Responses are validated against shared schemas for type safety

### Key Features
- **Flight Filing**: Pilots submit flight plans with departure/arrival times, aircraft registration, and passenger count
- **Ops Dashboard**: Real-time view of all flights sorted by departure time with status management
- **Overdue Detection**: Automatic flagging of flights past their ETA that haven't arrived
- **Local Storage**: Pilot details saved locally for convenience on repeat filings

## External Dependencies

### Database
- **PostgreSQL**: Primary data store via DATABASE_URL environment variable
- **Drizzle ORM**: Schema management and migrations (run `npm run db:push` to sync schema)
- **connect-pg-simple**: PostgreSQL session store (available but not currently used)

### UI Component Library
- **shadcn/ui**: Pre-built accessible components using Radix UI primitives
- **Radix UI**: Low-level UI primitives for dialogs, dropdowns, forms, etc.
- **Lucide React**: Icon library

### Date/Time
- **date-fns**: Date formatting and time calculations for flight scheduling

### Build & Development
- **Vite**: Frontend bundler with React plugin
- **esbuild**: Server bundling for production
- **Replit plugins**: Development banner and error overlay for Replit environment