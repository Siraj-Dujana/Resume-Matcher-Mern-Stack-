# Backend API

<cite>
**Referenced Files in This Document**
- [server.js](file://server/server.js)
- [db.js](file://server/config/db.js)
- [auth.js](file://server/middleware/auth.js)
- [User.js](file://server/models/User.js)
- [Analysis.js](file://server/models/Analysis.js)
- [auth.js](file://server/routes/auth.js)
- [match.js](file://server/routes/match.js)
- [matcher.js](file://server/utils/matcher.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [package.json](file://server/package.json)
- [.gitignore](file://server/.gitignore)
- [api.ts](file://client/src/lib/api.ts)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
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
This document provides comprehensive backend API documentation for the Express.js server. It covers server architecture, middleware setup, error handling, CORS configuration, authentication endpoints, resume matching endpoints, database integration with Mongoose/MongoDB, request/response schemas, JWT-based authentication, and practical usage examples for frontend integration.

## Project Structure
The server is organized into modular components:
- Entry point initializes Express, loads environment variables, applies middleware, mounts routes, connects to the database, and starts the server.
- Configuration module handles MongoDB connection.
- Middleware enforces JWT-based authentication.
- Models define User and Analysis collections.
- Routes expose authentication and matching endpoints.
- Utilities implement PDF parsing and resume matching logic.
- Client-side integration demonstrates bearer token usage and automatic redirect on 401.

```mermaid
graph TB
A["server.js"] --> B["config/db.js"]
A --> C["routes/auth.js"]
A --> D["routes/match.js"]
A --> E["middleware/auth.js"]
C --> F["models/User.js"]
D --> G["models/Analysis.js"]
D --> H["utils/pdfParser.js"]
D --> I["utils/matcher.js"]
J["client/src/lib/api.ts"] --> A
K["client/src/context/AuthContext.tsx"] --> J
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [AuthContext.tsx:1-82](file://client/src/context/AuthContext.tsx#L1-L82)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [package.json:1-20](file://server/package.json#L1-L20)

## Core Components
- Express server initialization and middleware stack:
  - CORS enabled globally.
  - Body parsing for JSON and URL-encoded payloads with increased size limits.
  - Route mounting under /api/auth and /api/match.
  - Health check endpoint at /api/health.
  - Centralized error handler responding with appropriate status codes.
- Database connection via Mongoose using environment-provided URI.
- Authentication middleware validating Authorization header and verifying JWT.
- Models:
  - User: stores name, email, password with pre-save hashing and password comparison method.
  - Analysis: stores matching results per user with nested resume details and category scores.
- Matching utilities:
  - PDF parsing using pdf-parse.
  - Keyword extraction and scoring logic with category-based weighting and suggestions.

**Section sources**
- [server.js:10-34](file://server/server.js#L10-L34)
- [db.js:3-12](file://server/config/db.js#L3-L12)
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [User.js:26-35](file://server/models/User.js#L26-L35)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)

## Architecture Overview
The server follows a layered architecture:
- Entry point initializes app, loads env, connects DB, registers middleware, mounts routes, and starts listener.
- Authentication routes handle registration, login, and profile retrieval.
- Matching routes enforce authentication, parse PDFs, compute matches, persist analysis, and return structured results.
- Utilities encapsulate domain logic for keyword extraction, scoring, and suggestions.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "Express Server"
participant AuthMW as "Auth Middleware"
participant AuthRoutes as "Auth Routes"
participant MatchRoutes as "Match Routes"
participant PDFU as "PDF Parser"
participant Matcher as "Matcher Utils"
participant DB as "MongoDB"
Client->>Server : "GET /api/health"
Server-->>Client : "{ status : 'ok' }"
Client->>AuthRoutes : "POST /api/auth/register"
AuthRoutes->>DB : "Create User"
DB-->>AuthRoutes : "User saved"
AuthRoutes-->>Client : "{ token, user }"
Client->>AuthRoutes : "POST /api/auth/login"
AuthRoutes->>DB : "Find User + comparePassword"
DB-->>AuthRoutes : "User found"
AuthRoutes-->>Client : "{ token, user }"
Client->>AuthMW : "GET /api/auth/me (Authorization : Bearer)"
AuthMW-->>Client : "User info or 401"
Client->>MatchRoutes : "POST /api/match/single (multipart/form-data)"
MatchRoutes->>PDFU : "extractTextFromPDF"
PDFU-->>MatchRoutes : "Text"
MatchRoutes->>Matcher : "analyzeMatch"
Matcher-->>MatchRoutes : "score, keywords, suggestions"
MatchRoutes->>DB : "Create Analysis"
DB-->>MatchRoutes : "Analysis saved"
MatchRoutes-->>Client : "{ analysisId, fileName, ... }"
```

**Diagram sources**
- [server.js:23-34](file://server/server.js#L23-L34)
- [auth.js:8-91](file://server/routes/auth.js#L8-L91)
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

## Detailed Component Analysis

### Server Initialization and Middleware
- CORS: Enabled globally to allow cross-origin requests.
- Body parsing: JSON with larger payload limit; URL-encoded with extended support.
- Route mounting: /api/auth and /api/match.
- Health check: Lightweight endpoint returning current timestamp.
- Error handling: Central handler logs unhandled errors and responds with 400 or 500 depending on specific conditions.

**Section sources**
- [server.js:14-25](file://server/server.js#L14-L25)
- [server.js:27-34](file://server/server.js#L27-L34)

### Database Connection Management (Mongoose)
- Environment-driven URI; defaults to local MongoDB if none provided.
- Graceful failure exits the process on connection error.
- Models reference each other via ObjectId and populate relationships.

**Section sources**
- [db.js:4-12](file://server/config/db.js#L4-L12)
- [Analysis.js:4-8](file://server/models/Analysis.js#L4-L8)
- [User.js:1-38](file://server/models/User.js#L1-L38)

### Authentication Middleware (JWT)
- Validates presence and format of Authorization header.
- Extracts Bearer token and verifies signature using shared secret.
- Attaches userId to request for downstream route handlers.

**Section sources**
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)

### Authentication API Endpoints
- POST /api/auth/register
  - Request body requires name, email, password.
  - Password minimum length enforced.
  - Duplicate email prevented.
  - Hashed password stored; JWT issued with 7-day expiry.
  - Response includes token and sanitized user object.
- POST /api/auth/login
  - Requires email and password.
  - Finds user by email and compares password.
  - Returns token and user object.
- GET /api/auth/me
  - Uses Authorization header to fetch current user profile.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Auth as "Auth Routes"
participant DB as "MongoDB"
participant JWT as "JWT Sign"
Client->>Auth : "POST /api/auth/register {name,email,password}"
Auth->>DB : "findOne({ email })"
DB-->>Auth : "null or existing user"
Auth->>DB : "create({ name,email,password })"
DB-->>Auth : "saved user"
Auth->>JWT : "sign({ userId }, secret, { expiresIn : '7d' })"
JWT-->>Auth : "token"
Auth-->>Client : "{ token, user }"
```

**Diagram sources**
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [User.js:26-35](file://server/models/User.js#L26-L35)

**Section sources**
- [auth.js:8-91](file://server/routes/auth.js#L8-L91)

### Resume Matching API Endpoints
- POST /api/match/single
  - Requires multipart/form-data with resume PDF and jobDescription.
  - Optional jobTitle.
  - Parses PDF, validates extracted text, computes match, persists analysis, returns structured result.
- POST /api/match/multi
  - Accepts up to 10 PDFs and a job description.
  - Computes match for each, sorts by score, persists batch analysis.
- POST /api/match/ats
  - Similar to single but computes ATS-specific weighted score and breakdown.
- GET /api/match/history
  - Returns last 20 analyses for the authenticated user.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Match as "Match Routes"
participant Multer as "Multer"
participant PDFU as "PDF Parser"
participant Matcher as "Matcher Utils"
participant DB as "MongoDB"
Client->>Match : "POST /api/match/single (multipart)"
Match->>Multer : "upload.single('resume')"
Multer-->>Match : "req.file"
Match->>PDFU : "extractTextFromPDF(buffer)"
PDFU-->>Match : "text"
Match->>Matcher : "analyzeMatch(text, jobDescription)"
Matcher-->>Match : "score, keywords, suggestions"
Match->>DB : "create Analysis"
DB-->>Match : "analysis saved"
Match-->>Client : "{ analysisId, fileName, ... }"
```

**Diagram sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [match.js:10-195](file://server/routes/match.js#L10-L195)

### Data Models
- User
  - Fields: name, email, password (hashed), timestamps.
  - Pre-save hook hashes password; instance method compares passwords.
- Analysis
  - Fields: user (ObjectId), type (enum: single, multi, ats), jobTitle, jobDescription, resumes array with fileName, text preview, score, keywords, suggestions, categoryScores.

```mermaid
erDiagram
USER {
ObjectId id PK
string name
string email UK
string password
datetime createdAt
datetime updatedAt
}
ANALYSIS {
ObjectId id PK
ObjectId user FK
string type
string jobTitle
string jobDescription
jsonb resumes
datetime createdAt
datetime updatedAt
}
USER ||--o{ ANALYSIS : "has many"
```

**Diagram sources**
- [User.js:4-24](file://server/models/User.js#L4-L24)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### Utility Functions
- PDF parsing
  - Converts PDF buffer to text; throws descriptive error on failure.
- Matching engine
  - Tokenization and n-gram extraction.
  - Keyword extraction from job description with frequency analysis.
  - Categorization into skills, experience, education.
  - Scoring and suggestions generation with formatting evaluation.

**Section sources**
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:40-216](file://server/utils/matcher.js#L40-L216)

## Dependency Analysis
External dependencies include Express, Mongoose, CORS, dotenv, bcryptjs, jsonwebtoken, multer, and pdf-parse. These enable routing, database connectivity, authentication, file uploads, and PDF processing.

```mermaid
graph LR
Express["express"] --> Server["server.js"]
Mongoose["mongoose"] --> DBConfig["config/db.js"]
Cors["cors"] --> Server
Dotenv["dotenv"] --> Server
Bcrypt["bcryptjs"] --> User["models/User.js"]
JWT["jsonwebtoken"] --> AuthMW["middleware/auth.js"]
JWT --> AuthRoutes["routes/auth.js"]
Multer["multer"] --> MatchRoutes["routes/match.js"]
PDFParse["pdf-parse"] --> PDFU["utils/pdfParser.js"]
Express --> MatchRoutes
Express --> AuthRoutes
```

**Diagram sources**
- [package.json:9-18](file://server/package.json#L9-L18)
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

**Section sources**
- [package.json:1-20](file://server/package.json#L1-L20)

## Performance Considerations
- PDF parsing and matching are CPU-bound; avoid blocking the event loop by keeping buffers small and limiting concurrent heavy jobs.
- Multer memory storage is suitable for moderate sizes; consider disk storage for very large files.
- Token verification is lightweight; ensure JWT secret is strong and managed securely.
- Database writes occur after analysis; ensure indexes on user and createdAt for history queries.

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures
  - Ensure Authorization header includes Bearer token.
  - Verify JWT_SECRET is consistent across server and clients.
- PDF parsing errors
  - Confirm uploaded file is a PDF; ensure readable text (not scanned image).
  - Check file size limits and buffer handling.
- Validation errors
  - Registration: all fields required; password minimum length.
  - Login: email and password required; invalid credentials return 401.
  - Match endpoints: require resume PDF and job description; multi requires at least two PDFs.
- Database connectivity
  - Verify MONGO_URI environment variable; confirm MongoDB service availability.

**Section sources**
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [auth.js:13-19](file://server/routes/auth.js#L13-L19)
- [match.js:27-35](file://server/routes/match.js#L27-L35)
- [db.js:4-12](file://server/config/db.js#L4-L12)

## Conclusion
The backend provides a robust foundation for user authentication and resume matching workflows. It integrates Express, Mongoose, JWT, and PDF processing to deliver secure, scalable APIs. Following the documented endpoints, schemas, and integration patterns ensures reliable client-server communication.

## Appendices

### API Endpoints Reference

- Authentication
  - POST /api/auth/register
    - Headers: Content-Type: application/json
    - Body: { name, email, password }
    - Response: { token, user: { id, name, email } }
    - Status: 201 on success, 400 on validation, 500 on server error
  - POST /api/auth/login
    - Headers: Content-Type: application/json
    - Body: { email, password }
    - Response: { token, user: { id, name, email } }
    - Status: 200 on success, 401 on invalid credentials, 500 on server error
  - GET /api/auth/me
    - Headers: Authorization: Bearer <token>
    - Response: { user: { id, name, email } }
    - Status: 200 on success, 401 on missing/expired token, 404 if user not found

- Matching
  - POST /api/match/single
    - Headers: Authorization: Bearer <token>, Content-Type: multipart/form-data
    - Form fields: resume (PDF), jobDescription (text), jobTitle (optional)
    - Response: { analysisId, fileName, score, matchedKeywords, missingKeywords, suggestions, categoryScores }
    - Status: 200 on success, 400 on validation/PDF issues, 500 on server error
  - POST /api/match/multi
    - Headers: Authorization: Bearer <token>, Content-Type: multipart/form-data
    - Form fields: resumes (array of PDFs, up to 10), jobDescription (text), jobTitle (optional)
    - Response: { analysisId, results: [{ fileName, score, matchedKeywords, missingKeywords, suggestions, categoryScores }] }
    - Status: 200 on success, 400 on validation, 500 on server error
  - POST /api/match/ats
    - Headers: Authorization: Bearer <token>, Content-Type: multipart/form-data
    - Form fields: resume (PDF), jobDescription (text), jobTitle (optional)
    - Response: { analysisId, fileName, score, matchedKeywords, missingKeywords, suggestions, categoryScores, atsScore, breakdown, passThreshold }
    - Status: 200 on success, 400 on validation/PDF issues, 500 on server error
  - GET /api/match/history
    - Headers: Authorization: Bearer <token>
    - Response: Array of recent analyses with type, jobTitle, fileName, score, createdAt
    - Status: 200 on success, 500 on server error

- System
  - GET /api/health
    - Response: { status: "ok", timestamp: "...ISO date..." }
    - Status: 200

### Authentication Methods and Tokens
- JWT-based session management:
  - Issued on registration and login with 7-day expiration.
  - Clients store token in localStorage and attach Authorization: Bearer <token> header for protected routes.
  - On 401 responses, client clears token and redirects to login.

**Section sources**
- [auth.js:28-33](file://server/routes/auth.js#L28-L33)
- [auth.js:59-64](file://server/routes/auth.js#L59-L64)
- [api.ts:8-26](file://client/src/lib/api.ts#L8-L26)
- [AuthContext.tsx:47-61](file://client/src/context/AuthContext.tsx#L47-L61)

### Request/Response Schemas

- POST /api/auth/register
  - Request: { name: string, email: string, password: string }
  - Response: { token: string, user: { id: string, name: string, email: string } }
- POST /api/auth/login
  - Request: { email: string, password: string }
  - Response: { token: string, user: { id: string, name: string, email: string } }
- GET /api/auth/me
  - Response: { user: { id: string, name: string, email: string } }
- POST /api/match/single
  - Request: form-data { resume: file, jobDescription: string, jobTitle?: string }
  - Response: { analysisId: string, fileName: string, score: number, matchedKeywords: string[], missingKeywords: string[], suggestions: string[], categoryScores: { skills: number, experience: number, education: number, formatting: number, relevance: number } }
- POST /api/match/multi
  - Request: form-data { resumes: file[], jobDescription: string, jobTitle?: string }
  - Response: { analysisId: string, results: [{ fileName: string, score: number, matchedKeywords: string[], missingKeywords: string[], suggestions: string[], categoryScores: { skills: number, experience: number, education: number, formatting: number, relevance: number } }] }
- POST /api/match/ats
  - Request: form-data { resume: file, jobDescription: string, jobTitle?: string }
  - Response: { analysisId: string, fileName: string, score: number, matchedKeywords: string[], missingKeywords: string[], suggestions: string[], categoryScores: { skills: number, experience: number, education: number, formatting: number, relevance: number }, atsScore: number, breakdown: { skills: { score: number, weight: number, label: string }, experience: { score: number, weight: number, label: string }, education: { score: number, weight: number, label: string }, formatting: { score: number, weight: number, label: string }, relevance: { score: number, weight: number, label: string } }, passThreshold: number }
- GET /api/match/history
  - Response: Array of analysis summaries with type, jobTitle, fileName, score, createdAt

### Integration Guidelines
- Environment variables
  - MONGO_URI: MongoDB connection string.
  - JWT_SECRET: Secret key for signing JWTs.
- Frontend integration
  - Use the provided Axios instance to automatically attach Authorization header when present.
  - On 401, the interceptor clears tokens and navigates to login.
  - Store token and user in localStorage after successful auth.

**Section sources**
- [db.js:5](file://server/config/db.js#L5)
- [auth.js:3](file://server/middleware/auth.js#L3)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)
- [api.ts:8-26](file://client/src/lib/api.ts#L8-L26)
- [.gitignore:2](file://server/.gitignore#L2)