# Building Profile Manager - Energy Savings Documentation System

## Overview

Building Profile Manager is a comprehensive web application designed to help facility managers document building systems, HVAC equipment, and energy usage patterns. The application enables users to create detailed building profiles, track equipment specifications, and generate reports for energy savings analysis. Built as a full-stack TypeScript application, it combines a React frontend with an Express.js backend and PostgreSQL database.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Database Provider**: Neon serverless PostgreSQL
- **Session Management**: Express sessions with PostgreSQL store
- **Development**: Hot reload with tsx

### Database Design
- **Primary Database**: PostgreSQL via Neon serverless
- **Schema Management**: Drizzle Kit for migrations
- **Connection Pooling**: Neon serverless connection pooling
- **Tables**: Buildings, Air Handling Units, Pumps, Cooling Systems, Heating Systems, Zone Controls, Energy Usage, Maintenance, Users, BMS Analysis

## Key Components

### Data Models
The application manages several interconnected entities:

1. **Buildings**: Core entity containing basic building information (name, code, type, square footage, etc.)
2. **Equipment Systems**: HVAC components including:
   - Air Handling Units (AHUs) with detailed specifications
   - Pumps and circulation systems
   - Cooling and heating systems
   - Zone control systems
3. **Operational Data**: Energy usage tracking and maintenance records
4. **User Management**: User accounts and permissions
5. **BMS Analysis System**: AI-powered analysis of building management system screenshots with equipment linking and operational intelligence

### API Structure
RESTful API endpoints organized by resource:
- `/api/buildings` - Building CRUD operations
- `/api/buildings/:id/ahus` - Equipment-specific endpoints
- `/api/buildings/:id/export` - Report generation
- `/api/bms-analyses` - BMS analysis CRUD operations
- `/api/equipment/:type/:id/bms-analyses` - Equipment-linked BMS analyses

### Form System
Multi-step form wizard for building creation:
- **Step-by-step data collection** for complex building profiles
- **Real-time validation** using Zod schemas
- **Progress tracking** through form completion
- **Draft saving** capabilities for incomplete forms

### Report Generation
Excel export functionality for comprehensive building reports:
- **Multi-sheet workbooks** with organized data
- **Equipment specifications** and operational parameters
- **Energy usage analysis** and maintenance schedules
- **Professional formatting** for stakeholder presentations

## Data Flow

1. **User Input**: Forms collect building and equipment data through validated inputs
2. **API Processing**: Express.js endpoints handle CRUD operations with proper validation
3. **Database Storage**: Drizzle ORM manages data persistence with PostgreSQL
4. **State Management**: TanStack Query handles caching and synchronization
5. **Report Generation**: Excel files are generated server-side with comprehensive data

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, React Hook Form, TanStack Query
- **UI Components**: Radix UI primitives, Shadcn/ui components, Lucide icons
- **Backend**: Express.js, Drizzle ORM, Neon serverless client
- **Development Tools**: Vite, TypeScript, Tailwind CSS, ESBuild

### Database and Infrastructure
- **Neon PostgreSQL**: Serverless PostgreSQL database hosting
- **WebSocket Support**: Real-time connection capabilities
- **Session Storage**: PostgreSQL-backed session management

### Build and Development
- **Vite Configuration**: Optimized for both development and production
- **Path Aliases**: Simplified imports with @ and @shared prefixes
- **Hot Module Replacement**: Development-time code updates
- **TypeScript Compilation**: Strict type checking across the codebase

## Deployment Strategy

### Development Environment
- **Replit Integration**: Configured for Replit development environment
- **Hot Reload**: Automatic server and client reloading during development
- **Port Configuration**: Development server on port 5000
- **Environment Variables**: DATABASE_URL and other configuration via environment

### Production Build
- **Client Build**: Vite builds React application to static assets
- **Server Build**: ESBuild bundles Express.js server for Node.js execution
- **Asset Serving**: Express.js serves built client assets in production
- **Database Migrations**: Drizzle Kit manages schema updates

### Replit Deployment
- **Autoscale Deployment**: Configured for Replit's autoscale infrastructure
- **Build Process**: npm run build creates production-ready application
- **Start Command**: npm run start launches production server
- **Module Dependencies**: Node.js 20, PostgreSQL 16, web modules

## Changelog

Changelog:
- October 9, 2025: Enhanced Equipment Schedule Import - Upgraded AI-powered import to extract comprehensive schedule data from equipment drawings including operating schedules, maintenance schedules, equipment schedules, and all technical specifications (supply/return fan HP, CFM, coil types, filter specs, control sequences, setpoints, areas served). Fixed critical data loss bug where only 4 basic fields were being saved - now all 20+ AI-extracted fields flow through to database. Redesigned import UI to clearly communicate schedule extraction capabilities with visual indicators for extracted data.
- October 9, 2025: Restructured Floor Plans feature - Moved floor plan management from nested AHU detail dialog to dedicated building-level tab for centralized access, implemented default floor handling for buildings without specified floor counts, maintained full upload/display/delete functionality with all AHUs accessible for each floor to support multi-floor HVAC systems
- September 18, 2025: Major UI and functionality enhancements - Restructured building detail tabs to two-row layout for better accessibility, implemented BMS analysis linking to equipment pages with related analysis display, added comprehensive schedule management functionality for AHU equipment with operating/maintenance/equipment schedules, enhanced BMS analysis dashboard with filtering, search, timeline view, equipment cross-references, and deep-linking support with URL-based navigation
- August 21, 2025: Enhanced document upload system with multiple file support, improved UI with individual file management, and fixed building detail display issues
- August 20, 2025: Enhanced Excel import functionality with ExcelJS library, automatic equipment classification, and improved error handling  
- June 24, 2025: Initial setup

## Brand & Design System

The application uses **Firefli Company** branding throughout:
- **Primary navy**: `#1D2F53` — used for headings, nav background, primary buttons
- **Accent lime**: `#C5E64D` — used for highlights, icon backgrounds, header accent stripe
- **Typography**: Inter (Google Fonts), clean and wide-spaced
- **Design pattern**: Clean white cards with subtle gray borders, rounded-xl corners, minimal shadows
- **CSS variables**: Updated in `client/src/index.css` to map shadcn tokens to Firefli palette
- **Logo**: `@assets/Firefli_Logo_1773326116884.png` — used in Header and Footer
- **Favicon**: Custom SVG — dark navy circle with lime-green core
- **Page title**: "Building Profile Manager — Firefli Company"
- **Footer tagline**: "Independent · Vendor-Neutral · Outcome-Focused"

## User Preferences

Preferred communication style: Simple, everyday language.