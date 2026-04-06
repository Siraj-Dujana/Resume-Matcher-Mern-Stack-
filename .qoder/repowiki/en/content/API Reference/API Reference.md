# API Reference

<cite>
**Referenced Files in This Document**
- [server.js](file://server/server.js)
- [auth.js](file://server/routes/auth.js)
- [match.js](file://server/routes/match.js)
- [auth-middleware.js](file://server/middleware/auth.js)
- [User.js](file://server/models/User.js)
- [Analysis.js](file://server/models/Analysis.js)
- [matcher.js](file://server/utils/matcher.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [api.ts](file://client/src/lib/api.ts)
- [db.js](file://server/config/db.js)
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
This document provides comprehensive API documentation for the Resume Matcher application. It covers authentication endpoints for user registration, login, and profile retrieval, as well as resume matching endpoints for single resume analysis, batch comparison, and ATS simulation. The guide includes request/response schemas, required headers, authentication requirements, error codes, and practical examples.

## Project Structure
The API is implemented as a Node.js/Express server with MongoDB persistence. The backend exposes REST endpoints under /api, organized into:
- Authentication endpoints: /api/auth/register, /api/auth/login, /api/auth/me
- Matching endpoints: /api/match/single, /api/match/multi, /api/match/ats, /api/match/history

```mermaid
graph TB
subgraph "Client"
FE["Frontend App<br/>Axios client"]
end
subgraph "Server"
Srv["Express Server<br/>server.js"]
AuthR["Auth Routes<br/>routes/auth.js"]
MatchR["Match Routes<br/>routes/match.js"]
MWAuth["Auth Middleware<br/>middleware/auth.js"]
DB["MongoDB"]
end
FE --> Srv
Srv --> AuthR
Srv --> MatchR
AuthR --> MWAuth
MatchR --> MWAuth
AuthR --> DB
MatchR --> DB
```

**Diagram sources**
- [server.js:10-25](file://server/server.js#L10-L25)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)

**Section sources**
- [server.js:10-25](file://server/server.js#L10-L25)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)

## Core Components
- Express server with CORS and JSON body parsing
- Authentication middleware validating Bearer tokens
- MongoDB models for User and Analysis
- Utility modules for PDF parsing and matching logic
- Client-side Axios configuration with automatic Authorization header injection

Key runtime configuration:
- Port defaults to 5000; MongoDB URI configurable via environment variable
- JSON payload size limit set to 10MB
- PDF upload size limit set to 5MB with PDF-only validation

**Section sources**
- [server.js:10-16](file://server/server.js#L10-L16)
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)
- [match.js:10-20](file://server/routes/match.js#L10-L20)
- [db.js:3-12](file://server/config/db.js#L3-L12)

## Architecture Overview
The API follows a layered architecture:
- HTTP layer: Express routes
- Domain layer: Business logic in matcher.js and pdfParser.js
- Persistence layer: Mongoose models
- Security layer: JWT-based authentication middleware

```mermaid
sequenceDiagram
participant C as "Client"
participant S as "Express Server"
participant R as "Routes"
participant M as "Middleware"
participant U as "Utils"
participant D as "Database"
C->>S : "POST /api/auth/register"
S->>R : "Dispatch to auth routes"
R->>D : "Create user"
R-->>C : "{ token, user }"
C->>S : "POST /api/match/single"
S->>M : "Verify JWT"
M-->>S : "Attach userId"
S->>U : "Parse PDF"
U-->>S : "Text content"
S->>U : "Analyze match"
U-->>S : "Results"
S->>D : "Persist analysis"
S-->>C : "{ analysisId, fileName, score, ... }"
```

**Diagram sources**
- [server.js:18-20](file://server/server.js#L18-L20)
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [auth-middleware.js:5-19](file://server/middleware/auth.js#L5-L19)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)

## Detailed Component Analysis

### Authentication Endpoints

#### POST /api/auth/register
- Purpose: Register a new user account
- Request headers: Content-Type: application/json
- Request body:
  - name: string, required
  - email: string, required
  - password: string, required, minimum 6 characters
- Response:
  - token: string (JWT)
  - user: object with id, name, email
- Validation:
  - All fields required
  - Password length >= 6
  - Unique email constraint enforced by model
- Errors:
  - 400: Missing fields, invalid password, duplicate email
  - 500: Server error

Example request:
- POST /api/auth/register
- Headers: Content-Type: application/json
- Body: { "name": "John Doe", "email": "john@example.com", "password": "securepass" }

Example response:
- Status: 201 Created
- Body: { "token": "<JWT>", "user": { "id": "...", "name": "John Doe", "email": "john@example.com" } }

**Section sources**
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [User.js:4-24](file://server/models/User.js#L4-L24)

#### POST /api/auth/login
- Purpose: Authenticate user and issue JWT
- Request headers: Content-Type: application/json
- Request body:
  - email: string, required
  - password: string, required
- Response:
  - token: string (JWT)
  - user: object with id, name, email
- Validation:
  - Email and password required
  - Password comparison handled by model method
- Errors:
  - 400: Missing credentials
  - 401: Invalid credentials
  - 500: Server error

Example request:
- POST /api/auth/login
- Headers: Content-Type: application/json
- Body: { "email": "john@example.com", "password": "securepass" }

Example response:
- Status: 200 OK
- Body: { "token": "<JWT>", "user": { "id": "...", "name": "John Doe", "email": "john@example.com" } }

**Section sources**
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [User.js:33-35](file://server/models/User.js#L33-L35)

#### GET /api/auth/me
- Purpose: Retrieve authenticated user profile
- Request headers: Authorization: Bearer <token>
- Response:
  - user: object with id, name, email
- Authentication:
  - Requires valid JWT
- Errors:
  - 401: Not authenticated, invalid/expired token, user not found
  - 404: User not found

Example request:
- GET /api/auth/me
- Headers: Authorization: Bearer <JWT>

Example response:
- Status: 200 OK
- Body: { "user": { "id": "...", "name": "John Doe", "email": "john@example.com" } }

**Section sources**
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)
- [auth-middleware.js:5-19](file://server/middleware/auth.js#L5-L19)

### Resume Matching Endpoints

#### POST /api/match/single
- Purpose: Analyze a single resume against a job description
- Authentication: Required (Bearer token)
- Request headers: Content-Type: multipart/form-data
- Form fields:
  - resume: file, PDF only, up to 5MB
  - jobDescription: string, required
  - jobTitle: string, optional
- Response:
  - analysisId: string
  - fileName: string
  - score: number (percentage)
  - matchedKeywords: string[]
  - missingKeywords: string[]
  - suggestions: string[]
  - categoryScores: object with skills, experience, education, formatting, relevance
- Processing:
  - Extracts text from PDF
  - Computes keyword match and category scores
  - Persists analysis record
- Errors:
  - 400: Missing resume/PDF, invalid/empty PDF text, invalid form fields
  - 500: Server error

Example request:
- POST /api/match/single
- Headers: Authorization: Bearer <JWT>, Content-Type: multipart/form-data
- Body: resume=<PDF>, jobDescription=<text>, jobTitle=<optional>

Example response:
- Status: 200 OK
- Body: { "analysisId": "...", "fileName": "resume.pdf", "score": 85, "matchedKeywords": [...], "missingKeywords": [...], "suggestions": [...], "categoryScores": { "skills": 80, "experience": 75, "education": 70, "formatting": 90, "relevance": 85 } }

**Section sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

#### POST /api/match/multi
- Purpose: Compare multiple resumes against a job description and rank them
- Authentication: Required (Bearer token)
- Request headers: Content-Type: multipart/form-data
- Form fields:
  - resumes: array of files, PDF only, up to 10 files, minimum 2
  - jobDescription: string, required
  - jobTitle: string, optional
- Response:
  - analysisId: string
  - results: array of objects with fileName, score, matchedKeywords, missingKeywords, suggestions, categoryScores
  - Results sorted by score descending
- Processing:
  - Iterates uploaded PDFs, extracts text, computes matches
  - Persists analysis record with multiple resume entries
- Errors:
  - 400: Insufficient resumes, invalid PDFs, missing job description
  - 500: Server error

Example request:
- POST /api/match/multi
- Headers: Authorization: Bearer <JWT>, Content-Type: multipart/form-data
- Body: resumes=[<PDF1>, <PDF2>, ...], jobDescription=<text>, jobTitle=<optional>

Example response:
- Status: 200 OK
- Body: { "analysisId": "...", "results": [{ "fileName": "resume1.pdf", "score": 85, ... }, { "fileName": "resume2.pdf", "score": 78, ... }] }

**Section sources**
- [match.js:66-117](file://server/routes/match.js#L66-L117)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

#### POST /api/match/ats
- Purpose: Simulate an ATS (Applicant Tracking System) evaluation
- Authentication: Required (Bearer token)
- Request headers: Content-Type: multipart/form-data
- Form fields:
  - resume: file, PDF only, up to 5MB
  - jobDescription: string, required
  - jobTitle: string, optional
- Response:
  - analysisId: string
  - fileName: string
  - score: number (percentage)
  - matchedKeywords: string[]
  - missingKeywords: string[]
  - suggestions: string[]
  - categoryScores: object with skills, experience, education, formatting, relevance
  - atsScore: number (weighted composite)
  - breakdown: object with weighted categories
  - passThreshold: number (75)
- Processing:
  - Same as single match plus weighted ATS scoring
- Errors:
  - 400: Missing resume/PDF, invalid/empty PDF text, missing job description
  - 500: Server error

Example request:
- POST /api/match/ats
- Headers: Authorization: Bearer <JWT>, Content-Type: multipart/form-data
- Body: resume=<PDF>, jobDescription=<text>, jobTitle=<optional>

Example response:
- Status: 200 OK
- Body: { "analysisId": "...", "fileName": "resume.pdf", "score": 85, "atsScore": 82, "breakdown": { "skills": { "score": 80, "weight": 30 }, ... }, "passThreshold": 75, ... }

**Section sources**
- [match.js:119-177](file://server/routes/match.js#L119-L177)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

#### GET /api/match/history
- Purpose: Retrieve recent analysis history for the authenticated user
- Authentication: Required (Bearer token)
- Response: Array of analysis records with type, jobTitle, resumes.fileName, resumes.score, createdAt
- Pagination: Latest 20 items
- Errors:
  - 500: Server error

Example request:
- GET /api/match/history
- Headers: Authorization: Bearer <JWT>

Example response:
- Status: 200 OK
- Body: [ { "type": "single", "jobTitle": "Software Engineer", "resumes": [{ "fileName": "resume.pdf", "score": 85 }], "createdAt": "2023-01-01T00:00:00Z" }, ... ]

**Section sources**
- [match.js:179-192](file://server/routes/match.js#L179-L192)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

### Data Models

#### User Model
- Fields:
  - name: string, required, max 100
  - email: string, required, unique, lowercase
  - password: string, required, hashed via bcrypt
- Validation:
  - Name and email required
  - Password min length 6
  - Email uniqueness enforced
- Methods:
  - comparePassword: compares candidate password with stored hash

**Section sources**
- [User.js:4-35](file://server/models/User.js#L4-L35)

#### Analysis Model
- Fields:
  - user: ObjectId referencing User
  - type: enum ['single', 'multi', 'ats']
  - jobTitle: string
  - jobDescription: string
  - resumes: array of objects with fileName, text, score, matchedKeywords, missingKeywords, suggestions, categoryScores
- Indexes: None explicitly defined in file

**Section sources**
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

## Dependency Analysis
External dependencies and their roles:
- express: Web framework
- mongoose: MongoDB ODM
- cors: Cross-origin support
- bcryptjs: Password hashing
- jsonwebtoken: JWT signing/verification
- multer: File uploads
- pdf-parse: PDF text extraction

```mermaid
graph LR
P["package.json"] --> E["express"]
P --> M["mongoose"]
P --> C["cors"]
P --> B["bcryptjs"]
P --> J["jsonwebtoken"]
P --> U["multer"]
P --> X["pdf-parse"]
S["server.js"] --> E
S --> M
S --> C
S --> U
S --> X
A["routes/auth.js"] --> J
A --> M
MA["middleware/auth.js"] --> J
MA --> E
MT["routes/match.js"] --> U
MT --> MA
MT --> X
MT --> M
MT --> MTCH["utils/matcher.js"]
```

**Diagram sources**
- [package.json:6-14](file://package.json#L6-L14)
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)

**Section sources**
- [package.json:6-14](file://package.json#L6-L14)
- [server.js:1-45](file://server/server.js#L1-L45)

## Performance Considerations
- Upload limits:
  - JSON payload: 10MB
  - PDF files: 5MB each
  - Multi-upload: up to 10 files
- Text processing:
  - PDF parsing occurs in memory
  - Resume text is truncated for storage (first 5000 chars)
- Matching algorithm:
  - N-gram extraction up to 3-grams
  - Keyword matching with case-insensitive tokenization
  - Category scoring computed per keyword presence
- Recommendations:
  - Consider streaming uploads for large files
  - Add rate limiting middleware
  - Implement caching for repeated job descriptions
  - Offload heavy computations to background jobs

## Troubleshooting Guide
Common errors and resolutions:
- Authentication failures:
  - 401 Not authenticated: Missing or malformed Authorization header
  - 401 Invalid or expired token: Token verification failed
  - 404 User not found: Token valid but user deleted
- Registration issues:
  - 400 Duplicate email: Email already exists
  - 400 Password too short: Must be at least 6 characters
- Login issues:
  - 400 Missing credentials: Email or password missing
  - 401 Invalid credentials: Wrong email/password combination
- Matching issues:
  - 400 Missing resume/PDF: No file uploaded or job description missing
  - 400 PDF parsing failed: Scanned or corrupted PDF
  - 400 Only PDF files allowed: Non-PDF uploaded
- Server errors:
  - 500 Internal server error: Unexpected failure in processing

Client-side handling:
- Automatic token injection via Authorization header
- 401 response clears local token and redirects to login

**Section sources**
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [match.js:66-117](file://server/routes/match.js#L66-L117)
- [match.js:119-177](file://server/routes/match.js#L119-L177)
- [server.js:28-34](file://server/server.js#L28-L34)
- [api.ts:8-26](file://client/src/lib/api.ts#L8-L26)

## Conclusion
The Resume Matcher API provides a complete solution for user authentication and resume analysis. Authentication is JWT-based with bearer tokens, while matching endpoints support single analysis, batch comparison, and ATS simulation. The system includes robust validation, error handling, and client-side integration for seamless operation. For production deployment, consider adding rate limiting, upload streaming, and background job processing to improve scalability and user experience.