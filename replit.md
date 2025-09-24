# Overview

This is an Arabic screenplay editor web application built to facilitate writing and formatting Arabic film scripts. The application provides a rich text editor with automatic formatting capabilities that recognizes and styles various screenplay elements like scene headers, character names, dialogue, and transitions according to Arabic screenplay conventions. The editor supports file import from multiple formats (TXT, DOCX, PDF) and provides real-time formatting as users type or paste content.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built using **React 18** with **TypeScript** in a single-page application (SPA) architecture. The project uses **Vite** as the build tool and development server, providing fast hot module replacement and optimized builds. The application follows a component-based architecture with clear separation of concerns:

- **UI Components**: Built using **shadcn/ui** components library with **Radix UI** primitives for accessibility
- **Styling**: **TailwindCSS** with custom CSS variables for theming, specifically configured for RTL (right-to-left) Arabic text
- **State Management**: **TanStack Query (React Query)** for server state management and caching
- **Routing**: **Wouter** for lightweight client-side routing
- **Form Handling**: **React Hook Form** with **Zod** validation schemas

## Backend Architecture
The backend uses **Express.js** with **TypeScript** in an ESM module configuration. The server architecture is designed to be simple and extensible:

- **API Routes**: RESTful API structure with `/api` prefix
- **Middleware**: Custom logging middleware for request/response tracking
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Development Tools**: Integrated with Vite for seamless development experience

## Data Storage Solutions
The application is configured to use **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations:

- **Database**: PostgreSQL with connection via **Neon Database** serverless driver
- **ORM**: Drizzle ORM with schema definitions in TypeScript
- **Migrations**: Automated migration system using Drizzle Kit
- **Sessions**: PostgreSQL session storage using `connect-pg-simple`

The current implementation includes a user schema with basic authentication fields, and a fallback in-memory storage implementation for development purposes.

## Core Features Architecture

### Screenplay Parser Engine
The application includes a sophisticated text parsing system (`screenplay-parser.ts`) that analyzes Arabic text and applies appropriate formatting:

- **Pattern Recognition**: Regex-based detection of screenplay elements (scene headers, character names, dialogue)
- **Real-time Processing**: Formats text as users type, paste, or upload files
- **CSS Class Application**: Applies semantic CSS classes for consistent styling

### File Processing System
Multi-format file import system (`file-handlers.ts`) supports:

- **Text Files**: Direct UTF-8 text reading
- **DOCX Files**: Document parsing with fallback text extraction
- **PDF Files**: Text extraction from PDF documents
- **Error Handling**: Comprehensive error handling with user-friendly Arabic messages

### Editor Features
- **Contenteditable Interface**: Rich text editing with real-time formatting
- **Undo/Redo System**: Complete history management for user actions
- **Drag & Drop**: File upload via drag and drop interface
- **Export Functionality**: Text file export capabilities

## External Dependencies

### UI and Styling
- **@radix-ui**: Comprehensive set of unstyled, accessible UI primitives
- **shadcn/ui**: Pre-built component library built on Radix UI
- **TailwindCSS**: Utility-first CSS framework with RTL support
- **Lucide React**: Icon library for consistent iconography

### Database and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon Database
- **drizzle-orm**: Type-safe ORM with excellent TypeScript integration
- **drizzle-kit**: Migration and schema management tools

### Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

### File Processing
- **docx**: Microsoft Word document parsing library
- **pdf.js**: PDF text extraction capabilities

### State Management and HTTP
- **@tanstack/react-query**: Server state management and caching
- **React Hook Form**: Performant forms with easy validation
- **Zod**: Runtime type validation and schema definition

### Fonts and Internationalization
- **Amiri Font**: Specialized Arabic font family for proper Arabic text rendering
- **Google Fonts**: Web font loading for consistent typography

The architecture prioritizes Arabic language support, accessibility, and a smooth user experience for screenplay writing, with particular attention to RTL text handling and Arabic typography.