# Authentication System

<cite>
**Referenced Files in This Document**
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [Login.tsx](file://client/src/pages/Login.tsx)
- [Register.tsx](file://client/src/pages/Register.tsx)
- [api.ts](file://client/src/lib/api.ts)
- [auth.js](file://server/routes/auth.js)
- [auth.js](file://server/middleware/auth.js)
- [App.tsx](file://client/src/App.tsx)
- [Navbar.tsx](file://client/src/components/layout/Navbar.tsx)
- [Dashboard.tsx](file://client/src/pages/Dashboard.tsx)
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

## Introduction
This document provides comprehensive documentation for the authentication system implementation. It covers the AuthContext that manages global authentication state, the ProtectedRoute component for route protection, the authentication flow from login to protected page access, JWT token handling, and API integration. It also explains the authentication context provider setup, state management patterns, and how authentication state is shared across components. Practical examples demonstrate implementing authentication in different components and handling authentication-related UI states.

## Project Structure
The authentication system spans the client-side React application and the server-side Express API. Key components include:
- Client-side context provider and hooks for managing authentication state
- ProtectedRoute component for route protection
- Login and Registration pages that integrate with the authentication context
- API client with interceptors for token handling and automatic redirection on 401 errors
- Server-side authentication routes and middleware for JWT verification

```mermaid
graph TB
subgraph "Client Application"
App["App.tsx"]
AuthProvider["AuthContext Provider"]
ProtectedRoute["ProtectedRoute"]
Login["Login Page"]
Register["Register Page"]
Navbar["Navbar"]
Dashboard["Dashboard Page"]
API["API Client"]
end
subgraph "Server API"
AuthRoutes["Auth Routes (/api/auth/*)"]
AuthMiddleware["Auth Middleware"]
end
App --> AuthProvider
App --> ProtectedRoute
App --> Login
App --> Register
App --> Navbar
App --> Dashboard
Login --> AuthProvider
Register --> AuthProvider
ProtectedRoute --> AuthProvider
Navbar --> AuthProvider
Dashboard --> AuthProvider
AuthProvider --> API
API --> AuthRoutes
AuthRoutes --> AuthMiddleware
```

**Diagram sources**
- [App.tsx:13-60](file://client/src/App.tsx#L13-L60)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [Login.tsx:10-31](file://client/src/pages/Login.tsx#L10-L31)
- [Register.tsx:10-36](file://client/src/pages/Register.tsx#L10-L36)
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)
- [Dashboard.tsx:42-59](file://client/src/pages/Dashboard.tsx#L42-L59)
- [api.ts:3-28](file://client/src/lib/api.ts#L3-L28)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

**Section sources**
- [App.tsx:13-60](file://client/src/App.tsx#L13-L60)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [Login.tsx:10-31](file://client/src/pages/Login.tsx#L10-L31)
- [Register.tsx:10-36](file://client/src/pages/Register.tsx#L10-L36)
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)
- [Dashboard.tsx:42-59](file://client/src/pages/Dashboard.tsx#L42-L59)
- [api.ts:3-28](file://client/src/lib/api.ts#L3-L28)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

## Core Components
This section documents the primary authentication components and their responsibilities.

- AuthContext Provider: Manages user session state, JWT token storage, and exposes login, register, and logout functions. It initializes from persisted tokens and validates them on startup.
- ProtectedRoute: Guards protected routes by checking authentication state and redirecting unauthenticated users to the login page.
- Login and Register Pages: Collect user credentials, call authentication functions from the context, handle errors, and navigate upon success.
- API Client: Centralizes HTTP requests with automatic Authorization header injection and 401 handling.
- Server Authentication Routes: Implement registration, login, and profile retrieval endpoints with JWT signing and verification.
- Auth Middleware: Validates JWT tokens for protected server routes.

Key implementation patterns:
- Context-based state sharing across components
- Local storage persistence for tokens and user data
- Axios interceptors for transparent token handling
- Route protection via higher-order components

**Section sources**
- [AuthContext.tsx:4-17](file://client/src/context/AuthContext.tsx#L4-L17)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [Login.tsx:10-31](file://client/src/pages/Login.tsx#L10-L31)
- [Register.tsx:10-36](file://client/src/pages/Register.tsx#L10-L36)
- [api.ts:3-28](file://client/src/lib/api.ts#L3-L28)
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)

## Architecture Overview
The authentication architecture follows a client-server model with JWT-based stateless authentication. The client maintains an authentication context, persists tokens locally, and injects them into API requests. The server validates tokens and serves protected resources.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Client as "Client App"
participant AuthCtx as "AuthContext"
participant API as "API Client"
participant Server as "Server API"
participant AuthRoutes as "Auth Routes"
participant AuthMW as "Auth Middleware"
Browser->>Client : "Load App"
Client->>AuthCtx : "Initialize AuthProvider"
AuthCtx->>API : "GET /api/auth/me"
API->>Server : "Request with Authorization header"
Server->>AuthRoutes : "Route : /api/auth/me"
AuthRoutes->>AuthMW : "Verify JWT"
AuthMW-->>AuthRoutes : "Decoded user ID"
AuthRoutes-->>API : "User data"
API-->>AuthCtx : "User data"
AuthCtx-->>Client : "Set user state"
Browser->>Client : "User submits login form"
Client->>AuthCtx : "login(email, password)"
AuthCtx->>API : "POST /api/auth/login"
API->>Server : "Submit credentials"
Server->>AuthRoutes : "Route : /api/auth/login"
AuthRoutes-->>API : "JWT token + user data"
API-->>AuthCtx : "Response"
AuthCtx->>AuthCtx : "Persist token and user"
AuthCtx-->>Client : "Update state"
Client->>Browser : "Navigate to dashboard"
```

**Diagram sources**
- [AuthContext.tsx:26-45](file://client/src/context/AuthContext.tsx#L26-L45)
- [AuthContext.tsx:47-61](file://client/src/context/AuthContext.tsx#L47-L61)
- [api.ts:8-14](file://client/src/lib/api.ts#L8-L14)
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [Login.tsx:18-31](file://client/src/pages/Login.tsx#L18-L31)

## Detailed Component Analysis

### AuthContext Provider
The AuthContext provider encapsulates authentication state and actions:
- State management: user, token, and loading state
- Initialization: reads token from local storage and verifies it on mount
- Actions: login, register, logout
- Persistence: stores token and user data in local storage
- Validation: clears invalid tokens and user data on verification failure

Implementation highlights:
- Uses useEffect to verify token on initial load
- Handles token verification via GET /api/auth/me
- Clears stale tokens on verification failure
- Exposes useAuth hook for consuming components

```mermaid
classDiagram
class AuthContext {
+User user
+string token
+boolean isLoading
+login(email, password) Promise~void~
+register(name, email, password) Promise~void~
+logout() void
}
class User {
+string id
+string name
+string email
}
class AuthProvider {
+useState user
+useState token
+useState isLoading
+verifyToken() void
+login(email, password) Promise~void~
+register(name, email, password) Promise~void~
+logout() void
}
AuthProvider --> AuthContext : "provides"
AuthContext --> User : "manages"
```

**Diagram sources**
- [AuthContext.tsx:4-17](file://client/src/context/AuthContext.tsx#L4-L17)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)

**Section sources**
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)

### ProtectedRoute Component
ProtectedRoute enforces authentication for specified routes:
- Checks authentication state from useAuth
- Displays a loading spinner while verifying token
- Redirects unauthenticated users to /login
- Renders children when authenticated

```mermaid
flowchart TD
Start(["ProtectedRoute Enter"]) --> CheckLoading["Check isLoading"]
CheckLoading --> Loading{"isLoading?"}
Loading --> |Yes| ShowSpinner["Show loading spinner"]
Loading --> |No| CheckUser["Check user"]
CheckUser --> HasUser{"user exists?"}
HasUser --> |No| Redirect["Navigate to /login"]
HasUser --> |Yes| RenderChildren["Render children"]
ShowSpinner --> End(["ProtectedRoute Exit"])
Redirect --> End
RenderChildren --> End
```

**Diagram sources**
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)

**Section sources**
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)

### Login Page
The Login page integrates with the authentication context:
- Form state for email and password
- Error handling and loading state
- Calls login function from useAuth
- Navigation to dashboard on success
- Displays server-provided error messages

```mermaid
sequenceDiagram
participant User as "User"
participant LoginPage as "Login Page"
participant AuthCtx as "AuthContext"
participant API as "API Client"
participant Server as "Server API"
User->>LoginPage : "Submit login form"
LoginPage->>AuthCtx : "login(email, password)"
AuthCtx->>API : "POST /api/auth/login"
API->>Server : "Send credentials"
Server-->>API : "JWT token + user data"
API-->>AuthCtx : "Response"
AuthCtx->>AuthCtx : "Persist token and user"
AuthCtx-->>LoginPage : "State update"
LoginPage->>User : "Navigate to /dashboard"
```

**Diagram sources**
- [Login.tsx:18-31](file://client/src/pages/Login.tsx#L18-L31)
- [AuthContext.tsx:47-53](file://client/src/context/AuthContext.tsx#L47-L53)
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)

**Section sources**
- [Login.tsx:10-31](file://client/src/pages/Login.tsx#L10-L31)
- [AuthContext.tsx:47-53](file://client/src/context/AuthContext.tsx#L47-L53)

### Register Page
The Register page mirrors the login flow with additional validation:
- Form state for name, email, and password
- Password length validation
- Calls register function from useAuth
- Navigation to dashboard on success
- Displays server-provided error messages

**Section sources**
- [Register.tsx:10-36](file://client/src/pages/Register.tsx#L10-L36)
- [AuthContext.tsx:55-61](file://client/src/context/AuthContext.tsx#L55-L61)
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)

### API Client and Token Handling
The API client centralizes HTTP communication:
- Base URL configured to /api
- Request interceptor adds Authorization header when token exists
- Response interceptor handles 401 errors by clearing tokens and redirecting to login
- Automatic token propagation for authenticated requests

```mermaid
flowchart TD
Start(["API Request"]) --> CheckToken["Check localStorage for token"]
CheckToken --> HasToken{"Token exists?"}
HasToken --> |Yes| AddHeader["Add Authorization: Bearer token"]
HasToken --> |No| SendRequest["Send request without header"]
AddHeader --> SendRequest
SendRequest --> Response["Receive response"]
Response --> Status{"Status 401?"}
Status --> |Yes| ClearTokens["Remove token and user"]
ClearTokens --> Redirect["Redirect to /login"]
Status --> |No| Continue["Continue with response"]
Redirect --> End(["End"])
Continue --> End
```

**Diagram sources**
- [api.ts:8-26](file://client/src/lib/api.ts#L8-L26)

**Section sources**
- [api.ts:3-28](file://client/src/lib/api.ts#L3-L28)

### Server-Side Authentication Implementation
The server implements JWT-based authentication:
- Registration endpoint validates input, checks for existing users, creates user, and signs JWT
- Login endpoint validates credentials, compares passwords, and signs JWT
- Profile endpoint verifies Authorization header, decodes JWT, and returns user data
- Auth middleware validates JWT for protected routes

```mermaid
sequenceDiagram
participant Client as "Client"
participant API as "API"
participant AuthRoutes as "Auth Routes"
participant User as "User Model"
participant JWT as "JWT"
Client->>API : "POST /api/auth/register"
API->>AuthRoutes : "Validate input"
AuthRoutes->>User : "Check existing user"
User-->>AuthRoutes : "Exists?"
AuthRoutes->>User : "Create user"
AuthRoutes->>JWT : "Sign token with userId"
JWT-->>AuthRoutes : "JWT token"
AuthRoutes-->>API : "token + user"
API-->>Client : "Response"
Client->>API : "POST /api/auth/login"
API->>AuthRoutes : "Find user by email"
AuthRoutes->>User : "Compare password"
User-->>AuthRoutes : "Match?"
AuthRoutes->>JWT : "Sign token with userId"
JWT-->>AuthRoutes : "JWT token"
AuthRoutes-->>API : "token + user"
API-->>Client : "Response"
```

**Diagram sources**
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)

**Section sources**
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)

### Authentication State in UI Components
Authentication state is reflected across UI components:
- Navbar displays user-specific navigation and avatar when logged in, otherwise shows sign-in/register links
- Dashboard shows user greeting and uses authentication state for personalized content
- ProtectedRoute ensures only authenticated users can access protected pages

**Section sources**
- [Navbar.tsx:28-68](file://client/src/components/layout/Navbar.tsx#L28-L68)
- [Dashboard.tsx:42-78](file://client/src/pages/Dashboard.tsx#L42-L78)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)

## Dependency Analysis
The authentication system exhibits clear separation of concerns:
- Client-side context depends on API client for HTTP operations
- API client depends on local storage for token persistence
- Server routes depend on JWT middleware for authentication
- UI components depend on context for state and actions
- ProtectedRoute depends on context for authentication checks

```mermaid
graph TB
AuthContext["AuthContext.tsx"] --> API["api.ts"]
Login["Login.tsx"] --> AuthContext
Register["Register.tsx"] --> AuthContext
ProtectedRoute["ProtectedRoute.tsx"] --> AuthContext
Navbar["Navbar.tsx"] --> AuthContext
Dashboard["Dashboard.tsx"] --> AuthContext
API --> ServerAuth["server/routes/auth.js"]
ServerAuth --> AuthMW["server/middleware/auth.js"]
```

**Diagram sources**
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [api.ts:3-28](file://client/src/lib/api.ts#L3-L28)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

**Section sources**
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [api.ts:3-28](file://client/src/lib/api.ts#L3-L28)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

## Performance Considerations
- Token verification occurs once on app initialization; subsequent requests rely on cached state
- Local storage usage minimizes network overhead for token retrieval
- Axios interceptors avoid manual header management across components
- ProtectedRoute renders a minimal loading indicator during authentication verification
- Consider adding token refresh mechanisms for long-lived sessions

## Troubleshooting Guide
Common issues and resolutions:
- 401 Unauthorized responses: The API client automatically clears tokens and redirects to login; check server logs for JWT verification failures
- Stale authentication state: On token verification failure, the context clears local storage and sets user/token to null
- Login/Register errors: Server returns specific error messages; client displays user-friendly error messages
- Protected route navigation: Unauthenticated users are redirected to /login; ensure AuthProvider wraps all routes

**Section sources**
- [api.ts:16-26](file://client/src/lib/api.ts#L16-L26)
- [AuthContext.tsx:32-42](file://client/src/context/AuthContext.tsx#L32-L42)
- [Login.tsx:25-28](file://client/src/pages/Login.tsx#L25-L28)
- [Register.tsx:30-35](file://client/src/pages/Register.tsx#L30-L35)
- [ProtectedRoute.tsx:15-17](file://client/src/components/ProtectedRoute.tsx#L15-L17)

## Conclusion
The authentication system provides a robust, scalable foundation for user authentication and access control. It leverages React Context for state management, JWT for secure token-based authentication, and Axios interceptors for seamless API integration. The ProtectedRoute component ensures consistent access control across protected pages, while the API client centralizes token handling and error management. The implementation demonstrates clean separation of concerns, predictable state flows, and responsive UI updates based on authentication status.