# Deployment

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [client/package.json](file://client/package.json)
- [server/package.json](file://server/package.json)
- [client/vite.config.ts](file://client/vite.config.ts)
- [server/server.js](file://server/server.js)
- [server/config/db.js](file://server/config/db.js)
- [server/middleware/auth.js](file://server/middleware/auth.js)
- [server/routes/auth.js](file://server/routes/auth.js)
- [server/routes/match.js](file://server/routes/match.js)
- [server/models/User.js](file://server/models/User.js)
- [server/models/Analysis.js](file://server/models/Analysis.js)
- [server/utils/pdfParser.js](file://server/utils/pdfParser.js)
- [server/utils/matcher.js](file://server/utils/matcher.js)
- [client/src/lib/api.ts](file://client/src/lib/api.ts)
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
This document provides production-grade deployment guidance for the Resume Matcher application. It covers building and optimizing the frontend and backend, configuring environment variables and static file serving, deploying and securing the database with MongoDB Atlas, containerizing with Docker, choosing cloud platforms, setting up CI/CD, managing SSL certificates, monitoring, rollbacks, performance tuning, and scaling for high traffic.

## Project Structure
The project consists of:
- Frontend (React + Vite): Built via Vite into optimized static assets under client/dist.
- Backend (Express + Mongoose): Serves APIs, handles authentication, file uploads, and PDF parsing.
- Shared dependencies: Root package.json lists shared runtime dependencies.

```mermaid
graph TB
subgraph "Client (Vite Build)"
C_DIST["client/dist/*"]
C_VITE["client/vite.config.ts"]
end
subgraph "Server (Express)"
S_MAIN["server/server.js"]
S_DB["server/config/db.js"]
S_AUTH_MW["server/middleware/auth.js"]
S_ROUTES["server/routes/*.js"]
S_MODELS["server/models/*.js"]
S_UTILS["server/utils/*.js"]
end
subgraph "Shared Dependencies"
ROOT_PKG["package.json"]
CLIENT_PKG["client/package.json"]
SERVER_PKG["server/package.json"]
end
C_VITE --> C_DIST
S_MAIN --> S_DB
S_MAIN --> S_ROUTES
S_ROUTES --> S_AUTH_MW
S_ROUTES --> S_MODELS
S_ROUTES --> S_UTILS
ROOT_PKG -.-> S_MAIN
CLIENT_PKG -.-> C_VITE
SERVER_PKG -.-> S_MAIN
```

**Diagram sources**
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [server/utils/matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [package.json:1-16](file://package.json#L1-L16)
- [client/package.json:1-35](file://client/package.json#L1-L35)
- [server/package.json:1-20](file://server/package.json#L1-20)

**Section sources**
- [package.json:1-16](file://package.json#L1-L16)
- [client/package.json:1-35](file://client/package.json#L1-L35)
- [server/package.json:1-20](file://server/package.json#L1-L20)
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [server/server.js:1-45](file://server/server.js#L1-L45)

## Core Components
- Production build
  - Frontend: Use Vite’s production build to generate optimized static assets. Serve these assets via a reverse proxy or CDN in front of the Express server.
  - Backend: Run the Express server with NODE_ENV=production and appropriate process manager (PM2 recommended).
- Environment configuration
  - Backend loads environment variables via dotenv and exposes required keys for database connectivity and JWT signing.
  - Frontend communicates with the backend through a base path proxy configured during development; in production, configure a reverse proxy to route /api to the backend service.
- Static file serving
  - Serve client/dist as static assets. Configure cache headers and gzip/brotli compression at the proxy level.
- Database
  - MongoDB connection is established via MONGO_URI. Use MongoDB Atlas for production with replica sets and network access controls.
- Authentication and security
  - JWT-based authentication with secret rotation and HTTPS enforcement.
- File uploads and PDF processing
  - Multer memory storage with size limits; PDF parsing handled by pdf-parse.

**Section sources**
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

## Architecture Overview
The production architecture separates concerns:
- Reverse proxy (nginx/Caddy/Vercel/Cloudflare) terminates TLS, serves static assets, and proxies /api to the backend.
- Backend (Express) authenticates requests, validates uploads, parses PDFs, and persists analysis results.
- Database (MongoDB Atlas) stores users and analysis records.

```mermaid
graph TB
U["User Browser"]
RP["Reverse Proxy<br/>TLS Termination<br/>Static Assets"]
FE["Frontend Static<br/>client/dist"]
BE["Backend Express<br/>server/server.js"]
DB["MongoDB Atlas"]
U --> RP
RP --> FE
RP --> BE
BE --> DB
BE --> RP
```

**Diagram sources**
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)

## Detailed Component Analysis

### Frontend Build and Static Serving
- Build command: Use Vite’s production build to generate client/dist with optimized assets and index.html.
- Static serving: Serve client/dist via the reverse proxy. Enable long-lived caching for assets and short-lived caching for index.html.
- Base path: The frontend axios client uses a base path that aligns with the reverse proxy’s /api routing.

```mermaid
flowchart TD
Start(["Developer runs Vite build"]) --> Dist["Generate client/dist"]
Dist --> Proxy["Reverse Proxy serves static assets"]
Proxy --> Users["Users receive optimized frontend"]
```

**Diagram sources**
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

**Section sources**
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

### Backend Startup and Health Checks
- Startup: Loads environment variables, connects to MongoDB, and starts the HTTP server on the configured port.
- Health endpoint: Provides a lightweight /api/health for load balancers and monitoring systems.

```mermaid
sequenceDiagram
participant Proc as "Process Manager"
participant Env as "Environment"
participant DB as "MongoDB"
participant App as "Express App"
Proc->>Env : Load env vars
Proc->>App : Initialize app
App->>DB : Connect via MONGO_URI
DB-->>App : OK
App->>Proc : Listen on PORT
```

**Diagram sources**
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)

**Section sources**
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)

### Authentication Flow
- Registration/Login: Validates input, checks uniqueness, hashes passwords, and issues JWT with expiration.
- Protected routes: Middleware verifies Authorization header and decodes JWT to attach user ID to the request.
- Client-side: Axios interceptor attaches Authorization header when present; clears session on 401.

```mermaid
sequenceDiagram
participant Client as "Browser"
participant API as "Auth Routes"
participant MW as "Auth Middleware"
participant DB as "MongoDB"
Client->>API : POST /api/auth/register
API->>DB : Create user (hashed password)
DB-->>API : OK
API-->>Client : { token, user }
Client->>API : POST /api/auth/login
API->>DB : Find user + compare password
DB-->>API : OK
API-->>Client : { token, user }
Client->>API : GET /api/auth/me
API->>MW : Verify token
MW->>DB : Lookup user
DB-->>MW : OK
MW-->>Client : { user }
```

**Diagram sources**
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

**Section sources**
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

### Match and ATS Analysis Pipeline
- Upload handling: Multer accepts PDFs up to a configured size with MIME filtering.
- PDF parsing: Extracts text from uploaded buffers.
- Matching: Computes keyword matches, category scores, and suggestions.
- Persistence: Stores analysis results linked to the authenticated user.

```mermaid
flowchart TD
A["POST /api/match/single"] --> B["Multer upload"]
B --> C["Parse PDF text"]
C --> D["Compute matches and scores"]
D --> E["Persist Analysis record"]
E --> F["Return JSON result"]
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

### Database Model Overview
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
enum type
string jobTitle
string jobDescription
jsonb resumes
datetime createdAt
datetime updatedAt
}
USER ||--o{ ANALYSIS : "creates"
```

**Diagram sources**
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

**Section sources**
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

## Dependency Analysis
- Runtime dependencies are declared at the root and per-service levels. Ensure production installs exclude devDependencies.
- Frontend depends on React and Vite; backend depends on Express, Mongoose, and JWT utilities.
- Reverse proxy sits in front of the backend to handle TLS termination and static assets.

```mermaid
graph LR
ROOT["Root package.json"] --> SRV["server/package.json"]
ROOT --> CLI["client/package.json"]
SRV --> EXP["express"]
SRV --> MON["mongoose"]
SRV --> JWT["jsonwebtoken"]
SRV --> AX["axios (frontend usage)"]
```

**Diagram sources**
- [package.json:1-16](file://package.json#L1-L16)
- [client/package.json:1-35](file://client/package.json#L1-L35)
- [server/package.json:1-20](file://server/package.json#L1-L20)

**Section sources**
- [package.json:1-16](file://package.json#L1-L16)
- [client/package.json:1-35](file://client/package.json#L1-L35)
- [server/package.json:1-20](file://server/package.json#L1-L20)

## Performance Considerations
- Build optimization
  - Enable minification and chunk splitting in Vite for production builds.
  - Preload critical resources and defer non-critical JS.
- Network and caching
  - Configure long cache TTLs for immutable assets; short cache for HTML.
  - Enable gzip/brotli compression at the reverse proxy.
- Backend scaling
  - Use a process manager (PM2) behind a reverse proxy for horizontal scaling.
  - Tune Node.js heap size and cluster workers based on CPU cores.
- Database
  - Use MongoDB Atlas with read replicas and proper indexing for user and analysis collections.
  - Limit query projections and pagination for history endpoints.
- File uploads
  - Keep Multer memory buffer sizes reasonable; consider streaming to object storage for very large files.
- Monitoring
  - Add health checks, error logging, and metrics collection at the reverse proxy and application layers.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- MongoDB connection failures
  - Verify MONGO_URI and network access from the backend host to Atlas.
  - Confirm environment injection and fallback defaults are not masking misconfiguration.
- JWT errors
  - Ensure JWT_SECRET is set consistently across deployments and rotated periodically.
  - Check token expiration and client Authorization header propagation.
- PDF parsing errors
  - Confirm uploaded files are valid PDFs and not image-based scans.
  - Validate buffer handling and size limits.
- CORS and proxy misconfiguration
  - Ensure reverse proxy forwards /api to the backend and preserves headers.
- Health checks
  - Use the /api/health endpoint to validate backend readiness.

**Section sources**
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [server/server.js:22-25](file://server/server.js#L22-L25)

## Conclusion
Deploying Resume Matcher in production requires careful attention to frontend build optimization, secure backend configuration, robust database connectivity, and scalable infrastructure. By following the outlined practices—reverse proxy TLS termination, environment-driven configuration, MongoDB Atlas hardening, containerization, CI/CD automation, monitoring, and performance tuning—you can achieve a reliable, secure, and scalable platform.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables Reference
- Backend
  - MONGO_URI: MongoDB connection string
  - JWT_SECRET: Secret for signing JWTs
  - PORT: Listening port for the server
- Frontend
  - Base path for API is configured in the Vite proxy and axios client; ensure reverse proxy routes /api to the backend.

**Section sources**
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

### Database Deployment with MongoDB Atlas
- Provision a cluster, enable network access, and configure a dedicated user with minimal privileges.
- Use a strong MONGO_URI with TLS enabled and replica set parameters.
- Backups: Enable automated backups and test point-in-time recovery procedures.
- Indexes: Create indexes on user email and analysis user references for fast lookups.

**Section sources**
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/models/User.js:1-38](file://server/models/User.js#L1-L38)
- [server/models/Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### Containerization with Docker
- Build two containers:
  - Frontend: Nginx serving client/dist with reverse proxy to backend.
  - Backend: Node.js app listening on PORT with MONGO_URI injected.
- Compose example:
  - Define services for nginx, node, and mongodb.
  - Mount volumes for logs and persistent data if needed.
  - Expose only necessary ports and run unprivileged where possible.

[No sources needed since this section provides general guidance]

### Cloud Deployment Platforms
- Platform choices: Choose a PaaS or IaaS provider that supports containerized workloads and managed databases.
- Networking: Place backend and database in the same region for low latency.
- Secrets management: Store MONGO_URI and JWT_SECRET in platform-native secrets managers.

[No sources needed since this section provides general guidance]

### CI/CD Pipeline Setup
- Build stages: Lint, test, frontend build, backend build.
- Release stages: Push images to registry, deploy to staging, promote to production after health checks.
- Rollback: Maintain image tags and blue/green or rolling updates with health checks.

[No sources needed since this section provides general guidance]

### SSL Certificate Configuration
- Terminate TLS at the reverse proxy using managed certificates or ACME automation.
- Redirect HTTP to HTTPS and enforce HSTS.
- Rotate certificates proactively and monitor expiry.

[No sources needed since this section provides general guidance]

### Monitoring and Observability
- Application: Track error rates, response times, and throughput.
- Infrastructure: Monitor CPU, memory, disk, and network utilization.
- Database: Watch slow queries, connections, and replica lag.
- Alerts: Configure threshold-based alerts and runbooks for common incidents.

[No sources needed since this section provides general guidance]

### Rollback Procedures
- Maintain at least two recent releases.
- Use blue/green or rolling deploys with health checks.
- Keep database migration scripts reversible and tested.

[No sources needed since this section provides general guidance]

### Scaling Considerations
- Horizontal scaling: Run multiple backend instances behind a load balancer.
- Statelessness: Keep sessions and uploads out of process memory; use external storage if needed.
- Database: Use read replicas for analytics and background jobs; shard if necessary.
- CDN: Offload static assets to a CDN for global performance.

[No sources needed since this section provides general guidance]