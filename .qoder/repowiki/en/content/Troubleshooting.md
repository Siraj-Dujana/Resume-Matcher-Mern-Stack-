# Troubleshooting

<cite>
**Referenced Files in This Document**
- [server.js](file://server/server.js)
- [db.js](file://server/config/db.js)
- [auth.js](file://server/middleware/auth.js)
- [auth-routes.js](file://server/routes/auth.js)
- [match-routes.js](file://server/routes/match.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [matcher.js](file://server/utils/matcher.js)
- [User.js](file://server/models/User.js)
- [Analysis.js](file://server/models/Analysis.js)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [api.ts](file://client/src/lib/api.ts)
- [Login.tsx](file://client/src/pages/Login.tsx)
- [Register.tsx](file://client/src/pages/Register.tsx)
- [FileUpload.tsx](file://client/src/components/FileUpload.tsx)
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
10. [Appendices](#appendices)

## Introduction
This document provides a comprehensive troubleshooting guide for the Resume Matcher application. It focuses on diagnosing and resolving common issues in development and production environments, including authentication problems (JWT token errors, login failures, session management), file upload and PDF processing errors (format validation, size limits, parsing failures), database connectivity and query performance issues, and data consistency concerns. It also covers debugging strategies for API endpoints, frontend component rendering, and build process failures, along with logging configuration, error monitoring setup, and diagnostic tools.

## Project Structure
The application follows a split architecture:
- Backend (Node.js/Express): Handles authentication, matching, PDF parsing, and database operations.
- Frontend (React/Vite): Manages user authentication, file uploads, and UI rendering.
- Shared environment: Uses environment variables for secrets and service URIs.

```mermaid
graph TB
subgraph "Client"
A["AuthContext.tsx"]
B["api.ts"]
C["Login.tsx"]
D["Register.tsx"]
E["FileUpload.tsx"]
end
subgraph "Server"
S["server.js"]
M1["middleware/auth.js"]
R1["routes/auth.js"]
R2["routes/match.js"]
U1["utils/pdfParser.js"]
U2["utils/matcher.js"]
MD1["models/User.js"]
MD2["models/Analysis.js"]
CFG["config/db.js"]
end
A --> B
C --> A
D --> A
E --> R2
B --> R1
B --> R2
R1 --> MD1
R2 --> MD2
R2 --> U1
R2 --> U2
S --> R1
S --> R2
S --> CFG
M1 --> R1
M1 --> R2
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [Login.tsx:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [Register.tsx:1-113](file://client/src/pages/Register.tsx#L1-L113)
- [FileUpload.tsx:1-93](file://client/src/components/FileUpload.tsx#L1-L93)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [package.json:1-16](file://package.json#L1-L16)

## Core Components
- Authentication flow: JWT-based, with protected routes and client-side token persistence.
- File upload pipeline: Multer memory storage with PDF validation and size limits; PDF parsing via pdf-parse; matching engine computes keyword and category scores.
- Database: MongoDB via Mongoose; User and Analysis collections with pre-save hashing and indexing-friendly queries.
- Frontend: Axios-based API client with interceptors for token injection and automatic logout on 401; React components for login, registration, and file upload.

**Section sources**
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

## Architecture Overview
End-to-end flow for authentication and PDF matching:

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Client as "React Client"
participant API as "Express Server"
participant AuthMW as "Auth Middleware"
participant AuthR as "Auth Routes"
participant MatchR as "Match Routes"
participant PDFU as "PDF Parser"
participant DB as "MongoDB"
Browser->>Client : "Open app"
Client->>API : "POST /api/auth/login"
API->>AuthR : "Dispatch"
AuthR->>DB : "Find user by email"
DB-->>AuthR : "User record"
AuthR->>AuthR : "Compare password"
AuthR->>API : "Sign JWT"
API-->>Client : "{token,user}"
Client->>API : "Protected request with Authorization : Bearer"
API->>AuthMW : "Verify token"
AuthMW->>DB : "Lookup user by ID"
DB-->>AuthMW : "User"
AuthMW-->>API : "Attach req.userId"
Client->>API : "POST /api/match/single (multipart)"
API->>MatchR : "Dispatch"
MatchR->>PDFU : "Parse PDF buffer"
PDFU-->>MatchR : "Text"
MatchR->>MatchR : "analyzeMatch()"
MatchR->>DB : "Save Analysis"
DB-->>MatchR : "Saved Analysis"
MatchR-->>Client : "Results"
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

## Detailed Component Analysis

### Authentication Troubleshooting
Common issues:
- Missing or malformed Authorization header.
- Invalid/expired JWT token.
- Token mismatch between client and server.
- Password hashing and verification mismatches.

Diagnostics:
- Verify Authorization header format and presence on protected routes.
- Confirm JWT_SECRET consistency across client and server.
- Check client-side token persistence and interceptor behavior.
- Validate password hashing lifecycle and field selection for password comparison.

```mermaid
flowchart TD
Start(["Auth Request"]) --> CheckHeader["Check Authorization header"]
CheckHeader --> HeaderOK{"Has 'Bearer ' prefix?"}
HeaderOK -- "No" --> Err401a["401 Authentication required"]
HeaderOK -- "Yes" --> Extract["Extract token"]
Extract --> Verify["jwt.verify(token, JWT_SECRET)"]
Verify --> Verified{"Valid token?"}
Verified -- "No" --> Err401b["401 Invalid or expired token"]
Verified -- "Yes" --> Attach["Attach req.userId"]
Attach --> Next["Call next()"]
Err401a --> End(["Exit"])
Err401b --> End
Next --> End
```

**Diagram sources**
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth-routes.js:71-91](file://server/routes/auth.js#L71-L91)

**Section sources**
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [User.js:1-38](file://server/models/User.js#L1-L38)

### File Upload and PDF Processing Troubleshooting
Common issues:
- Non-PDF files rejected by multer filter.
- Exceeded file size limit (5 MB).
- Empty or image-based PDFs causing empty text extraction.
- PDF parsing exceptions.

Diagnostics:
- Confirm client-side accept filter and maxFiles configuration.
- Validate server multer limits and fileFilter.
- Inspect PDF parser error handling and thrown messages.
- Ensure job description presence and proper multipart payload.

```mermaid
flowchart TD
Start(["Upload Request"]) --> Validate["Validate req.file and jobDescription"]
Validate --> Valid{"Both present?"}
Valid -- "No" --> Err400a["400 Missing fields"]
Valid -- "Yes" --> Parse["extractTextFromPDF(buffer)"]
Parse --> Parsed{"Text extracted?"}
Parsed -- "No" --> Err400b["400 Could not extract text"]
Parsed -- "Yes" --> Analyze["analyzeMatch(resumeText, jobDesc)"]
Analyze --> Save["Save Analysis to DB"]
Save --> Done(["200 OK"])
Err400a --> End(["Exit"])
Err400b --> End
Done --> End
```

**Diagram sources**
- [match-routes.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)

**Section sources**
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [FileUpload.tsx:1-93](file://client/src/components/FileUpload.tsx#L1-L93)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

### Database Connectivity and Consistency Troubleshooting
Common issues:
- MongoDB connection failure at startup.
- Duplicate key errors on user creation.
- Slow queries on history endpoint.
- Data integrity issues in Analysis documents.

Diagnostics:
- Review connection logs and exit behavior on failure.
- Check unique constraints and validation rules on User.
- Monitor query plans and indexes for history aggregation.
- Validate embedded array sizes and capped text truncation.

```mermaid
flowchart TD
Start(["Server Start"]) --> Connect["connectDB()"]
Connect --> Connected{"Connected?"}
Connected -- "No" --> Fatal["Log error and exit(1)"]
Connected -- "Yes" --> Listen["Listen on PORT"]
Listen --> Ready(["Server ready"])
subgraph "Auth/Register"
UCreate["User.create()"]
UCreate --> Unique{"Duplicate email?"}
Unique -- "Yes" --> Err400u["400 Email already registered"]
Unique -- "No" --> JWT["Sign JWT"]
end
subgraph "Match History"
Hist["Analysis.find({user}) sort(-createdAt) limit(20)"]
Hist --> Slow{"Slow?"}
Slow -- "Yes" --> Index["Add indexes on user+createdAt"]
Slow -- "No" --> OK["OK"]
end
```

**Diagram sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth-routes.js:8-38](file://server/routes/auth.js#L8-L38)
- [match-routes.js:179-192](file://server/routes/match.js#L179-L192)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### Frontend Rendering and API Debugging
Common issues:
- 401 responses leading to automatic logout.
- Missing error messages in login/register forms.
- File upload UI not reflecting accepted formats or limits.

Diagnostics:
- Inspect Axios interceptors for request token injection and 401 handling.
- Verify form submission handlers and error propagation.
- Confirm client-side validation matches backend constraints.

```mermaid
sequenceDiagram
participant Form as "Login/Register Page"
participant Ctx as "AuthContext"
participant API as "Axios api"
participant Srv as "Server"
Form->>Ctx : "login(email,password)"
Ctx->>API : "POST /api/auth/login"
API->>Srv : "HTTP request"
Srv-->>API : "Response {token,user}"
API-->>Ctx : "Success"
Ctx-->>Form : "Set token and user"
Note over API,Srv : "On 401, interceptor removes token and redirects to /login"
```

**Diagram sources**
- [Login.tsx:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [Register.tsx:1-113](file://client/src/pages/Register.tsx#L1-L113)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

**Section sources**
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [Login.tsx:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [Register.tsx:1-113](file://client/src/pages/Register.tsx#L1-L113)

## Dependency Analysis
External libraries and their roles:
- Express: Web framework and routing.
- Mongoose: ODM for MongoDB.
- jsonwebtoken: JWT signing/verification.
- bcryptjs: Password hashing.
- multer: Memory-based file upload with size and MIME filtering.
- pdf-parse: PDF text extraction.

```mermaid
graph LR
EX["express"] --> SRV["server.js"]
MC["mongoose"] --> SRV
JWT["jsonwebtoken"] --> AUTHMW["auth.js"]
BC["bcryptjs"] --> USER["User.js"]
ML["multer"] --> MATCH["match.js"]
PDFP["pdf-parse"] --> PDFU["pdfParser.js"]
```

**Diagram sources**
- [package.json:1-16](file://package.json#L1-L16)
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

**Section sources**
- [package.json:1-16](file://package.json#L1-L16)

## Performance Considerations
- PDF parsing and matching: For multi-resume comparisons, consider batching and parallelization while respecting memory limits. Monitor CPU and memory usage during large jobs.
- Database queries: Add compound indexes on Analysis.user + createdAt for history retrieval. Consider pagination beyond the current limit.
- Frontend: Debounce form submissions and avoid unnecessary re-renders in upload components.
- Network: Enable compression and keep-alive for static assets and API responses.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Authentication Problems
Symptoms:
- 401 Unauthorized on protected routes.
- “Authentication required” or “Invalid or expired token” responses.
- Automatic logout after login.

Checklist:
- Confirm Authorization header includes “Bearer ” followed by a valid token.
- Verify JWT_SECRET is identical on client and server.
- Ensure client persists token in localStorage and attaches it to requests.
- Validate password hashing lifecycle and that the password field is selectable for comparison.
- On 401, confirm the client interceptor clears token and redirects to login.

Remediation steps:
- Regenerate token on successful login and update local storage.
- Rotate JWT_SECRET in production and redeploy consistently.
- Add retry logic with token refresh if refresh endpoints are introduced.
- Log and inspect server-side JWT verification errors.

**Section sources**
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [User.js:1-38](file://server/models/User.js#L1-L38)

### Session Management Issues
Symptoms:
- Session lost after page reload.
- Redirect loop to login.

Checklist:
- Verify token presence in localStorage on app initialization.
- Confirm the token verification call succeeds and user data is hydrated.
- Ensure logout clears both token and user from localStorage.

Remediation steps:
- Persist token and user in localStorage as implemented.
- On mount, attempt a “me” fetch; if it fails, clear stale entries and remain logged out.
- Avoid storing sensitive data in localStorage; rely on JWT for identity.

**Section sources**
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)
- [auth-routes.js:71-91](file://server/routes/auth.js#L71-L91)

### File Upload and PDF Processing Failures
Symptoms:
- “Only PDF files are allowed” error.
- “Resume PDF and job description are required”.
- “Could not extract text from PDF”.
- 500 Internal Server Error during parsing.

Checklist:
- Confirm client accept filter is set to PDF and maxFiles aligns with backend.
- Validate server multer fileFilter and limits.
- Ensure jobDescription is included in the multipart payload.
- Test with a known-good PDF; avoid scanned/image-only PDFs.

Remediation steps:
- Adjust client maxFiles and accept filter to match server limits.
- Add client-side file size checks before upload.
- For image-based PDFs, instruct users to convert to searchable PDFs.
- Wrap PDF parsing with robust error handling and return actionable messages.

**Section sources**
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [FileUpload.tsx:1-93](file://client/src/components/FileUpload.tsx#L1-L93)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

### Database Connection and Query Performance
Symptoms:
- Application fails to start with MongoDB connection error.
- Slow or failing history queries.
- Duplicate key errors on registration.

Checklist:
- Verify MONGO_URI environment variable and network accessibility.
- Confirm unique constraints on User.email and validation rules.
- Check indexes on Analysis.user and createdAt for history.

Remediation steps:
- Use a managed MongoDB instance or Dockerized MongoDB for local dev.
- Add compound index on Analysis.user + createdAt.
- Implement retry logic and circuit breaker for transient DB errors.
- Monitor slow queries and add appropriate indexes.

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [match-routes.js:179-192](file://server/routes/match.js#L179-L192)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### Data Consistency Concerns
Symptoms:
- Inconsistent category scores or missing fields in saved analysis.
- Truncated resume text in results.

Checklist:
- Validate that category scores are computed only when totals are non-zero.
- Confirm text truncation limits and that essential metadata is preserved.
- Ensure ObjectId references are valid before saving Analysis.

Remediation steps:
- Add defensive checks for zero-length keyword sets.
- Increase truncation limit cautiously and monitor storage usage.
- Use transactions for related writes if extending to multiple collections.

**Section sources**
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [match-routes.js:39-53](file://server/routes/match.js#L39-L53)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### API Endpoint Debugging Strategies
Common issues:
- CORS errors blocking requests.
- Body parsing failures due to size or encoding.
- Unhandled multer errors.

Checklist:
- Confirm CORS is enabled and origin policies are correct.
- Increase body size limit if needed.
- Centralize error handling for multer and route-specific errors.

Remediation steps:
- Allow credentials and origins as needed for deployment.
- Increase express.json limit if uploading larger payloads.
- Return user-friendly messages for multer-specific errors.

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)

### Frontend Component Rendering Issues
Common issues:
- Form submission does not show error messages.
- File upload UI does not reflect accepted formats.

Checklist:
- Ensure error state is updated and rendered in login/register forms.
- Confirm accept filter and maxFiles props are passed to FileUpload.

Remediation steps:
- Propagate server error messages to UI components.
- Keep client and server constraints in sync.

**Section sources**
- [Login.tsx:1-96](file://client/src/pages/Login.tsx#L1-L96)
- [Register.tsx:1-113](file://client/src/pages/Register.tsx#L1-L113)
- [FileUpload.tsx:1-93](file://client/src/components/FileUpload.tsx#L1-L93)

### Build Process Failures
Common issues:
- Missing environment variables.
- Module resolution errors in Vite.

Checklist:
- Ensure .env variables are loaded and accessible to client/server.
- Verify module resolution and import paths.

Remediation steps:
- Use dotenv for server and Vite env prefixing.
- Align import paths and resolve aliases consistently.

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [package.json:1-16](file://package.json#L1-L16)

### Logging Configuration and Error Monitoring
Current state:
- Server logs connection success/failure and unhandled errors.
- Client logs 401 and redirects automatically.

Recommendations:
- Centralize server logs with structured logging (e.g., JSON).
- Add correlation IDs for requests to trace through services.
- Integrate with error monitoring (e.g., Sentry) for client and server.
- Add health checks and metrics endpoints.

**Section sources**
- [server.js:28-34](file://server/server.js#L28-L34)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [api.ts:16-26](file://client/src/lib/api.ts#L16-L26)

## Conclusion
This guide consolidates practical troubleshooting steps for authentication, uploads, database operations, and frontend interactions. By validating headers, secrets, constraints, and logs, most issues can be resolved quickly. Adopt structured logging, error monitoring, and incremental improvements to indexes and parsing to maintain reliability in production.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables Checklist
- JWT_SECRET: Used for signing and verifying tokens.
- MONGO_URI: MongoDB connection string.
- PORT: Server listening port.

**Section sources**
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [server.js:1-45](file://server/server.js#L1-L45)