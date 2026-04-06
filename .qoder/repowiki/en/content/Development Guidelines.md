# Development Guidelines

<cite>
**Referenced Files in This Document**
- [package.json](file://client/package.json)
- [package.json](file://server/package.json)
- [api.ts](file://client/src/lib/api.ts)
- [utils.ts](file://client/src/lib/utils.ts)
- [App.tsx](file://client/src/App.tsx)
- [main.tsx](file://client/src/main.tsx)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [Dashboard.tsx](file://client/src/pages/Dashboard.tsx)
- [button.tsx](file://client/src/components/ui/button.tsx)
- [input.tsx](file://client/src/components/ui/input.tsx)
- [tailwind.config.ts](file://client/tailwind.config.ts)
- [server.js](file://server/server.js)
- [auth.js](file://server/routes/auth.js)
- [auth.js](file://server/middleware/auth.js)
- [User.js](file://server/models/User.js)
- [matcher.js](file://server/utils/matcher.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Testing Strategy](#testing-strategy)
9. [Code Review and Workflow](#code-review-and-workflow)
10. [Troubleshooting Guide](#troubleshooting-guide)
11. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive development guidelines for contributors working on the Resume Matcher application. It covers code standards, component structure, naming conventions, TypeScript usage, React best practices, error handling patterns, API client configuration, utility function organization, testing strategy, and development workflow. The goal is to ensure consistent, maintainable, and scalable contributions across the full-stack application.

## Project Structure
The project follows a clear separation of concerns:
- Client (React + TypeScript): UI components, routing, context, and API integration.
- Server (Node.js + Express): Authentication, matching logic, PDF parsing, and MongoDB persistence.
- Shared utilities: Tailwind CSS configuration and reusable UI primitives.

```mermaid
graph TB
subgraph "Client"
A_App["App.tsx"]
A_Routes["Routes and ProtectedRoute"]
A_Context["AuthContext"]
A_API["api.ts (Axios client)"]
A_UIKit["UI Kit (button, input, etc.)"]
end
subgraph "Server"
S_Server["server.js"]
S_Routes_Auth["routes/auth.js"]
S_MW_Auth["middleware/auth.js"]
S_Models_User["models/User.js"]
S_Utils_Match["utils/matcher.js"]
S_Utils_PDF["utils/pdfParser.js"]
end
A_App --> A_Routes
A_App --> A_Context
A_App --> A_API
A_API --> S_Server
S_Server --> S_Routes_Auth
S_Routes_Auth --> S_MW_Auth
S_Routes_Auth --> S_Models_User
S_Routes_Auth --> S_Utils_Match
S_Routes_Auth --> S_Utils_PDF
```

**Diagram sources**
- [App.tsx](file://client/src/App.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [api.ts](file://client/src/lib/api.ts)
- [button.tsx](file://client/src/components/ui/button.tsx)
- [input.tsx](file://client/src/components/ui/input.tsx)
- [server.js](file://server/server.js)
- [auth.js](file://server/routes/auth.js)
- [auth.js](file://server/middleware/auth.js)
- [User.js](file://server/models/User.js)
- [matcher.js](file://server/utils/matcher.js)
- [pdfParser.js](file://server/utils/pdfParser.js)

**Section sources**
- [package.json](file://client/package.json)
- [package.json](file://server/package.json)
- [App.tsx](file://client/src/App.tsx)
- [server.js](file://server/server.js)

## Core Components
- Component structure: Prefer small, single-responsibility components. Use a feature-based organization under src/components and src/pages.
- Naming conventions:
  - Components: PascalCase (e.g., Dashboard, ProtectedRoute).
  - Files: PascalCase for components, kebab-case for utilities (e.g., api.ts, utils.ts).
  - Constants: SCREAMING_SNAKE_CASE for global constants (e.g., JWT_SECRET).
- TypeScript usage:
  - Define explicit props and return types for components and functions.
  - Use strict mode and avoid any where possible.
  - Leverage React.FC and ReactNode for component signatures.
- React best practices:
  - Use hooks for state and effects; separate concerns into custom hooks when appropriate.
  - Keep render logic declarative; avoid heavy computations in render.
  - Use forwardRef and memoization for performance-sensitive components.
  - Centralize shared UI via a UI kit (button, input, card, etc.).

**Section sources**
- [button.tsx](file://client/src/components/ui/button.tsx)
- [input.tsx](file://client/src/components/ui/input.tsx)
- [utils.ts](file://client/src/lib/utils.ts)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)

## Architecture Overview
The application follows a client-server architecture:
- Client handles routing, authentication state, protected routes, and UI rendering.
- Server exposes REST endpoints for authentication and matching, with middleware for JWT verification and database connectivity.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Client as "Client App"
participant API as "Axios Client (api.ts)"
participant Server as "Express Server"
participant AuthMW as "Auth Middleware"
participant AuthRoutes as "Auth Routes"
participant UserModel as "User Model"
Browser->>Client : "User navigates to dashboard"
Client->>API : "GET /api/match/history"
API->>Server : "HTTP Request"
Server->>AuthMW : "Verify Authorization header"
AuthMW-->>Server : "Decoded userId"
Server->>AuthRoutes : "Dispatch to route handler"
AuthRoutes->>UserModel : "Fetch user and related data"
UserModel-->>AuthRoutes : "Data"
AuthRoutes-->>Server : "Response payload"
Server-->>API : "JSON response"
API-->>Client : "Parsed data"
Client-->>Browser : "Render dashboard with history"
```

**Diagram sources**
- [api.ts](file://client/src/lib/api.ts)
- [server.js](file://server/server.js)
- [auth.js](file://server/routes/auth.js)
- [auth.js](file://server/middleware/auth.js)
- [User.js](file://server/models/User.js)
- [Dashboard.tsx](file://client/src/pages/Dashboard.tsx)

## Detailed Component Analysis

### Authentication Context and Protected Routes
- AuthContext manages user session state, token storage, and lifecycle actions (login, register, logout).
- ProtectedRoute enforces authentication for protected pages and renders a loading spinner while verifying the session.

```mermaid
flowchart TD
Start(["ProtectedRoute mount"]) --> CheckLoading["Check isLoading"]
CheckLoading --> |True| Loading["Show spinner"]
CheckLoading --> |False| CheckUser["Check user presence"]
CheckUser --> |No user| Redirect["Redirect to /login"]
CheckUser --> |Has user| Render["Render children"]
Loading --> End(["Unmount"])
Redirect --> End
Render --> End
```

**Diagram sources**
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)

**Section sources**
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)

### API Client Configuration
- Axios client configured with base URL pointing to backend routes.
- Interceptors handle bearer token injection and centralized 401 handling by clearing local storage and redirecting to login.

```mermaid
sequenceDiagram
participant Comp as "Component"
participant API as "Axios Client"
participant IntReq as "Request Interceptor"
participant IntRes as "Response Interceptor"
participant BE as "Backend"
Comp->>API : "POST /api/auth/login"
API->>IntReq : "Attach Authorization header if present"
IntReq-->>API : "Configured request"
API->>BE : "Forward request"
BE-->>API : "Response or 401"
API->>IntRes : "Handle response"
IntRes-->>Comp : "Resolved promise or 401 handling"
```

**Diagram sources**
- [api.ts](file://client/src/lib/api.ts)
- [auth.js](file://server/routes/auth.js)

**Section sources**
- [api.ts](file://client/src/lib/api.ts)

### UI Kit and Styling
- UI primitives (button, input) use class variance authority (cva) and Tailwind utilities for consistent styling.
- Tailwind configuration defines theme tokens, animations, and responsive breakpoints.

```mermaid
classDiagram
class Button {
+variant : "default|destructive|outline|secondary|ghost|link|hero|success"
+size : "default|sm|lg|xl|icon"
+props : ButtonHTMLAttributes
}
class Input {
+props : InputHTMLAttributes
}
class Utils {
+cn(...inputs) : string
}
Button --> Utils : "uses"
Input --> Utils : "uses"
```

**Diagram sources**
- [button.tsx](file://client/src/components/ui/button.tsx)
- [input.tsx](file://client/src/components/ui/input.tsx)
- [utils.ts](file://client/src/lib/utils.ts)
- [tailwind.config.ts](file://client/tailwind.config.ts)

**Section sources**
- [button.tsx](file://client/src/components/ui/button.tsx)
- [input.tsx](file://client/src/components/ui/input.tsx)
- [utils.ts](file://client/src/lib/utils.ts)
- [tailwind.config.ts](file://client/tailwind.config.ts)

### Matching Engine Utilities
- Keyword extraction, n-gram generation, and scoring logic are encapsulated in matcher utilities.
- PDF parsing extracts textual content from uploaded resumes.

```mermaid
flowchart TD
A["Input: resumeText, jobDescription"] --> B["Tokenize and normalize"]
B --> C["Extract n-grams up to N=3"]
B --> D["Extract JD keywords"]
C --> E["Find matches in resume"]
D --> E
E --> F["Compute overall score and category scores"]
F --> G["Generate suggestions"]
G --> H["Return analysis result"]
```

**Diagram sources**
- [matcher.js](file://server/utils/matcher.js)
- [pdfParser.js](file://server/utils/pdfParser.js)

**Section sources**
- [matcher.js](file://server/utils/matcher.js)
- [pdfParser.js](file://server/utils/pdfParser.js)

## Dependency Analysis
- Client dependencies include React, React Router, Axios, Tailwind-based UI libraries, and charting utilities.
- Server dependencies include Express, Mongoose, JWT, Multer, and PDF parsing.

```mermaid
graph LR
subgraph "Client"
R["react"]
RR["react-router-dom"]
AX["axios"]
TW["tailwind-*"]
end
subgraph "Server"
EX["express"]
MG["mongoose"]
JW["jsonwebtoken"]
MU["multer"]
PP["pdf-parse"]
end
AX -.-> EX
R --> RR
TW -.-> R
MG -.-> EX
JW -.-> EX
MU -.-> EX
PP -.-> EX
```

**Diagram sources**
- [package.json](file://client/package.json)
- [package.json](file://server/package.json)

**Section sources**
- [package.json](file://client/package.json)
- [package.json](file://server/package.json)

## Performance Considerations
- Client
  - Minimize re-renders by using React.memo and useMemo/useCallback for expensive computations.
  - Lazy load non-critical routes and components.
  - Debounce or throttle user input handlers where applicable.
- Server
  - Validate and sanitize inputs early; enforce file type checks for uploads.
  - Use indexing on frequently queried fields in MongoDB.
  - Optimize text processing by limiting input sizes and avoiding excessive allocations.

## Testing Strategy
- Unit testing
  - Test React components in isolation using a testing framework. Mock external dependencies (e.g., API client) and assert rendered output and behavior.
  - Focus on pure functions (e.g., matcher utilities) with deterministic inputs and expected outputs.
- Integration testing
  - Verify API endpoints with realistic payloads and error scenarios. Confirm authentication middleware behavior and database interactions.
  - Validate PDF parsing and matching pipeline end-to-end.
- Testing utilities
  - Centralize test helpers (mocks, factories, wrappers) to reduce duplication.
  - Use environment-specific configurations for tests (e.g., in-memory database or test tokens).

[No sources needed since this section provides general guidance]

## Code Review and Workflow
- Code standards
  - Follow component naming and structure conventions outlined above.
  - Write clear commit messages describing the “what,” “why,” and “how.”
- Pull requests
  - Keep PRs focused and small; link to related issues.
  - Run linters and tests locally before opening a PR.
  - Include screenshots or short videos for UI changes.
- Branching
  - Use feature branches prefixed with feature/, fix/, chore/.
  - Rebase before merging to keep history linear.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication issues
  - Verify token presence in local storage and Authorization header propagation.
  - Confirm JWT secret and expiration settings.
- API errors
  - Inspect network tab for 401 responses and confirm interceptor behavior.
  - Check server logs for unhandled exceptions and error responses.
- Matching failures
  - Validate PDF parsing success and text extraction.
  - Ensure job description and resume texts are well-formed and not empty.

**Section sources**
- [api.ts](file://client/src/lib/api.ts)
- [auth.js](file://server/routes/auth.js)
- [auth.js](file://server/middleware/auth.js)
- [pdfParser.js](file://server/utils/pdfParser.js)

## Conclusion
By adhering to these guidelines—consistent component structure, TypeScript discipline, robust error handling, modular utilities, and a clear testing strategy—you will help maintain a high-quality, scalable Resume Matcher application. Follow the recommended workflow and review practices to ensure smooth collaboration and continuous improvement.