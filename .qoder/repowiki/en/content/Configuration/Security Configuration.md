# Security Configuration

<cite>
**Referenced Files in This Document**
- [server.js](file://server/server.js)
- [auth.js](file://server/middleware/auth.js)
- [auth-routes.js](file://server/routes/auth.js)
- [match-routes.js](file://server/routes/match.js)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [api.ts](file://client/src/lib/api.ts)
- [User.js](file://server/models/User.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [package.json](file://server/package.json)
- [package.json](file://client/package.json)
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
This document provides comprehensive security configuration guidance for the Resume Matcher application. It focuses on authentication middleware, CORS setup, JWT token configuration, role-based access control, protected route enforcement, security headers, rate limiting, and protections against common vulnerabilities such as XSS and CSRF. The goal is to help operators deploy and operate the system securely in both development and production environments.

## Project Structure
The security posture spans both backend and frontend layers:
- Backend (Express server): Authentication middleware, JWT signing/verification, CORS policy, route protection, and error handling.
- Frontend (React client): Token persistence, Authorization header injection, protected routing, and session cleanup on 401 responses.

```mermaid
graph TB
subgraph "Client"
AC["AuthContext.tsx"]
PR["ProtectedRoute.tsx"]
AX["api.ts"]
end
subgraph "Server"
SVR["server.js"]
AUTHMW["middleware/auth.js"]
AUTHROUTES["routes/auth.js"]
MATCHROUTES["routes/match.js"]
USERMODEL["models/User.js"]
end
AC --> AX
PR --> AC
AX --> SVR
SVR --> AUTHROUTES
SVR --> MATCHROUTES
AUTHROUTES --> AUTHMW
MATCHROUTES --> AUTHMW
AUTHROUTES --> USERMODEL
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [User.js:1-38](file://server/models/User.js#L1-L38)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [package.json:1-20](file://server/package.json#L1-L20)
- [package.json:1-35](file://client/package.json#L1-L35)

## Core Components
- Authentication middleware: Validates Authorization header, verifies JWT signature, and attaches user identity to requests.
- JWT configuration: Secret key sourcing, token expiration, and token issuance during registration/login.
- CORS policy: Global CORS enabled with default settings.
- Protected routes: Route guards enforced via middleware applied to sensitive endpoints.
- Frontend token management: Persists tokens, injects Authorization header, and clears session on 401.
- Password hashing: Secure password hashing with bcrypt and schema-level protections.

**Section sources**
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth-routes.js:28](file://server/routes/auth.js#L28)
- [auth-routes.js:59](file://server/routes/auth.js#L59)
- [server.js:14](file://server/server.js#L14)
- [match-routes.js:3](file://server/routes/match.js#L3)
- [AuthContext.tsx:23](file://client/src/context/AuthContext.tsx#L23)
- [api.ts:8-14](file://client/src/lib/api.ts#L8-L14)
- [User.js:26-35](file://server/models/User.js#L26-L35)

## Architecture Overview
The authentication flow integrates client-side token management with server-side middleware and route protection.

```mermaid
sequenceDiagram
participant C as "Client"
participant API as "API Layer"
participant AUTH as "Auth Middleware"
participant ROUTE as "Protected Route"
participant DB as "User Model"
C->>API : "POST /api/auth/login" with credentials
API->>DB : "Find user by email"
DB-->>API : "User record"
API->>API : "Compare passwords"
API->>API : "Sign JWT (expiresIn)"
API-->>C : "{ token, user }"
C->>API : "Subsequent requests with Authorization : Bearer <token>"
API->>AUTH : "Verify token"
AUTH->>AUTH : "Validate signature"
AUTH-->>API : "Attach req.userId"
API->>ROUTE : "Execute handler"
ROUTE-->>C : "Response"
```

**Diagram sources**
- [auth-routes.js:40-69](file://server/routes/auth.js#L40-L69)
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [match-routes.js:22-64](file://server/routes/match.js#L22-L64)
- [User.js:33-35](file://server/models/User.js#L33-L35)

## Detailed Component Analysis

### Authentication Middleware
- Purpose: Extracts Bearer token from Authorization header, verifies JWT signature using the configured secret, and attaches user ID to the request.
- Behavior: Returns 401 for missing/expired/invalid tokens; otherwise proceeds to next handler.
- Secret management: Reads secret from environment variable; falls back to a development default if not set.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckHeader["Check Authorization header"]
CheckHeader --> HasBearer{"Has 'Bearer ' prefix?"}
HasBearer --> |No| Unauthorized["401 Authentication required"]
HasBearer --> |Yes| ExtractToken["Extract token"]
ExtractToken --> Verify["jwt.verify(token, secret)"]
Verify --> Verified{"Signature valid?"}
Verified --> |No| InvalidToken["401 Invalid or expired token"]
Verified --> |Yes| Attach["Attach req.userId"]
Attach --> Next["Call next()"]
Unauthorized --> End(["Exit"])
InvalidToken --> End
Next --> End
```

**Diagram sources**
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)

**Section sources**
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

### JWT Token Configuration
- Secret key management: Uses environment variable; default fallback present in middleware.
- Token expiration: Tokens expire after 7 days during registration and login.
- Issuance: Tokens are signed with user ID and returned to clients upon successful auth.

Recommendations:
- Enforce environment-driven secrets in production.
- Consider separate secrets for dev/stage/prod.
- Implement refresh token rotation and short-lived access tokens with a secure refresh endpoint.

**Section sources**
- [auth-routes.js:28](file://server/routes/auth.js#L28)
- [auth-routes.js:59](file://server/routes/auth.js#L59)
- [auth.js:3](file://server/middleware/auth.js#L3)

### Protected Route Configuration
- Middleware application: All sensitive match endpoints apply the auth middleware.
- Route coverage: Single match, multi-resume comparison, ATS simulation, and history retrieval require authentication.

```mermaid
graph LR
AUTH["Auth Middleware"] --> SINGLE["POST /api/match/single"]
AUTH --> MULTI["POST /api/match/multi"]
AUTH --> ATS["POST /api/match/ats"]
AUTH --> HISTORY["GET /api/match/history"]
```

**Diagram sources**
- [match-routes.js:3](file://server/routes/match.js#L3)
- [match-routes.js:22-192](file://server/routes/match.js#L22-L192)

**Section sources**
- [match-routes.js:22-192](file://server/routes/match.js#L22-L192)

### Role-Based Access Control (RBAC)
Current implementation does not enforce roles. To add RBAC:
- Extend user model with role field.
- Add role checks in middleware or route handlers.
- Gate sensitive administrative endpoints behind role assertions.

[No sources needed since this section provides general guidance]

### CORS Setup
- Global CORS: Enabled with default settings across all routes.
- Recommendations:
  - Configure allowed origins per environment (development vs production).
  - Set credentials policy and exposed headers appropriately.
  - Lock down methods and headers to minimal required sets.

**Section sources**
- [server.js:14](file://server/server.js#L14)

### Frontend Security Controls
- Token persistence: Stores JWT in local storage; clears on 401.
- Authorization header injection: Automatically adds Bearer token to outgoing requests.
- Protected routing: Redirects unauthenticated users to login.

```mermaid
sequenceDiagram
participant C as "Client"
participant CTX as "AuthContext"
participant AX as "Axios Interceptor"
participant API as "API Server"
C->>CTX : "login() / register()"
CTX-->>C : "Persist token in localStorage"
AX->>AX : "Inject Authorization : Bearer token"
AX->>API : "Authenticated request"
API-->>AX : "401 Unauthorized"
AX->>CTX : "Clear localStorage and redirect"
```

**Diagram sources**
- [AuthContext.tsx:47-68](file://client/src/context/AuthContext.tsx#L47-L68)
- [api.ts:8-26](file://client/src/lib/api.ts#L8-L26)

**Section sources**
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [ProtectedRoute.tsx:1-21](file://client/src/components/ProtectedRoute.tsx#L1-L21)

### Security Headers and Rate Limiting
- Security headers: Not currently configured in the server.
- Rate limiting: Not currently configured in the server.
- Recommendations:
  - Add helmet or equivalent for CSP, HSTS, X-Frame-Options, etc.
  - Introduce rate limiting for auth endpoints and global limits.
  - Consider adding CSRF protection for form submissions if HTML forms are used.

[No sources needed since this section provides general guidance]

### Protection Against Common Vulnerabilities
- XSS:
  - Sanitize user inputs and avoid innerHTML.
  - Use Content Security Policy headers.
  - Avoid storing secrets in browser local storage; consider HttpOnly cookies for tokens if feasible.
- CSRF:
  - Implement CSRF tokens for state-changing form submissions.
  - Enforce SameSite cookies and Origin/Header checks for APIs.
- Token exposure:
  - Prefer HttpOnly cookies for tokens in production.
  - Rotate secrets regularly and invalidate compromised tokens.

[No sources needed since this section provides general guidance]

## Dependency Analysis
Security-relevant dependencies and their roles:
- jsonwebtoken: JWT signing and verification.
- bcryptjs: Password hashing and comparison.
- cors: Cross-origin resource sharing policy.
- dotenv: Environment variable loading for secrets.

```mermaid
graph TB
SJW["jsonwebtoken"] --> AUTHMW["Auth Middleware"]
SJW --> AUTHROUTES["Auth Routes"]
BC["bcryptjs"] --> USERMODEL["User Model"]
CORS["cors"] --> SVR["Server"]
DOT["dotenv"] --> AUTHMW
DOT --> AUTHROUTES
```

**Diagram sources**
- [package.json:9-17](file://server/package.json#L9-L17)
- [auth.js:1](file://server/middleware/auth.js#L1)
- [auth-routes.js:2](file://server/routes/auth.js#L2)
- [User.js:2](file://server/models/User.js#L2)
- [server.js:2](file://server/server.js#L2)

**Section sources**
- [package.json:1-20](file://server/package.json#L1-L20)
- [package.json:1-35](file://client/package.json#L1-L35)

## Performance Considerations
- JWT verification overhead is minimal but occurs on every protected request; ensure adequate CPU resources.
- Multer memory storage is used for PDF uploads; consider disk-based storage for very large files to reduce memory pressure.
- PDF parsing errors are handled gracefully; ensure logging and monitoring are in place.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- 401 Authentication required:
  - Ensure Authorization header is present and starts with "Bearer ".
- Invalid or expired token:
  - Regenerate token via login/register; verify JWT_SECRET consistency.
- Invalid credentials:
  - Confirm email/password correctness; check password hashing pipeline.
- PDF parsing failures:
  - Ensure uploaded files are valid PDFs; verify text extraction succeeds.

**Section sources**
- [auth.js:8-18](file://server/middleware/auth.js#L8-L18)
- [auth-routes.js:45-57](file://server/routes/auth.js#L45-L57)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)

## Conclusion
The current implementation establishes a functional JWT-based authentication flow with middleware protection for sensitive routes and basic CORS policy. To harden the system for production, adopt environment-driven secrets, introduce security headers and rate limiting, implement CSRF protections, and consider role-based access control. These steps will significantly improve resilience against common attack vectors while maintaining a clean separation of concerns between client and server security layers.

## Appendices

### Environment Variables and Secrets
- JWT_SECRET: Used by both auth middleware and routes for signing/verifying tokens.
- Recommended practice: Generate a strong, random secret per environment and rotate periodically.

**Section sources**
- [auth.js:3](file://server/middleware/auth.js#L3)
- [auth-routes.js:28](file://server/routes/auth.js#L28)
- [auth-routes.js:59](file://server/routes/auth.js#L59)