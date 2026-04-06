# Architecture Overview

<cite>
**Referenced Files in This Document**
- [client/src/App.tsx](file://client/src/App.tsx)
- [client/src/main.tsx](file://client/src/main.tsx)
- [client/src/context/AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [client/src/components/ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [client/src/lib/api.ts](file://client/src/lib/api.ts)
- [client/src/pages/Login.tsx](file://client/src/pages/Login.tsx)
- [client/src/pages/Dashboard.tsx](file://client/src/pages/Dashboard.tsx)
- [client/src/components/layout/Navbar.tsx](file://client/src/components/layout/Navbar.tsx)
- [server/server.js](file://server/server.js)
- [server/config/db.js](file://server/config/db.js)
- [server/middleware/auth.js](file://server/middleware/auth.js)
- [server/routes/auth.js](file://server/routes/auth.js)
- [server/routes/match.js](file://server/routes/match.js)
- [server/models/User.js](file://server/models/User.js)
- [server/models/Analysis.js](file://server/models/Analysis.js)
- [server/utils/matcher.js](file://server/utils/matcher.js)
- [server/utils/pdfParser.js](file://server/utils/pdfParser.js)
- [package.json](file://package.json)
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
This document describes the architecture of the Resume Matcher system built with the MERN stack (MongoDB, Express.js, React, Node.js). It explains the separation between the React frontend and Express.js backend, client-server communication patterns, data flow, state management via React Context, and the MVC-style organization of backend components. It also documents the authentication flow using JWT tokens and protected routes, system boundaries, integration patterns, and cross-cutting concerns such as error handling and middleware.

## Project Structure
The project is organized into two primary parts:
- Frontend (React + TypeScript): Located under client/. It uses Vite for build tooling, Tailwind CSS for styling, and React Router for navigation. Authentication state is centralized using a Context provider.
- Backend (Express + Node.js): Located under server/. It exposes REST APIs for authentication and matching, integrates MongoDB via Mongoose, and implements middleware for JWT-based authentication.

```mermaid
graph TB
subgraph "Client (React)"
A_App["App.tsx<br/>Routing + AuthProvider"]
A_Routes["ProtectedRoute.tsx<br/>Route protection"]
A_Context["AuthContext.tsx<br/>Auth state + API calls"]
A_API["api.ts<br/>Axios client + interceptors"]
A_Pages["Pages: Login, Dashboard, Match, Compare, ATS"]
A_Nav["Navbar.tsx<br/>Navigation + logout"]
end
subgraph "Server (Express)"
S_Server["server.js<br/>Express app + CORS + JSON + routes"]
S_DB["db.js<br/>MongoDB connection"]
S_MW["auth.js<br/>JWT middleware"]
S_RAuth["routes/auth.js<br/>Auth endpoints"]
S_RMatch["routes/match.js<br/>Matching endpoints"]
S_Models["models/*.js<br/>User, Analysis"]
S_Utils["utils/*.js<br/>matcher.js, pdfParser.js"]
end
A_App --> A_Context
A_App --> A_Routes
A_Context --> A_API
A_Pages --> A_API
A_Nav --> A_Context
A_API --> S_Server
S_Server --> S_DB
S_Server --> S_RAuth
S_Server --> S_RMatch
S_RAuth --> S_MW
S_RMatch --> S_MW
S_RMatch --> S_Utils
S_RAuth --> S_Models
S_RMatch --> S_Models
```

**Diagram sources**
- [client/src/App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [client/src/context/AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [client/src/components/ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [client/src/pages/Login.tsx:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [client/src/pages/Dashboard.tsx:1-164](file://client/src/pages/Dashboard.tsx#L1-L164)
- [client/src/components/layout/Navbar.tsx:1-115](file://client/src/components/layout/Navbar.tsx#L1-L115)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [server/utils/matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

**Section sources**
- [client/src/App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [server/server.js:1-45](file://server/server.js#L1-L45)

## Core Components
- React Application Root: Initializes routing and wraps the app with the authentication provider.
- Authentication Context: Centralizes user session state, token persistence, login/register/logout actions, and initial token verification.
- Protected Route Wrapper: Guards authenticated routes and renders a loading spinner while verifying session.
- Axios Client: Base URL configured to proxy to /api, attaches Authorization header automatically, and handles 401 globally.
- Backend Server: Express app with CORS, JSON parsing, route registration, health check, and global error handling.
- Authentication Routes: Registration, login, and profile retrieval with JWT issuance.
- Matching Routes: Single match, multi-compare, ATS simulation, and history retrieval with file upload and PDF parsing.
- Models: User and Analysis schemas with hashing and embedded analysis results.
- Utilities: PDF text extraction and keyword-based matching engine.

**Section sources**
- [client/src/main.tsx:1-11](file://client/src/main.tsx#L1-L11)
- [client/src/context/AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [client/src/components/ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [server/utils/matcher.js:1-216](file://server/utils/matcher.js#L1-L216)

## Architecture Overview
The system follows a classic MERN stack architecture with clear separation of concerns:
- Frontend (React): Stateless UI components, routing, and centralized authentication state.
- Backend (Express): REST API layer with route handlers, middleware, and data access via Mongoose.
- Data Store: MongoDB for user accounts and analysis history.
- Cross-cutting Concerns: JWT-based authentication, request interceptors, and global error handling.

```mermaid
graph TB
C_Login["Login Page<br/>client/src/pages/Login.tsx"]
C_Dash["Dashboard Page<br/>client/src/pages/Dashboard.tsx"]
C_Nav["Navbar<br/>client/src/components/layout/Navbar.tsx"]
C_AuthCtx["AuthContext<br/>client/src/context/AuthContext.tsx"]
C_Proxy["Axios Client<br/>client/src/lib/api.ts"]
S_Srv["Express Server<br/>server/server.js"]
S_DB["MongoDB<br/>server/config/db.js"]
S_MW["JWT Middleware<br/>server/middleware/auth.js"]
S_RAuth["Auth Routes<br/>server/routes/auth.js"]
S_RMatch["Match Routes<br/>server/routes/match.js"]
S_User["User Model<br/>server/models/User.js"]
S_Analysis["Analysis Model<br/>server/models/Analysis.js"]
S_PDF["PDF Parser<br/>server/utils/pdfParser.js"]
S_Match["Matcher Engine<br/>server/utils/matcher.js"]
C_Login --> C_AuthCtx
C_Dash --> C_Proxy
C_Nav --> C_AuthCtx
C_AuthCtx --> C_Proxy
C_Proxy --> S_Srv
S_Srv --> S_DB
S_Srv --> S_RAuth
S_Srv --> S_RMatch
S_RAuth --> S_MW
S_RMatch --> S_MW
S_RMatch --> S_PDF
S_RMatch --> S_Match
S_RAuth --> S_User
S_RMatch --> S_Analysis
```

**Diagram sources**
- [client/src/pages/Login.tsx:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [client/src/pages/Dashboard.tsx:1-164](file://client/src/pages/Dashboard.tsx#L1-L164)
- [client/src/components/layout/Navbar.tsx:1-115](file://client/src/components/layout/Navbar.tsx#L1-L115)
- [client/src/context/AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [server/utils/matcher.js:1-216](file://server/utils/matcher.js#L1-L216)

## Detailed Component Analysis

### Authentication Flow (JWT + Protected Routes)
The authentication flow uses JWT tokens stored in localStorage and attached to requests via an Axios interceptor. ProtectedRoute enforces access control at the routing level, while the backend validates tokens via middleware.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login Page<br/>Login.tsx"
participant Ctx as "AuthContext<br/>AuthContext.tsx"
participant AX as "Axios Client<br/>api.ts"
participant S as "Express Server<br/>server.js"
participant R as "Auth Routes<br/>routes/auth.js"
participant MW as "JWT Middleware<br/>middleware/auth.js"
participant DB as "MongoDB<br/>models/User.js"
U->>L : "Submit credentials"
L->>Ctx : "login(email, password)"
Ctx->>AX : "POST /api/auth/login"
AX->>S : "HTTP Request"
S->>R : "Route handler"
R->>DB : "Find user + compare password"
DB-->>R : "User record"
R-->>AX : "{ token, user }"
AX-->>Ctx : "Response"
Ctx->>Ctx : "Persist token + user in localStorage"
Ctx-->>L : "Navigate to /dashboard"
Note over AX,MW : "Subsequent requests include Authorization : Bearer token"
```

**Diagram sources**
- [client/src/pages/Login.tsx:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [client/src/context/AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)

**Section sources**
- [client/src/pages/Login.tsx:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [client/src/context/AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)

### Protected Routes and AuthContext Coordination
ProtectedRoute checks the authentication state from AuthContext and either renders child components or redirects to the login page. AuthContext verifies the token on mount by calling /api/auth/me and synchronizes local storage with the current session.

```mermaid
flowchart TD
Start(["ProtectedRoute render"]) --> CheckLoading["Check isLoading"]
CheckLoading --> |True| Loading["Show spinner"]
CheckLoading --> |False| CheckUser["Check user presence"]
CheckUser --> |No user| Redirect["Redirect to /login"]
CheckUser --> |Has user| Render["Render children"]
Loading --> End(["Done"])
Redirect --> End
Render --> End
```

**Diagram sources**
- [client/src/components/ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [client/src/context/AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)

**Section sources**
- [client/src/components/ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [client/src/context/AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)

### Client-Server Communication Patterns
- Base URL: All client-side API calls target /api, enabling proxying to the backend server.
- Request Interceptor: Automatically attaches Authorization: Bearer <token> when present.
- Response Interceptor: On 401, clears token and redirects to /login.
- Route Mapping:
  - Authentication: POST /api/auth/register, POST /api/auth/login, GET /api/auth/me
  - Matching: POST /api/match/single, POST /api/match/multi, POST /api/match/ats, GET /api/match/history
- File Upload: Uses Multer with memory storage for PDFs; only PDFs are accepted.

**Section sources**
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)

### Data Flow Architecture
The matching pipeline extracts text from uploaded PDFs, computes keyword matches against the job description, generates scores per category, and persists the analysis under the authenticated user’s record.

```mermaid
sequenceDiagram
participant U as "User"
participant P as "Match Page<br/>Single/Multi/ATS"
participant AX as "Axios Client<br/>api.ts"
participant S as "Express Server<br/>server.js"
participant M as "Match Routes<br/>routes/match.js"
participant PDF as "PDF Parser<br/>utils/pdfParser.js"
participant ENG as "Matcher Engine<br/>utils/matcher.js"
participant DB as "Models<br/>models/Analysis.js"
U->>P : "Upload PDF(s) + Job Description"
P->>AX : "POST /api/match/*"
AX->>S : "HTTP Request"
S->>M : "Route handler"
M->>PDF : "extractTextFromPDF(buffer)"
PDF-->>M : "Text content"
M->>ENG : "analyzeMatch(text, jobDescription)"
ENG-->>M : "{score, keywords, suggestions, categoryScores}"
M->>DB : "Create Analysis record"
DB-->>M : "Saved analysis"
M-->>AX : "{analysisId, fileName, ...result}"
AX-->>P : "Response"
P-->>U : "Display results"
```

**Diagram sources**
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [server/utils/matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

**Section sources**
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [server/utils/matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### MVC Pattern Implementation
- Model: Mongoose models define schema and lifecycle hooks for User and Analysis.
- View: React components render UI and orchestrate user interactions.
- Controller: Express route handlers implement controller logic for authentication and matching, delegating to utilities and models.

```mermaid
classDiagram
class UserModel {
+name : string
+email : string
+password : string
+timestamps
+comparePassword(candidate)
}
class AnalysisModel {
+user : ObjectId
+type : enum
+jobTitle : string
+jobDescription : string
+resumes : array
+timestamps
}
class AuthRoutes {
+POST /auth/register
+POST /auth/login
+GET /auth/me
}
class MatchRoutes {
+POST /match/single
+POST /match/multi
+POST /match/ats
+GET /match/history
}
AuthRoutes --> UserModel : "reads/writes"
MatchRoutes --> UserModel : "references"
MatchRoutes --> AnalysisModel : "creates"
```

**Diagram sources**
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)

**Section sources**
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)

## Dependency Analysis
External dependencies include Express, Mongoose, bcrypt, jsonwebtoken, multer, and pdf-parse. These enable REST APIs, database connectivity, authentication, file uploads, and PDF parsing.

```mermaid
graph TB
D_Expr["express"]
D_Mongo["mongoose"]
D_Bcrypt["bcryptjs"]
D_JWT["jsonwebtoken"]
D_Multer["multer"]
D_PDF["pdf-parse"]
Pkg["package.json"] --> D_Expr
Pkg --> D_Mongo
Pkg --> D_Bcrypt
Pkg --> D_JWT
Pkg --> D_Multer
Pkg --> D_PDF
```

**Diagram sources**
- [package.json:1-16](file://package.json#L1-L16)

**Section sources**
- [package.json:1-16](file://package.json#L1-L16)

## Performance Considerations
- PDF Parsing: Parsing large PDFs can be CPU-intensive; consider streaming or worker threads if scaling.
- Token Verification: Keep JWT_SECRET secure and rotate periodically; avoid long-lived tokens unnecessarily.
- Database Queries: Limit history fetches and paginate results if history grows large.
- File Upload Limits: Enforce reasonable file sizes and counts to prevent abuse.
- Caching: Consider caching repeated keyword extraction results for identical job descriptions.

## Troubleshooting Guide
- Authentication Issues:
  - 401 responses trigger automatic logout and redirect to /login via the response interceptor.
  - Verify Authorization header presence and token validity in the backend middleware.
- PDF Upload Problems:
  - Only PDFs are accepted; ensure the client sends application/pdf and respects file size limits.
  - If text extraction fails, confirm the PDF is not image-based or corrupted.
- Database Connectivity:
  - Confirm MONGO_URI is set; the server exits on connection failure.
- Route Access:
  - Protected routes redirect unauthenticated users to /login; ensure AuthContext is wrapped around the app.

**Section sources**
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)

## Conclusion
The Resume Matcher system cleanly separates concerns between a React frontend and an Express backend, with JWT-based authentication and protected routes ensuring secure access. The matching pipeline integrates PDF parsing and keyword analysis, persisting results to MongoDB. Clear component boundaries, centralized authentication state, and robust middleware provide a maintainable foundation for future enhancements.