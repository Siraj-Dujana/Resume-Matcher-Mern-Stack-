# Layout and Navigation

<cite>
**Referenced Files in This Document**
- [Navbar.tsx](file://client/src/components/layout/Navbar.tsx)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [App.tsx](file://client/src/App.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [button.tsx](file://client/src/components/ui/button.tsx)
- [index.css](file://client/src/index.css)
- [tailwind.config.ts](file://client/tailwind.config.ts)
- [utils.ts](file://client/src/lib/utils.ts)
- [Landing.tsx](file://client/src/pages/Landing.tsx)
- [Dashboard.tsx](file://client/src/pages/Dashboard.tsx)
- [Login.tsx](file://client/src/pages/Login.tsx)
- [Register.tsx](file://client/src/pages/Register.tsx)
- [SingleMatch.tsx](file://client/src/pages/SingleMatch.tsx)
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
This document explains the application’s layout and navigation system with a focus on the Navbar component. It covers how the Navbar integrates with routing and authentication, how navigation menus adapt for desktop and mobile, how user account and logout are handled, and how visual design and branding remain consistent across pages. It also details navigation patterns, active link highlighting, responsive behavior, accessibility considerations, and customization strategies for different page contexts.

## Project Structure
The layout and navigation system centers around a shared Navbar component integrated at the top of the app. Authentication state is globally managed and used to conditionally render navigation items. Routing defines the available pages and protected routes.

```mermaid
graph TB
subgraph "Routing"
R1["BrowserRouter"]
R2["Routes"]
R3["ProtectedRoute"]
end
subgraph "Global State"
A1["AuthProvider"]
A2["AuthContext"]
end
subgraph "UI Shell"
N1["Navbar"]
end
subgraph "Pages"
P1["Landing"]
P2["Login"]
P3["Register"]
P4["Dashboard"]
P5["SingleMatch"]
end
R1 --> R2
R2 --> P1
R2 --> P2
R2 --> P3
R2 --> R3
R3 --> P4
R3 --> P5
R1 --> A1
A1 --> A2
A2 --> N1
R1 --> N1
```

**Diagram sources**
- [App.tsx:13-59](file://client/src/App.tsx#L13-L59)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)

**Section sources**
- [App.tsx:13-59](file://client/src/App.tsx#L13-L59)
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)

## Core Components
- Navbar: Provides global navigation, responsive behavior, and user account/logout controls. Uses route location to highlight active links and adapts styling based on the current page.
- AuthContext: Centralized authentication state provider that loads user data from local storage, verifies tokens, and exposes login, register, and logout actions.
- ProtectedRoute: Guards protected pages by redirecting unauthenticated users to the login page and rendering a loading spinner while verifying session state.
- UI Button: Shared button component used across the Navbar and pages for consistent styling and behavior.

Key responsibilities:
- Navbar renders desktop and mobile menus, toggles mobile menu, and applies active link styling based on the current route.
- AuthContext manages token lifecycle and user identity, enabling conditional rendering of sign-in/sign-up vs. dashboard/compare/ATS.
- ProtectedRoute ensures only authenticated users can access protected pages and handles loading states during token verification.

**Section sources**
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [button.tsx:5-35](file://client/src/components/ui/button.tsx#L5-L35)

## Architecture Overview
The Navbar sits at the top of the application shell and depends on:
- Router location to determine active links
- AuthContext to decide whether to show authenticated or anonymous navigation
- UI Button for consistent interactive elements

```mermaid
sequenceDiagram
participant U as "User"
participant N as "Navbar"
participant L as "Location"
participant A as "AuthContext"
participant PR as "ProtectedRoute"
participant R as "Router"
U->>N : Open app
N->>L : Read current pathname
N->>A : Read user state
alt User logged in
N-->>U : Render dashboard/match/compare/ats + avatar + logout
else Anonymous
N-->>U : Render sign-in + get started
end
U->>PR : Navigate to protected route
PR->>A : Check user + isLoading
alt Loading
PR-->>U : Show loading spinner
else Not authenticated
PR-->>R : Redirect to /login
else Authenticated
PR-->>U : Render protected page
end
```

**Diagram sources**
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)
- [AuthContext.tsx:26-45](file://client/src/context/AuthContext.tsx#L26-L45)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [App.tsx:23-54](file://client/src/App.tsx#L23-L54)

## Detailed Component Analysis

### Navbar Component
Responsibilities:
- Branding: Displays logo and brand name with gradient accents.
- Desktop navigation: Renders buttons for dashboard, match, compare, ATS, and user account controls.
- Mobile navigation: Collapses into a hamburger menu with animated reveal and mobile-specific layout.
- Active link highlighting: Uses route location to apply a secondary variant to the currently active route.
- User account and logout: Shows user initial avatar and logout action; logout clears local storage and resets state.

Responsive behavior:
- Desktop: Hidden on small screens; shown on medium and larger screens.
- Mobile: Hamburger menu toggles a slide-in panel with full-width buttons.

Accessibility:
- Uses semantic Link and Button components.
- Mobile toggle button has minimal accessible labeling via icon; consider adding aria-label for improved screen reader support.

Integration with pages:
- Links navigate to dashboard, match, compare, and ATS pages.
- On authenticated pages, the Navbar highlights the active route and shows user controls.
- On landing page, the Navbar uses a semi-transparent background for visual contrast.

Customization examples:
- To hide specific items on certain pages, conditionally render parts of the menu based on location or page context.
- To add new items, extend the desktop/mobile lists with new Link/Button combinations.
- To adjust branding, update the logo and gradient tokens in the design system.

```mermaid
flowchart TD
Start(["Navbar Mount"]) --> ReadLoc["Read Location Pathname"]
ReadLoc --> IsLanding{"Is Landing Page '/'?"}
IsLanding --> |Yes| SetBg1["Set Transparent Background"]
IsLanding --> |No| SetBg2["Set Opaque Background"]
SetBg1 --> CheckAuth["Check Auth State"]
SetBg2 --> CheckAuth
CheckAuth --> IsLoggedIn{"User Logged In?"}
IsLoggedIn --> |Yes| ShowAuthNav["Render Dashboard/Match/Compare/ATS + Avatar + Logout"]
IsLoggedIn --> |No| ShowGuestNav["Render Sign In + Get Started"]
ShowAuthNav --> ActiveCheck["Compare with Current Path"]
ShowGuestNav --> End
ActiveCheck --> HighlightActive["Apply Secondary Variant to Active Item"]
HighlightActive --> End(["Render Complete"])
```

**Diagram sources**
- [Navbar.tsx:12-58](file://client/src/components/layout/Navbar.tsx#L12-L58)
- [Navbar.tsx:78-111](file://client/src/components/layout/Navbar.tsx#L78-L111)

**Section sources**
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)

### Authentication Context and Protected Routes
- AuthContext initializes from local storage, verifies token via API, and exposes login/register/logout.
- ProtectedRoute checks isLoading and user presence; redirects unauthenticated users to login and shows a spinner while loading.

```mermaid
sequenceDiagram
participant C as "Component"
participant AC as "AuthContext"
participant API as "Server API"
C->>AC : useAuth()
AC-->>C : {user, token, isLoading, login, register, logout}
C->>AC : login(email, password)
AC->>API : POST /auth/login
API-->>AC : {token, user}
AC-->>C : Update token + user
C->>AC : logout()
AC-->>C : Clear token + user
```

**Diagram sources**
- [AuthContext.tsx:47-68](file://client/src/context/AuthContext.tsx#L47-L68)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)

**Section sources**
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)

### Pages and Navigation Integration
- Landing: No Navbar active highlighting; uses gradient branding and CTAs.
- Dashboard: Integrates with Navbar; active highlighting applies to “Dashboard”.
- Login/Register: Intended to be navigable from landing; Navbar remains static except for guest links.
- SingleMatch: Uses a back-to-dashboard link styled consistently with the rest of the app.

```mermaid
graph LR
L["Landing"] --> |Links to| D["Dashboard"]
L --> |Links to| S["SingleMatch"]
L --> |Links to| LG["Login"]
L --> |Links to| RG["Register"]
D --> |Back link| S
S --> |Back link| D
```

**Diagram sources**
- [Landing.tsx:97-107](file://client/src/pages/Landing.tsx#L97-L107)
- [Dashboard.tsx:83](file://client/src/pages/Dashboard.tsx#L83)
- [SingleMatch.tsx:84-86](file://client/src/pages/SingleMatch.tsx#L84-L86)

**Section sources**
- [Landing.tsx:70-108](file://client/src/pages/Landing.tsx#L70-L108)
- [Dashboard.tsx:42-98](file://client/src/pages/Dashboard.tsx#L42-L98)
- [Login.tsx:18-31](file://client/src/pages/Login.tsx#L18-L31)
- [Register.tsx:19-36](file://client/src/pages/Register.tsx#L19-L36)
- [SingleMatch.tsx:29-159](file://client/src/pages/SingleMatch.tsx#L29-L159)

## Dependency Analysis
- Navbar depends on:
  - Router location for active link detection
  - AuthContext for user state and logout
  - UI Button for consistent interactive elements
- ProtectedRoute depends on AuthContext for authentication checks
- App composes Navbar and routes under AuthProvider

```mermaid
graph TB
NB["Navbar.tsx"] --> LOC["useLocation()"]
NB --> AC["AuthContext"]
NB --> BTN["Button"]
PR["ProtectedRoute.tsx"] --> AC
APP["App.tsx"] --> NB
APP --> PR
APP --> AC
```

**Diagram sources**
- [Navbar.tsx:1-5](file://client/src/components/layout/Navbar.tsx#L1-L5)
- [ProtectedRoute.tsx:1-2](file://client/src/components/ProtectedRoute.tsx#L1-L2)
- [App.tsx:1-4](file://client/src/App.tsx#L1-L4)

**Section sources**
- [Navbar.tsx:1-5](file://client/src/components/layout/Navbar.tsx#L1-L5)
- [ProtectedRoute.tsx:1-2](file://client/src/components/ProtectedRoute.tsx#L1-L2)
- [App.tsx:1-4](file://client/src/App.tsx#L1-L4)

## Performance Considerations
- Active link computation is lightweight and occurs on render; negligible cost.
- Mobile menu is conditionally rendered and uses simple state toggling.
- ProtectedRoute renders a minimal spinner while verifying authentication, avoiding heavy computations.
- Consider memoizing active link checks if the route list grows substantially.

## Troubleshooting Guide
Common issues and resolutions:
- Navbar does not highlight active link:
  - Verify the current pathname matches the expected route.
  - Confirm the variant logic for active state is applied to the correct route.
- Mobile menu does not open/close:
  - Ensure the toggle button is present and mobileOpen state toggles correctly.
  - Check that the mobile panel is conditionally rendered based on mobileOpen.
- Logout does not clear navigation:
  - Confirm logout removes token and user from local storage and resets state.
  - Ensure ProtectedRoute redirects unauthenticated users to the login page.
- Protected route shows loading spinner indefinitely:
  - Check token verification logic and network connectivity.
  - Ensure the AuthContext sets isLoading to false after verification.

**Section sources**
- [Navbar.tsx:78-111](file://client/src/components/layout/Navbar.tsx#L78-L111)
- [AuthContext.tsx:63-68](file://client/src/context/AuthContext.tsx#L63-L68)
- [ProtectedRoute.tsx:7-17](file://client/src/components/ProtectedRoute.tsx#L7-L17)

## Conclusion
The Navbar provides a consistent, responsive navigation foundation that adapts to user authentication state and page context. Its integration with routing and authentication ensures that navigation items appear appropriately and that active states are clearly indicated. The design system and shared UI components maintain visual consistency across pages, while the protected route mechanism safeguards sensitive areas of the application.

## Appendices

### Visual Design and Branding Tokens
- Gradient tokens define brand accents and backgrounds used across the Navbar and pages.
- Color tokens and transitions are centralized in the design system for consistent styling.

**Section sources**
- [index.css:45-58](file://client/src/index.css#L45-L58)
- [index.css:70-113](file://client/src/index.css#L70-L113)
- [tailwind.config.ts:18-114](file://client/tailwind.config.ts#L18-L114)

### UI Button Variants Used in Navbar
- Ghost and secondary variants are used for navigation buttons.
- Icon variant is used for the logout button.

**Section sources**
- [button.tsx:9-21](file://client/src/components/ui/button.tsx#L9-L21)
- [Navbar.tsx:30-49](file://client/src/components/layout/Navbar.tsx#L30-L49)
- [Navbar.tsx:54](file://client/src/components/layout/Navbar.tsx#L54)