# Server Architecture

<cite>
**Referenced Files in This Document**
- [server.js](file://server/server.js)
- [db.js](file://server/config/db.js)
- [auth.js](file://server/middleware/auth.js)
- [auth.js](file://server/routes/auth.js)
- [match.js](file://server/routes/match.js)
- [User.js](file://server/models/User.js)
- [Analysis.js](file://server/models/Analysis.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [matcher.js](file://server/utils/matcher.js)
- [package.json](file://server/package.json)
- [index.js](file://api/index.js)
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
This document provides comprehensive server architecture documentation for the Express.js backend. It covers server initialization, middleware configuration, database connectivity with MongoDB/Mongoose, route organization, health checks, centralized error handling, environment configuration, and port management. It also illustrates middleware chain execution and typical request/response flows.

## Project Structure
The server is organized into modular components:
- Entry point initializes Express, loads environment variables, configures middleware, mounts routes, sets up health check, registers error handler, connects to the database, and starts the server.
- Configuration module handles MongoDB connection.
- Authentication middleware validates JWT tokens and attaches user ID to requests.
- Route modules define API endpoints under /api/auth and /api/match.
- Models define Mongoose schemas for User and Analysis collections.
- Utility modules provide PDF parsing and matching algorithms.
- Package configuration defines dependencies and scripts.

```mermaid
graph TB
subgraph "Server"
S["server.js"]
C["config/db.js"]
MAuth["middleware/auth.js"]
RAuth["routes/auth.js"]
RMatch["routes/match.js"]
U1["utils/pdfParser.js"]
U2["utils/matcher.js"]
MUser["models/User.js"]
MAna["models/Analysis.js"]
end
subgraph "External Services"
E1["Express"]
E2["Mongoose"]
E3["MongoDB"]
end
S --> C
S --> RAuth
S --> RMatch
S --> E1
C --> E2
E2 --> E3
RMatch --> MAuth
RMatch --> U1
RMatch --> U2
RAuth --> MUser
RMatch --> MAna
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [package.json:1-20](file://server/package.json#L1-L20)

## Core Components
- Express application initialization and environment loading
- Middleware stack: CORS, JSON body parsing, URL-encoded parsing
- Route mounting for authentication and matching endpoints
- Health check endpoint
- Centralized error handling
- Database connection via Mongoose
- Authentication middleware for protected routes
- PDF parsing and matching utilities
- Mongoose models for User and Analysis

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

## Architecture Overview
The server follows a layered architecture:
- Entry point orchestrates initialization and startup.
- Middleware layer transforms requests and enforces authentication.
- Route handlers implement business logic and interact with models.
- Models encapsulate data access and validation.
- Utilities provide specialized processing for PDFs and matching.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Express as "Express App"
participant CORS as "CORS Middleware"
participant Body as "Body Parsers"
participant AuthMW as "Auth Middleware"
participant AuthR as "/api/auth Routes"
participant MatchR as "/api/match Routes"
participant DB as "Mongoose/MongoDB"
Client->>Express : HTTP Request
Express->>CORS : Apply CORS policy
Express->>Body : Parse JSON/URL-encoded
Express->>AuthR : Route match /api/auth/*
Express->>MatchR : Route match /api/match/*
MatchR->>AuthMW : Verify JWT token
AuthMW->>DB : Attach req.userId
MatchR->>DB : Read/Write Analysis/User
AuthR->>DB : Read/Write User
DB-->>AuthR : User data
DB-->>MatchR : Analysis/User data
AuthR-->>Client : Auth response
MatchR-->>Client : Match response
```

**Diagram sources**
- [server.js:10-34](file://server/server.js#L10-L34)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [db.js:1-15](file://server/config/db.js#L1-L15)

## Detailed Component Analysis

### Server Initialization and Startup
- Environment variables loaded via dotenv.
- Express app instantiated and configured with CORS, JSON, and URL-encoded middleware.
- Routes mounted under /api/auth and /api/match.
- Health check endpoint exposed at /api/health.
- Centralized error handler registered.
- Database connection established before listening.
- Server listens on PORT from environment or defaults to 5000.

```mermaid
flowchart TD
Start(["Process Start"]) --> LoadEnv["Load .env variables"]
LoadEnv --> InitApp["Initialize Express app"]
InitApp --> SetupMW["Configure middleware<br/>CORS, JSON, URL-encoded"]
SetupMW --> MountRoutes["Mount routes<br/>/api/auth, /api/match"]
MountRoutes --> Health["Define /api/health"]
Health --> ErrorHandler["Register error handler"]
ErrorHandler --> ConnectDB["Connect to MongoDB"]
ConnectDB --> Listen["Listen on PORT"]
Listen --> Ready(["Server ready"])
```

**Diagram sources**
- [server.js:8-44](file://server/server.js#L8-L44)
- [db.js:1-15](file://server/config/db.js#L1-L15)

**Section sources**
- [server.js:8-44](file://server/server.js#L8-L44)
- [db.js:1-15](file://server/config/db.js#L1-L15)

### Middleware Configuration
- CORS enabled globally for cross-origin requests.
- JSON body parser with increased size limit.
- URL-encoded body parser with extended option.
- Authentication middleware verifies Authorization header and JWT signature, attaching user ID to the request.

```mermaid
flowchart TD
Req["Incoming Request"] --> CORS["CORS"]
CORS --> JSON["JSON Parser"]
JSON --> URL["URL-encoded Parser"]
URL --> AuthCheck{"Has Authorization?"}
AuthCheck --> |No| NextAuth["Skip auth middleware"]
AuthCheck --> |Yes| VerifyToken["Verify JWT"]
VerifyToken --> AttachUser["Attach req.userId"]
AttachUser --> NextAuth
NextAuth --> Route["Route Handler"]
```

**Diagram sources**
- [server.js:14-16](file://server/server.js#L14-L16)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

**Section sources**
- [server.js:14-16](file://server/server.js#L14-L16)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

### Database Connection with Mongoose
- Connection established using MONGO_URI from environment or default local MongoDB.
- On connection failure, logs error and exits the process.
- Models are defined with Mongoose schemas and pre-save hooks for password hashing.

```mermaid
sequenceDiagram
participant App as "Express App"
participant DB as "connectDB()"
participant Mongo as "Mongoose"
participant Server as "MongoDB"
App->>DB : connectDB()
DB->>Mongo : mongoose.connect(MONGO_URI)
Mongo->>Server : Connect
Server-->>Mongo : Connection OK
Mongo-->>DB : Connected
DB-->>App : Ready
Note over App,DB : On error, log and exit
```

**Diagram sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### Route Organization
- Authentication routes under /api/auth:
  - POST /api/auth/register: Validates input, checks uniqueness, hashes password, creates user, generates JWT.
  - POST /api/auth/login: Validates credentials, compares password, generates JWT.
  - GET /api/auth/me: Verifies token and returns user profile.
- Matching routes under /api/match:
  - POST /api/match/single: Upload single PDF, extracts text, analyzes match, stores analysis.
  - POST /api/match/multi: Upload multiple PDFs, analyzes each, sorts results, stores analysis.
  - POST /api/match/ats: Upload PDF, performs ATS-specific scoring, stores analysis.
  - GET /api/match/history: Retrieves recent analysis history for the authenticated user.

```mermaid
graph LR
subgraph "Auth Routes"
Reg["POST /api/auth/register"]
Log["POST /api/auth/login"]
Me["GET /api/auth/me"]
end
subgraph "Match Routes"
Sin["POST /api/match/single"]
Mul["POST /api/match/multi"]
Ats["POST /api/match/ats"]
Hist["GET /api/match/history"]
end
AuthMW["Auth Middleware"] --> Sin
AuthMW --> Mul
AuthMW --> Ats
AuthMW --> Hist
Reg --> DBU["User Model"]
Log --> DBU
Me --> DBU
Sin --> DBA["Analysis Model"]
Mul --> DBA
Ats --> DBA
Hist --> DBA
```

**Diagram sources**
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

**Section sources**
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

### Health Check Endpoint
- GET /api/health responds with a simple JSON payload containing status and timestamp.

**Section sources**
- [server.js:22-25](file://server/server.js#L22-L25)

### Centralized Error Handling
- Global error handler catches unhandled errors.
- Special-case handling for PDF file type validation errors.
- Logs error details and returns appropriate HTTP status codes.

**Section sources**
- [server.js:27-34](file://server/server.js#L27-L34)

### Authentication Middleware
- Extracts Authorization header, verifies JWT signature, and attaches user ID to the request.
- Returns 401 for missing/expired/invalid tokens.

**Section sources**
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

### PDF Parsing and Matching Utilities
- PDF parsing extracts text from uploaded buffers.
- Matching engine tokenizes text, extracts n-grams, identifies keywords, computes category scores, and generates suggestions.

**Section sources**
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)

### Models
- User model includes name, email, password with pre-save hashing and password comparison method.
- Analysis model stores user references, job details, and per-resume results including scores and suggestions.

**Section sources**
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

## Dependency Analysis
The server relies on the following external libraries:
- Express for HTTP routing and middleware support.
- Mongoose for MongoDB ODM and connection management.
- Dotenv for environment variable loading.
- Bcryptjs for password hashing.
- Jsonwebtoken for JWT token generation and verification.
- Multer for multipart/form-data handling (PDF uploads).
- Pdf-parse for extracting text from PDFs.

```mermaid
graph TB
App["server.js"] --> Express["express"]
App --> CORS["cors"]
App --> Dotenv["dotenv"]
App --> Mongoose["mongoose"]
App --> JWT["jsonwebtoken"]
App --> Bcrypt["bcryptjs"]
App --> Multer["multer"]
App --> PDFParse["pdf-parse"]
RAuth["routes/auth.js"] --> JWT
RAuth --> UserM["models/User.js"]
RMatch["routes/match.js"] --> Multer
RMatch --> PDFParse
RMatch --> Matcher["utils/matcher.js"]
RMatch --> AnalysisM["models/Analysis.js"]
RMatch --> AuthMW["middleware/auth.js"]
```

**Diagram sources**
- [server.js:1-6](file://server/server.js#L1-L6)
- [package.json:9-18](file://server/package.json#L9-L18)
- [auth.js:1-4](file://server/routes/auth.js#L1-L4)
- [match.js:1-6](file://server/routes/match.js#L1-L6)
- [User.js:1-2](file://server/models/User.js#L1-L2)
- [Analysis.js:1-2](file://server/models/Analysis.js#L1-L2)
- [auth.js:1-1](file://server/middleware/auth.js#L1-L1)
- [matcher.js:1-1](file://server/utils/matcher.js#L1-L1)
- [pdfParser.js:1-1](file://server/utils/pdfParser.js#L1-L1)

**Section sources**
- [package.json:9-18](file://server/package.json#L9-L18)

## Performance Considerations
- Body parsing limits are set to accommodate larger PDF uploads.
- PDF parsing and matching involve text processing; consider caching or rate limiting for high traffic.
- Mongoose models use indexes implicitly via unique fields; ensure appropriate indexing for frequent queries.
- Token verification is lightweight; keep JWT secret secure and rotate periodically.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- MongoDB connection failures: Verify MONGO_URI and local MongoDB availability; check logs for connection errors.
- Authentication errors: Confirm Authorization header format and JWT validity; ensure JWT_SECRET matches environment.
- PDF upload errors: Validate file type and size limits; handle "Only PDF files are allowed" errors.
- Route errors: Review route-specific validations and ensure required fields are present.

**Section sources**
- [db.js:8-11](file://server/config/db.js#L8-L11)
- [auth.js:16-18](file://server/middleware/auth.js#L16-L18)
- [match.js:13-19](file://server/routes/match.js#L13-L19)
- [server.js:27-34](file://server/server.js#L27-L34)

## Conclusion
The server architecture is modular, well-structured, and follows common Express.js patterns. It integrates authentication, PDF processing, and matching logic while maintaining clear separation of concerns through middleware, routes, models, and utilities. The centralized error handling and health check endpoint provide operational visibility, and the Mongoose integration ensures robust data persistence.