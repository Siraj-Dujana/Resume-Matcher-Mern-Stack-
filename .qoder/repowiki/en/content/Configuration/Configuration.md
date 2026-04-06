# Configuration

<cite>
**Referenced Files in This Document**
- [client/package.json](file://client/package.json)
- [client/vite.config.ts](file://client/vite.config.ts)
- [client/tailwind.config.ts](file://client/tailwind.config.ts)
- [client/postcss.config.js](file://client/postcss.config.js)
- [client/src/lib/api.ts](file://client/src/lib/api.ts)
- [server/package.json](file://server/package.json)
- [server/server.js](file://server/server.js)
- [server/config/db.js](file://server/config/db.js)
- [server/middleware/auth.js](file://server/middleware/auth.js)
- [server/routes/auth.js](file://server/routes/auth.js)
- [server/routes/match.js](file://server/routes/match.js)
- [server/.gitignore](file://server/.gitignore)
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
This document provides comprehensive configuration documentation for the Resume Matcher application. It covers environment variable configuration for both frontend and backend, build configuration using Vite for the React application (TypeScript, Tailwind CSS, and development server), database connectivity via Mongoose and MongoDB Atlas, security settings including JWT secrets and CORS, middleware setup, and deployment considerations for production environments.

## Project Structure
The project consists of two primary parts:
- Frontend (React + Vite): TypeScript-based UI with Tailwind CSS for styling and Axios for API communication.
- Backend (Express + Node.js): REST API with MongoDB integration, JWT-based authentication, and route handlers for user registration/login and resume matching.

```mermaid
graph TB
subgraph "Client (Frontend)"
C_PKG["client/package.json"]
C_VITE["client/vite.config.ts"]
C_TAIL["client/tailwind.config.ts"]
C_POST["client/postcss.config.js"]
C_API["client/src/lib/api.ts"]
end
subgraph "Server (Backend)"
S_PKG["server/package.json"]
S_MAIN["server/server.js"]
S_DB["server/config/db.js"]
S_AUTH_MW["server/middleware/auth.js"]
S_AUTH_ROUTES["server/routes/auth.js"]
S_MATCH_ROUTES["server/routes/match.js"]
end
C_VITE --> C_TAIL
C_VITE --> C_POST
C_API --> S_MAIN
S_MAIN --> S_DB
S_MAIN --> S_AUTH_ROUTES
S_MAIN --> S_MATCH_ROUTES
S_AUTH_ROUTES --> S_AUTH_MW
S_MATCH_ROUTES --> S_AUTH_MW
```

**Diagram sources**
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [client/tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [client/postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)

**Section sources**
- [client/package.json:1-35](file://client/package.json#L1-L35)
- [server/package.json:1-20](file://server/package.json#L1-L20)

## Core Components
This section outlines the configuration pillars of the application.

- Environment Variables
  - Backend loads environment variables via a configuration module and exposes them to runtime components.
  - Frontend relies on Vite’s environment substitution and a local proxy for API requests during development.
  - A dedicated environment file is intentionally ignored by version control for security.

- Build and Tooling
  - Frontend uses Vite with React plugin, TypeScript compilation, and Tailwind CSS pipeline.
  - PostCSS and Autoprefixer are configured for CSS processing.
  - Backend uses Node scripts for development and production startup.

- Database Connectivity
  - MongoDB connection is established using Mongoose with a configurable URI.
  - A fallback URI is provided for local development.

- Security and Authentication
  - JWT secret is loaded from environment variables and enforced by middleware.
  - CORS is enabled broadly for development; adjust for production.
  - API requests automatically attach Authorization headers when a token exists.

- Routing and Middleware
  - Express routes handle authentication and matching endpoints.
  - Multer is configured for PDF uploads with size and MIME-type constraints.
  - Error handling centralizes uncaught exceptions and specific validation errors.

**Section sources**
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [client/tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [client/postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/.gitignore:1-2](file://server/.gitignore#L1-L2)

## Architecture Overview
The frontend communicates with the backend through Axios using a base path that is proxied during development. The backend enforces authentication via JWT and connects to MongoDB for persistence.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant ViteDev as "Vite Dev Server"
participant API as "Express Server"
participant DB as "MongoDB"
Browser->>ViteDev : "GET /"
ViteDev-->>Browser : "Serve React app"
Browser->>ViteDev : "POST /api/auth/login"
ViteDev->>API : "Proxy /api -> http : //localhost : 5000"
API->>DB : "Find user"
DB-->>API : "User record"
API-->>ViteDev : "JWT token"
ViteDev-->>Browser : "Response with token"
Browser->>ViteDev : "Authenticated request with Bearer token"
ViteDev->>API : "Forward with Authorization header"
API-->>ViteDev : "Success or error"
ViteDev-->>Browser : "Response"
```

**Diagram sources**
- [client/vite.config.ts:12-19](file://client/vite.config.ts#L12-L19)
- [client/src/lib/api.ts:3-6](file://client/src/lib/api.ts#L3-L6)
- [server/server.js:19-25](file://server/server.js#L19-L25)
- [server/routes/auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [server/config/db.js:3-12](file://server/config/db.js#L3-L12)

## Detailed Component Analysis

### Frontend Configuration (Vite, TypeScript, Tailwind CSS)
- Scripts and Build
  - Development script runs Vite.
  - Build script compiles TypeScript then bundles with Vite.
  - Preview script serves the production build locally.

- Vite Configuration
  - React plugin enables JSX/TSX support.
  - Path alias resolves @ to the src directory.
  - Development server proxy routes /api to the backend on localhost:5000.

- Tailwind CSS
  - Dark mode strategy via class.
  - Content paths include index and all TS/TSX under src.
  - Extends theme with fonts, colors, border radius, keyframes, and animations.
  - Uses a Tailwind animation plugin.

- PostCSS Pipeline
  - Enables Tailwind CSS and Autoprefixer.

- API Client
  - Base URL set to /api for proxy compatibility.
  - Automatically attaches Authorization header when a token exists.
  - On 401 responses, clears token and redirects to login.

**Section sources**
- [client/package.json:6-10](file://client/package.json#L6-L10)
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [client/tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [client/postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

### Backend Configuration (Express, Mongoose, JWT, CORS)
- Package Scripts
  - Development script watches server.js for changes.
  - Production script starts server.js.

- Environment Loading
  - Environment variables are loaded at startup.

- Middleware and Routes
  - CORS enabled broadly for development.
  - JSON and URL-encoded bodies parsed with size limits.
  - Routes mounted under /api/auth and /api/match.
  - Health check endpoint exposed at /api/health.
  - Centralized error handler for unhandled errors and specific validation messages.

- Database Connection
  - Mongoose connects to MongoDB using MONGO_URI or a default local URI.
  - Logs success or failure and exits on connection error.

- Authentication Middleware
  - Loads JWT_SECRET from environment variables.
  - Validates Authorization header format and verifies JWT signature.
  - Attaches decoded userId to request and continues to next handler.

- Authentication Routes
  - Registration validates presence of required fields and password length, checks uniqueness, creates user, and issues JWT.
  - Login validates credentials, compares hashed passwords, and issues JWT.
  - Profile endpoint decodes token and returns user info.

- Matching Routes
  - Single match: uploads single PDF, extracts text, performs analysis, persists analysis, returns structured results.
  - Multi match: accepts up to 10 PDFs, iterates, analyzes each, sorts by score, persists, returns top-ranked results.
  - ATS simulation: computes weighted ATS score and breakdown, persists analysis, returns results.
  - History: lists recent analyses for the authenticated user.

**Section sources**
- [server/package.json:5-8](file://server/package.json#L5-L8)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)

### Environment Variable Configuration

- Backend Environment Variables
  - MONGO_URI: MongoDB connection string. Defaults to a local database if not provided.
  - JWT_SECRET: Secret key for signing JWT tokens. Defaults to a development value if not provided.
  - PORT: Server port; defaults to 5000 if not provided.
  - DOTENV_PATH: Optional path to load environment variables from a specific file.

- Frontend Environment Variables
  - Vite substitutes environment variables prefixed with VITE_ at build time.
  - During development, Vite proxies /api requests to the backend server.
  - The frontend does not directly consume backend secrets; it authenticates via backend APIs.

- Version Control and Security
  - A dedicated environment file is ignored by version control to prevent secrets from being committed.

**Section sources**
- [server/config/db.js](file://server/config/db.js#L5)
- [server/middleware/auth.js](file://server/middleware/auth.js#L3)
- [server/server.js](file://server/server.js#L11)
- [client/vite.config.ts:14-17](file://client/vite.config.ts#L14-L17)
- [server/.gitignore:1-2](file://server/.gitignore#L1-L2)

### Database Connection Configuration (Mongoose and MongoDB Atlas)
- Local MongoDB
  - Default connection string targets a local MongoDB instance.
  - Useful for development and testing without external dependencies.

- MongoDB Atlas
  - To use Atlas, set MONGO_URI to your Atlas connection string.
  - Ensure the connection string includes credentials and cluster details.
  - Confirm network access and IP whitelisting if connecting from external networks.

- Connection Behavior
  - On successful connection, logs a confirmation message.
  - On failure, logs the error and exits the process to prevent undefined behavior.

**Section sources**
- [server/config/db.js:5-12](file://server/config/db.js#L5-L12)

### Security Settings, CORS, and Middleware Setup
- CORS
  - Enabled broadly for development convenience.
  - For production, configure allowed origins, methods, headers, and credentials explicitly.

- JWT Secrets
  - JWT_SECRET is loaded from environment variables and used to sign and verify tokens.
  - Keep this secret secure and rotate periodically.

- Authentication Middleware
  - Validates Authorization header format and verifies JWT signature.
  - On invalid/expired tokens, responds with 401 Unauthorized.

- Request Body Limits
  - JSON body parsing includes a size limit suitable for typical requests.
  - Multer configuration for PDF uploads sets memory storage and file size limits.

- Error Handling
  - Centralized handler logs unhandled errors and returns generic 500 responses.
  - Specific validation errors (e.g., unsupported file types) return targeted 400 responses.

**Section sources**
- [server/server.js:14-34](file://server/server.js#L14-L34)
- [server/middleware/auth.js:3-19](file://server/middleware/auth.js#L3-L19)
- [server/routes/match.js:10-20](file://server/routes/match.js#L10-L20)

### Deployment Configuration Options
- Backend
  - Use the production start script to launch the server.
  - Set environment variables for MONGO_URI, JWT_SECRET, and PORT.
  - Configure reverse proxy or platform-specific routing to expose /api endpoints.

- Frontend
  - Build the application for production using the provided build script.
  - Serve the built static files behind a reverse proxy or CDN.
  - Ensure the proxy configuration aligns with backend routing (/api).

- Environment-Specific Settings
  - Development: Use local MongoDB and broad CORS for convenience.
  - Staging: Use a staging MongoDB instance and restricted CORS.
  - Production: Use MongoDB Atlas, strict CORS, HTTPS enforcement, and secure JWT secret management.

**Section sources**
- [server/package.json:5-8](file://server/package.json#L5-L8)
- [client/package.json:6-10](file://client/package.json#L6-L10)
- [server/server.js](file://server/server.js#L11)
- [server/config/db.js](file://server/config/db.js#L5)

## Dependency Analysis
This section maps the relationships among configuration components and their runtime dependencies.

```mermaid
graph TB
A["client/src/lib/api.ts"] --> B["server/server.js"]
B --> C["server/config/db.js"]
B --> D["server/routes/auth.js"]
B --> E["server/routes/match.js"]
D --> F["server/middleware/auth.js"]
E --> F
G["client/vite.config.ts"] --> B
H["client/tailwind.config.ts"] --> A
I["client/postcss.config.js"] --> H
```

**Diagram sources**
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [client/tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [client/postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)

**Section sources**
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [client/vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [client/tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [client/postcss.config.js:1-7](file://client/postcss.config.js#L1-L7)

## Performance Considerations
- Upload Handling
  - Multer uses memory storage for uploaded PDFs; consider disk storage for very large files to avoid memory pressure.
  - Adjust file size limits according to expected workload.

- Body Parsing Limits
  - JSON body size limit is set to accommodate larger payloads; monitor usage and adjust as needed.

- Database Connection
  - Ensure MONGO_URI points to a performant MongoDB instance (Atlas recommended for production).
  - Enable connection pooling and appropriate read preferences for scaling.

- Frontend Proxy
  - Keep the development proxy aligned with backend routing to minimize latency during local development.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- MongoDB Connection Issues
  - Verify MONGO_URI correctness and network accessibility.
  - Check for firewall rules and Atlas IP whitelisting if applicable.
  - Confirm the database service is reachable and credentials are valid.

- JWT Authentication Failures
  - Ensure JWT_SECRET matches across frontend and backend.
  - Confirm Authorization header format (Bearer token) and expiration.
  - Validate token issuance and verification logic.

- CORS Errors
  - Broad CORS is enabled for development; restrict origins for production.
  - Verify preflight OPTIONS requests are handled if cross-origin requests require them.

- Upload Validation Errors
  - Only PDF files are accepted; ensure clients send application/pdf MIME type.
  - Respect file size limits and provide user feedback for oversized files.

- Unhandled Errors
  - Review centralized error handler logs for stack traces.
  - Distinguish between generic 500 errors and specific validation errors.

**Section sources**
- [server/config/db.js:5-12](file://server/config/db.js#L5-L12)
- [server/middleware/auth.js:3-19](file://server/middleware/auth.js#L3-L19)
- [server/server.js:28-34](file://server/server.js#L28-L34)
- [server/routes/match.js:13-19](file://server/routes/match.js#L13-L19)

## Conclusion
This configuration documentation consolidates environment variables, build settings, database connectivity, security, and deployment practices for the Resume Matcher application. By adhering to the outlined setup and security guidelines—especially around JWT secrets, CORS, and MongoDB Atlas—you can confidently operate the application across development, staging, and production environments.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Appendix A: Environment Variables Reference
- Backend
  - MONGO_URI: MongoDB connection string
  - JWT_SECRET: Secret key for JWT signing
  - PORT: Server port number

- Frontend
  - VITE_APP_API_BASE_URL: Base URL for API requests (substituted at build time)
  - VITE_APP_PROXY_TARGET: Target for development proxy (used in Vite config)

**Section sources**
- [server/config/db.js](file://server/config/db.js#L5)
- [server/middleware/auth.js](file://server/middleware/auth.js#L3)
- [server/server.js](file://server/server.js#L11)
- [client/vite.config.ts:14-17](file://client/vite.config.ts#L14-L17)
- [client/src/lib/api.ts](file://client/src/lib/api.ts#L4)