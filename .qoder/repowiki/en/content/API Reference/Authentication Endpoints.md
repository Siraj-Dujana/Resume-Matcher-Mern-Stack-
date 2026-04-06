# Authentication Endpoints

<cite>
**Referenced Files in This Document**
- [server.js](file://server/server.js)
- [auth.js](file://server/routes/auth.js)
- [auth-middleware.js](file://server/middleware/auth.js)
- [user-model.js](file://server/models/User.js)
- [api-client.js](file://client/src/lib/api.ts)
- [auth-context.js](file://client/src/context/AuthContext.tsx)
- [login-page.js](file://client/src/pages/Login.tsx)
- [register-page.js](file://client/src/pages/Register.tsx)
- [match-routes.js](file://server/routes/match.js)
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
This document provides comprehensive API documentation for the authentication endpoints in the Resume Matcher application. It covers the registration, login, and profile retrieval endpoints, along with the authentication middleware, JWT token structure, expiration policy, and security considerations. The documentation includes request/response schemas, validation rules, error handling, and practical usage examples for both backend and frontend integration.

## Project Structure
The authentication system spans the server-side Express application and the client-side React application. The server exposes authentication routes under `/api/auth`, while the client integrates with these endpoints through a shared API client and an authentication context.

```mermaid
graph TB
subgraph "Client Application"
LoginPage["Login Page<br/>client/src/pages/Login.tsx"]
RegisterPage["Register Page<br/>client/src/pages/Register.tsx"]
AuthContext["Auth Context<br/>client/src/context/AuthContext.tsx"]
ApiClient["API Client<br/>client/src/lib/api.ts"]
end
subgraph "Server Application"
Server["Express Server<br/>server/server.js"]
AuthRoutes["Auth Routes<br/>server/routes/auth.js"]
AuthMiddleware["Auth Middleware<br/>server/middleware/auth.js"]
UserModel["User Model<br/>server/models/User.js"]
MatchRoutes["Match Routes<br/>server/routes/match.js"]
end
LoginPage --> AuthContext
RegisterPage --> AuthContext
AuthContext --> ApiClient
ApiClient --> Server
Server --> AuthRoutes
AuthRoutes --> UserModel
AuthRoutes --> AuthMiddleware
MatchRoutes --> AuthMiddleware
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)
- [user-model.js:1-38](file://server/models/User.js#L1-L38)
- [api-client.js:1-29](file://client/src/lib/api.ts#L1-L29)
- [auth-context.js:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [login-page.js:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [register-page.js:1-113](file://client/src/pages/Register.tsx#L1-L113)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)
- [user-model.js:1-38](file://server/models/User.js#L1-L38)
- [api-client.js:1-29](file://client/src/lib/api.ts#L1-L29)
- [auth-context.js:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [login-page.js:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [register-page.js:1-113](file://client/src/pages/Register.tsx#L1-L113)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)

## Core Components
- Authentication Routes: Expose endpoints for user registration, login, and profile retrieval.
- Authentication Middleware: Validates Bearer tokens and attaches user ID to requests.
- User Model: Defines user schema, password hashing, and password comparison.
- API Client: Centralized HTTP client with automatic Authorization header injection and 401 handling.
- Authentication Context: Manages token persistence, user state, and session lifecycle.

**Section sources**
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)
- [user-model.js:1-38](file://server/models/User.js#L1-L38)
- [api-client.js:1-29](file://client/src/lib/api.ts#L1-L29)
- [auth-context.js:1-82](file://client/src/context/AuthContext.tsx#L1-L82)

## Architecture Overview
The authentication flow follows a standard JWT-based pattern:
- Registration validates input, checks for duplicate emails, hashes the password, creates a user, and issues a signed JWT.
- Login verifies credentials against stored hash, generates a JWT upon success, and returns user data.
- Profile retrieval requires a valid Bearer token, decodes the token, and returns user information.
- The client automatically attaches the Authorization header and handles 401 responses by clearing local storage and redirecting to login.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant API as "Auth Routes"
participant DB as "User Model"
participant JWT as "JWT Library"
Client->>API : POST /api/auth/register
API->>API : Validate request body
API->>DB : Check email uniqueness
DB-->>API : Unique or existing user
API->>DB : Create user with hashed password
DB-->>API : New user saved
API->>JWT : Sign token with userId
JWT-->>API : Signed token
API-->>Client : {token, user}
Client->>API : POST /api/auth/login
API->>DB : Find user by email
DB-->>API : User or null
API->>DB : Compare password hash
DB-->>API : Match or no match
API->>JWT : Sign token with userId
JWT-->>API : Signed token
API-->>Client : {token, user}
Client->>API : GET /api/auth/me
API->>JWT : Verify token
JWT-->>API : Decoded payload
API->>DB : Find user by decoded userId
DB-->>API : User or null
API-->>Client : {user}
```

**Diagram sources**
- [auth.js:8-91](file://server/routes/auth.js#L8-L91)
- [user-model.js:26-35](file://server/models/User.js#L26-L35)

## Detailed Component Analysis

### POST /api/auth/register
- Purpose: Create a new user account.
- Request Body Schema:
  - name: string, required, trimmed, max length 100
  - email: string, required, unique, lowercase, trimmed
  - password: string, required, min length 6
- Validation Rules:
  - All fields required.
  - Password minimum length 6 characters.
  - Email uniqueness enforced at database level.
- Success Response (201 Created):
  - token: string (JWT)
  - user: object containing id, name, email
- Error Responses:
  - 400 Bad Request: Missing fields, invalid password length, duplicate email.
  - 500 Internal Server Error: General server error.

```mermaid
flowchart TD
Start(["POST /api/auth/register"]) --> Validate["Validate request body"]
Validate --> FieldsOK{"All fields present?"}
FieldsOK --> |No| Return400A["Return 400: All fields required"]
FieldsOK --> |Yes| CheckPassword["Check password length >= 6"]
CheckPassword --> PassOK{"Password valid?"}
PassOK --> |No| Return400B["Return 400: Password must be at least 6 characters"]
PassOK --> |Yes| CheckEmail["Check email uniqueness"]
CheckEmail --> Exists{"Email exists?"}
Exists --> |Yes| Return400C["Return 400: Email already registered"]
Exists --> |No| CreateUser["Create user with hashed password"]
CreateUser --> SignToken["Sign JWT with userId"]
SignToken --> Return201["Return 201 with token and user"]
```

**Diagram sources**
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [user-model.js:26-35](file://server/models/User.js#L26-L35)

**Section sources**
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [user-model.js:4-24](file://server/models/User.js#L4-L24)

### POST /api/auth/login
- Purpose: Authenticate an existing user and issue a JWT.
- Request Body Schema:
  - email: string, required
  - password: string, required
- Credential Validation Logic:
  - Find user by email.
  - Compare provided password with stored hash.
  - Reject if user not found or password mismatch.
- Success Response (200 OK):
  - token: string (JWT)
  - user: object containing id, name, email
- Error Responses:
  - 400 Bad Request: Missing email or password.
  - 401 Unauthorized: Invalid credentials.
  - 500 Internal Server Error: General server error.

```mermaid
flowchart TD
Start(["POST /api/auth/login"]) --> Validate["Validate request body"]
Validate --> FieldsOK{"Email and password present?"}
FieldsOK --> |No| Return400["Return 400: Email and password are required"]
FieldsOK --> |Yes| FindUser["Find user by email"]
FindUser --> Found{"User found?"}
Found --> |No| Return401A["Return 401: Invalid credentials"]
Found --> |Yes| Compare["Compare password hash"]
Compare --> Match{"Password matches?"}
Match --> |No| Return401B["Return 401: Invalid credentials"]
Match --> |Yes| SignToken["Sign JWT with userId"]
SignToken --> Return200["Return 200 with token and user"]
```

**Diagram sources**
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [user-model.js:33-35](file://server/models/User.js#L33-L35)

**Section sources**
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [user-model.js:33-35](file://server/models/User.js#L33-L35)

### GET /api/auth/me
- Purpose: Retrieve the authenticated user's profile.
- Authentication Header:
  - Authorization: Bearer <token>
- Token Validation Process:
  - Extract token from Authorization header.
  - Verify JWT signature and decode payload.
  - Lookup user by decoded userId.
- Success Response (200 OK):
  - user: object containing id, name, email
- Error Responses:
  - 401 Unauthorized: Missing or invalid Bearer token.
  - 404 Not Found: User associated with token does not exist.
  - 401 Unauthorized: Invalid token.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant API as "GET /api/auth/me"
participant JWT as "JWT Library"
participant DB as "User Model"
Client->>API : GET /api/auth/me
API->>API : Extract Authorization header
API->>API : Split token from "Bearer "
API->>JWT : Verify token
JWT-->>API : Decoded payload {userId}
API->>DB : Find user by userId
DB-->>API : User or null
API-->>Client : {user} or error
```

**Diagram sources**
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)

**Section sources**
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)

### Authentication Middleware Implementation
- Purpose: Protect routes requiring authenticated users.
- Behavior:
  - Extracts Bearer token from Authorization header.
  - Verifies JWT signature.
  - Attaches decoded userId to request object.
  - Continues to next handler on success.
- Error Handling:
  - 401 Unauthorized for missing/expired/invalid tokens.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckHeader["Check Authorization header"]
CheckHeader --> HasBearer{"Has 'Bearer ' prefix?"}
HasBearer --> |No| Return401A["Return 401: Authentication required"]
HasBearer --> |Yes| ExtractToken["Extract token"]
ExtractToken --> Verify["Verify JWT signature"]
Verify --> Verified{"Verified?"}
Verified --> |No| Return401B["Return 401: Invalid or expired token"]
Verified --> |Yes| AttachUser["Attach decoded.userId to req"]
AttachUser --> Next["Call next()"]
```

**Diagram sources**
- [auth-middleware.js:5-19](file://server/middleware/auth.js#L5-L19)

**Section sources**
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)

### JWT Token Structure and Expiration Policy
- Token Payload: Contains userId claim.
- Signature Algorithm: HS256 (default for the library).
- Expiration: 7 days.
- Secret: Environment variable JWT_SECRET or fallback development key.

Security considerations:
- Store JWT_SECRET securely in production.
- Use HTTPS to prevent token interception.
- Consider refresh tokens for long-lived sessions.
- Implement token blacklisting for logout scenarios.

**Section sources**
- [auth.js:28](file://server/routes/auth.js#L28)
- [auth.js:59](file://server/routes/auth.js#L59)
- [auth.js:80](file://server/routes/auth.js#L80)
- [auth-middleware.js:3](file://server/middleware/auth.js#L3)

### Frontend Integration
- API Client:
  - Automatically adds Authorization header when token exists.
  - Handles 401 responses by removing token and redirecting to login.
- Authentication Context:
  - Stores token and user in localStorage.
  - On app load, verifies token via GET /api/auth/me.
  - Provides login, register, and logout functions.
- Login and Registration Pages:
  - Capture form inputs and call AuthContext methods.
  - Display validation errors and handle submission states.

```mermaid
sequenceDiagram
participant Page as "Login/Register Page"
participant Ctx as "Auth Context"
participant API as "API Client"
participant Server as "Auth Routes"
Page->>Ctx : login(email, password)
Ctx->>API : POST /auth/login
API->>Server : Send credentials
Server-->>API : {token, user}
API-->>Ctx : Response
Ctx->>Ctx : Save token and user in localStorage
Ctx-->>Page : Success
Page->>Ctx : register(name, email, password)
Ctx->>API : POST /auth/register
API->>Server : Send registration data
Server-->>API : {token, user}
API-->>Ctx : Response
Ctx->>Ctx : Save token and user in localStorage
Ctx-->>Page : Success
```

**Diagram sources**
- [login-page.js:18-31](file://client/src/pages/Login.tsx#L18-L31)
- [register-page.js:19-36](file://client/src/pages/Register.tsx#L19-L36)
- [auth-context.js:47-61](file://client/src/context/AuthContext.tsx#L47-L61)
- [api-client.js:8-14](file://client/src/lib/api.ts#L8-L14)

**Section sources**
- [api-client.js:1-29](file://client/src/lib/api.ts#L1-L29)
- [auth-context.js:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [login-page.js:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [register-page.js:1-113](file://client/src/pages/Register.tsx#L1-L113)

## Dependency Analysis
- Route Dependencies:
  - Auth routes depend on User model for persistence and JWT for token signing.
  - Match routes depend on auth middleware for protected endpoints.
- Client Dependencies:
  - Auth context depends on API client for HTTP communication.
  - API client depends on axios and localStorage for token management.

```mermaid
graph TB
AuthRoutes["Auth Routes"] --> UserModel["User Model"]
AuthRoutes --> JWT["JWT Library"]
MatchRoutes["Match Routes"] --> AuthMiddleware["Auth Middleware"]
AuthContext["Auth Context"] --> APIClient["API Client"]
APIClient --> Axios["Axios"]
APIClient --> LocalStorage["localStorage"]
```

**Diagram sources**
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [user-model.js:1-38](file://server/models/User.js#L1-L38)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [auth-context.js:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api-client.js:1-29](file://client/src/lib/api.ts#L1-L29)

**Section sources**
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [user-model.js:1-38](file://server/models/User.js#L1-L38)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [auth-context.js:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api-client.js:1-29](file://client/src/lib/api.ts#L1-L29)

## Performance Considerations
- Password Hashing Cost: Bcrypt cost is set to 12, balancing security and performance.
- Token Expiration: 7-day expiry reduces token lifetime risk; consider shorter expirations for higher security.
- Database Indexes: Ensure email field is indexed for efficient lookups during login and registration.
- Middleware Overhead: JWT verification is lightweight; keep middleware minimal to avoid latency.

## Troubleshooting Guide
Common Issues and Resolutions:
- Missing Authorization Header:
  - Symptom: 401 Unauthorized on protected routes.
  - Resolution: Ensure Authorization header with Bearer token is sent.
- Invalid or Expired Token:
  - Symptom: 401 Unauthorized on GET /api/auth/me.
  - Resolution: Re-authenticate to obtain a new token; verify JWT_SECRET is configured.
- Duplicate Email Registration:
  - Symptom: 400 Bad Request indicating email already registered.
  - Resolution: Use a different email address or log in with existing credentials.
- Weak Password:
  - Symptom: 400 Bad Request for password less than 6 characters.
  - Resolution: Provide a password meeting the minimum length requirement.
- Database Connectivity:
  - Symptom: 500 Internal Server Error during registration/login.
  - Resolution: Verify MongoDB connection string and network connectivity.

**Section sources**
- [auth.js:13-24](file://server/routes/auth.js#L13-L24)
- [auth.js:45-57](file://server/routes/auth.js#L45-L57)
- [auth.js:75-89](file://server/routes/auth.js#L75-L89)
- [auth-middleware.js:8-18](file://server/middleware/auth.js#L8-L18)
- [user-model.js:18-23](file://server/models/User.js#L18-L23)

## Conclusion
The Resume Matcher application implements a robust authentication system with clear separation of concerns between server-side routes, middleware, and client-side integration. The endpoints follow REST conventions, enforce validation rules, and provide structured responses and errors. The JWT-based approach ensures secure session management, while the client-side context and API client streamline user experience and error handling. For production deployment, ensure secure configuration of JWT_SECRET, enable HTTPS, and consider additional security measures such as refresh tokens and rate limiting.