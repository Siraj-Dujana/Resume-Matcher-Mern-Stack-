# Frontend Application

<cite>
**Referenced Files in This Document**
- [main.tsx](file://client/src/main.tsx)
- [App.tsx](file://client/src/App.tsx)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [api.ts](file://client/src/lib/api.ts)
- [Navbar.tsx](file://client/src/components/layout/Navbar.tsx)
- [Dashboard.tsx](file://client/src/pages/Dashboard.tsx)
- [button.tsx](file://client/src/components/ui/button.tsx)
- [index.css](file://client/src/index.css)
- [tailwind.config.ts](file://client/tailwind.config.ts)
- [postcss.config.js](file://client/postcss.config.js)
- [vite.config.ts](file://client/vite.config.ts)
- [package.json](file://client/package.json)
- [tsconfig.json](file://client/tsconfig.json)
- [vite-env.d.ts](file://client/src/vite-env.d.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document describes the frontend application built with React, TypeScript, Vite, and Tailwind CSS. It explains the component hierarchy starting from the entry points, routing configuration, authentication system using a context provider and protected routes, styling architecture, and state management strategies. The goal is to help both technical and non-technical readers understand how the application is structured and how to extend or maintain it.

## Project Structure
The frontend is organized into feature-based directories under client/src:
- Entry points: main.tsx renders the root React element; App.tsx defines routing and layout.
- Pages: route-specific views such as Landing, Login, Register, Dashboard, SingleMatch, MultiCompare, and ATSSimulator.
- Components: reusable UI elements and layout pieces, including a shared Navbar and ProtectedRoute wrapper.
- Context: global authentication state via AuthContext.
- Lib: API client abstraction and utilities.
- Styles: Tailwind CSS configuration, PostCSS pipeline, and global CSS.

```mermaid
graph TB
subgraph "Entry"
M["main.tsx"]
A["App.tsx"]
end
subgraph "Routing"
R["React Router DOM"]
PR["ProtectedRoute.tsx"]
end
subgraph "Layout"
NB["Navbar.tsx"]
end
subgraph "Pages"
LD["Landing"]
LG["Login"]
RG["Register"]
DB["Dashboard"]
SM["SingleMatch"]
MC["MultiCompare"]
ATS["ATSSimulator"]
end
subgraph "State"
AC["AuthContext.tsx"]
end
subgraph "UI"
BTN["button.tsx"]
end
subgraph "Styling"
CSS["index.css"]
TW["tailwind.config.ts"]
PC["postcss.config.js"]
end
subgraph "HTTP"
API["api.ts"]
end
subgraph "Tooling"
VC["vite.config.ts"]
PKG["package.json"]
TS["tsconfig.json"]
VED["vite-env.d.ts"]
end
M --> A
A --> R
A --> AC
A --> NB
R --> LD
R --> LG
R --> RG
R --> DB
R --> SM
R --> MC
R --> ATS
DB --> API
NB --> AC
PR --> AC
BTN --> CSS
CSS --> TW
PC --> CSS
VC --> PKG
API --> VC
VED --> M
```

**Diagram sources**
- [main.tsx:1-11](file://client/src/main.tsx#L1-L11)
- [App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [Navbar.tsx:1-115](file://client/src/components/layout/Navbar.tsx#L1-L115)
- [Dashboard.tsx:1-164](file://client/src/pages/Dashboard.tsx#L1-L164)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [index.css:1-114](file://client/src/index.css#L1-L114)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)
- [vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [package.json:1-35](file://client/package.json#L1-L35)
- [tsconfig.json:1-7](file://client/tsconfig.json#L1-L7)
- [vite-env.d.ts:1-2](file://client/src/vite-env.d.ts#L1-L2)

**Section sources**
- [main.tsx:1-11](file://client/src/main.tsx#L1-L11)
- [App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [package.json:1-35](file://client/package.json#L1-L35)

## Core Components
- Entry points:
  - main.tsx mounts the React app and enables strict mode.
  - App.tsx sets up routing, wraps the app in AuthProvider, and renders the shared Navbar and Routes.
- Routing:
  - React Router DOM manages navigation and nested routes.
  - ProtectedRoute enforces authentication for dashboard, match, compare, and ATS routes.
- Authentication:
  - AuthContext stores user, token, and loading state; persists tokens in localStorage; exposes login, register, and logout.
  - ProtectedRoute checks user presence and loading state, redirecting unauthenticated users to login.
- Styling:
  - Tailwind CSS with a custom configuration extending spacing, colors, typography, animations, and container sizes.
  - Global CSS defines CSS variables for design tokens and layered utilities for gradients and shadows.
- State management:
  - Context provider pattern centralizes authentication state and lifecycle verification.
  - Page components fetch data via the API client and manage local UI state.

**Section sources**
- [main.tsx:1-11](file://client/src/main.tsx#L1-L11)
- [App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [index.css:1-114](file://client/src/index.css#L1-L114)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)

## Architecture Overview
The application follows a layered architecture:
- Presentation layer: App.tsx orchestrates routing and layout; pages implement domain views.
- State layer: AuthContext provides global authentication state and lifecycle checks.
- Service layer: api.ts encapsulates HTTP requests and interceptors for auth and error handling.
- Styling layer: Tailwind CSS with a custom theme and PostCSS pipeline.

```mermaid
graph TB
UI["App.tsx<br/>Routing + Layout"] --> LYT["Navbar.tsx"]
UI --> RT["React Router DOM"]
RT --> PG["Pages (Landing, Login, Register,<br/>Dashboard, SingleMatch, MultiCompare, ATSSimulator)"]
UI --> ST["AuthContext.tsx<br/>AuthProvider"]
ST --> CTX["Context Consumers"]
CTX --> PR["ProtectedRoute.tsx"]
PG --> SVC["api.ts<br/>Axios Client + Interceptors"]
SVC --> BE["Server API (/api)"]
UI --> CSS["Tailwind + index.css"]
CSS --> CFG["tailwind.config.ts"]
CSS --> PFX["postcss.config.js"]
```

**Diagram sources**
- [App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [Navbar.tsx:1-115](file://client/src/components/layout/Navbar.tsx#L1-L115)
- [ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [index.css:1-114](file://client/src/index.css#L1-L114)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)

## Detailed Component Analysis

### Authentication System
The authentication system centers around a context provider and a protected route wrapper:
- AuthProvider initializes state, verifies tokens on mount, and exposes login, register, and logout actions.
- ProtectedRoute guards routes by checking loading and user presence, rendering a spinner while loading and redirecting to login otherwise.
- api.ts attaches Authorization headers and handles 401 responses by clearing tokens and redirecting to login.

```mermaid
sequenceDiagram
participant U as "User"
participant C as "Component"
participant PR as "ProtectedRoute"
participant AC as "AuthContext"
participant API as "api.ts"
participant S as "Server"
U->>C : "Navigate to protected route"
C->>PR : "Render ProtectedRoute"
PR->>AC : "useAuth()"
AC-->>PR : "{ user, isLoading }"
alt "isLoading"
PR-->>U : "Show loading spinner"
else "Not authenticated"
PR-->>U : "Redirect to /login"
else "Authenticated"
PR-->>C : "Render children"
C->>API : "Make authenticated request"
API->>S : "POST /auth/login or /auth/register"
S-->>API : "Response with token/user"
API-->>C : "Success"
end
```

**Diagram sources**
- [ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

**Section sources**
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

### Routing and Page Organization
App.tsx configures routes and wraps protected pages with ProtectedRoute. The Navbar adapts links based on authentication state and provides mobile responsiveness.

```mermaid
flowchart TD
Start(["App.tsx"]) --> BR["BrowserRouter"]
BR --> RoutesNode["Routes"]
RoutesNode --> Home["/ -> Landing"]
RoutesNode --> Login["/login -> Login"]
RoutesNode --> Register["/register -> Register"]
RoutesNode --> Dash["/dashboard -> ProtectedRoute -> Dashboard"]
RoutesNode --> Match["/match -> ProtectedRoute -> SingleMatch"]
RoutesNode --> Compare["/compare -> ProtectedRoute -> MultiCompare"]
RoutesNode --> ATS["/ats -> ProtectedRoute -> ATSSimulator"]
BR --> Nav["Navbar"]
Nav --> Auth["AuthContext"]
```

**Diagram sources**
- [App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [Navbar.tsx:1-115](file://client/src/components/layout/Navbar.tsx#L1-L115)

**Section sources**
- [App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [Navbar.tsx:1-115](file://client/src/components/layout/Navbar.tsx#L1-L115)

### Styling Architecture and Responsive Design
Tailwind CSS is configured with:
- Dark mode support via class strategy.
- Content paths scanning for tree-shaking.
- Extensive color palette, typography, border radius, and keyframe/keyframe-driven animations.
- Layered utilities for gradients, shadows, transitions, and text gradients.

Global CSS defines CSS variables for design tokens and applies base styles and utilities. The PostCSS pipeline processes Tailwind directives and autoprefixing.

```mermaid
graph LR
CSS["index.css"] --> Base["@layer base"]
CSS --> Utils["@layer utilities"]
TW["tailwind.config.ts"] --> Theme["Theme extensions"]
TW --> Plugins["tailwindcss-animate"]
PC["postcss.config.js"] --> TW
CSS --> TW
```

**Diagram sources**
- [index.css:1-114](file://client/src/index.css#L1-L114)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)

**Section sources**
- [index.css:1-114](file://client/src/index.css#L1-L114)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)

### Component Composition Patterns
- Reusable UI primitives: button.tsx uses class-variance-authority for variant and size composition, integrated with Tailwind utilities.
- Layout composition: Navbar renders desktop and mobile menus conditionally and adapts styling based on current route and authentication state.
- Page composition: Dashboard aggregates tool cards, history lists, and loading states, fetching data via the API client.

```mermaid
classDiagram
class Button {
+variant : "default|destructive|outline|secondary|ghost|link|hero|success"
+size : "default|sm|lg|xl|icon"
+className : string
}
class Navbar {
+user : User|null
+mobileOpen : boolean
+logout() : void
}
class Dashboard {
+history : HistoryItem[]
+loading : boolean
+fetchHistory() : void
}
Button <.. Dashboard : "used in cards and actions"
Navbar --> AuthContext : "consumes"
Dashboard --> api : "fetches data"
```

**Diagram sources**
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [Navbar.tsx:1-115](file://client/src/components/layout/Navbar.tsx#L1-L115)
- [Dashboard.tsx:1-164](file://client/src/pages/Dashboard.tsx#L1-L164)

**Section sources**
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [Navbar.tsx:1-115](file://client/src/components/layout/Navbar.tsx#L1-L115)
- [Dashboard.tsx:1-164](file://client/src/pages/Dashboard.tsx#L1-L164)

### State Management Strategies
- Context provider: AuthProvider centralizes authentication state, token persistence, and lifecycle verification on mount.
- Local component state: Pages like Dashboard manage UI state (loading, history) independently.
- Shared service state: api.ts manages request/response interceptors and token propagation.

```mermaid
flowchart TD
Mount["AuthProvider mount"] --> LoadToken["Load token from localStorage"]
LoadToken --> Verify{"Token exists?"}
Verify --> |No| SetIdle["Set isLoading=false"]
Verify --> |Yes| CallAPI["GET /auth/me"]
CallAPI --> OK{"Success?"}
OK --> |Yes| SetUser["Persist user and set isLoading=false"]
OK --> |No| Clear["Remove token/user, reset state"]
SetUser --> Ready["Authenticated"]
Clear --> Idle["Unauthenticated"]
```

**Diagram sources**
- [AuthContext.tsx:21-45](file://client/src/context/AuthContext.tsx#L21-L45)

**Section sources**
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)

## Dependency Analysis
External libraries and tooling:
- React and React Router DOM for UI and routing.
- Axios for HTTP requests with interceptors.
- Tailwind CSS ecosystem for styling and animations.
- Vite for dev server, proxy, and build tooling.
- TypeScript for type safety.

```mermaid
graph TB
PKG["package.json"] --> React["react, react-dom"]
PKG --> Router["react-router-dom"]
PKG --> AX["axios"]
PKG --> Tail["tailwindcss, tailwindcss-animate"]
PKG --> Post["postcss, autoprefixer"]
PKG --> VZ["vite, @vitejs/plugin-react"]
PKG --> TS["typescript"]
VZ --> VC["vite.config.ts"]
AX --> API["api.ts"]
Tail --> TWCFG["tailwind.config.ts"]
Post --> PCFG["postcss.config.js"]
```

**Diagram sources**
- [package.json:1-35](file://client/package.json#L1-L35)
- [vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)

**Section sources**
- [package.json:1-35](file://client/package.json#L1-L35)
- [vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)

## Performance Considerations
- Lazy loading: Consider lazy-loading heavy pages (SingleMatch, MultiCompare, ATSSimulator) to reduce initial bundle size.
- Image optimization: Preload or defer non-critical images; use modern formats where appropriate.
- CSS optimization: Keep Tailwind purged and avoid unused variants; minimize custom utilities.
- API caching: Introduce caching strategies for repeated queries (e.g., history) to reduce network overhead.
- Bundle analysis: Use Vite’s built-in analyzer to inspect bundle composition during development.

## Troubleshooting Guide
Common issues and resolutions:
- 401 Unauthorized responses:
  - The API interceptor clears tokens and redirects to login. Verify backend auth endpoint and token validity.
- Protected route redirect loops:
  - Ensure AuthProvider is wrapping the application and that token is present in localStorage.
- Styling not applying:
  - Confirm Tailwind directives are present in index.css and Tailwind config paths include src files.
- Build errors:
  - Check TypeScript references and ensure tsconfig.json references tsconfig.app.json.

**Section sources**
- [api.ts:16-26](file://client/src/lib/api.ts#L16-L26)
- [ProtectedRoute.tsx:7-17](file://client/src/components/ProtectedRoute.tsx#L7-L17)
- [index.css:1-3](file://client/src/index.css#L1-L3)
- [tailwind.config.ts:5-8](file://client/tailwind.config.ts#L5-L8)
- [tsconfig.json:1-7](file://client/tsconfig.json#L1-L7)

## Conclusion
The frontend application employs a clean, modular structure with React Router DOM for navigation, a context-based authentication system, and a robust Tailwind CSS styling architecture. The Vite toolchain streamlines development and builds, while TypeScript ensures type safety. The documented patterns enable scalable enhancements and maintenance.

## Appendices
- Build configuration:
  - Vite resolves aliases and proxies API requests to the backend server.
  - TypeScript references separate app configuration for incremental builds.
- Environment types:
  - Vite environment declarations are included for module resolution.

**Section sources**
- [vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [tsconfig.json:1-7](file://client/tsconfig.json#L1-L7)
- [vite-env.d.ts:1-2](file://client/src/vite-env.d.ts#L1-L2)