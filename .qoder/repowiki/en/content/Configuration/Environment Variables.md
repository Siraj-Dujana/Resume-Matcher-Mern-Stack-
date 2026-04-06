# Environment Variables

<cite>
**Referenced Files in This Document**
- [server.js](file://server/server.js)
- [db.js](file://server/config/db.js)
- [auth.js](file://server/middleware/auth.js)
- [auth.js](file://server/routes/auth.js)
- [api.ts](file://client/src/lib/api.ts)
- [vite.config.ts](file://client/vite.config.ts)
- [package.json](file://server/package.json)
- [package.json](file://client/package.json)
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
This document provides comprehensive guidance for environment variable configuration across both the frontend (React/Vite) and backend (Node.js/Express) components of the Resume Matcher application. It covers required variables for database connectivity, JWT secrets, API endpoints, and security configurations, explains differences between development and production environments, and outlines secure practices for managing sensitive configuration.

## Project Structure
The application consists of:
- Frontend: React SPA built with Vite, communicating with the backend via Axios and a local proxy during development.
- Backend: Node.js/Express server using environment variables for database connections and JWT signing/secrets.
- Optional serverless API module that demonstrates environment-driven configuration and database connection caching.

```mermaid
graph TB
subgraph "Client (Frontend)"
Vite[Vite Dev Server]
Proxy["Proxy '/api' to backend"]
Axios[Axios Client]
end
subgraph "Server (Backend)"
Express[Express App]
DB[(MongoDB)]
JWT[JWT Secret]
end
subgraph "Optional Serverless API"
API_Module["API Module"]
API_DB[(MongoDB)]
API_JWT[JWT Secret]
end
Vite --> Proxy
Proxy --> Express
Axios --> Proxy
Express --> DB
Express --> JWT
API_Module --> API_DB
API_Module --> API_JWT
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [index.js:1-365](file://api/index.js#L1-L365)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [vite.config.ts:1-21](file://client/vite.config.ts#L1-L21)
- [index.js:1-365](file://api/index.js#L1-L365)

## Core Components
This section enumerates all environment variables used across the application and their roles.

- Database connection
  - MONGO_URI: MongoDB connection string used by the backend server and the optional serverless API module.
  - Default fallbacks:
    - Backend: mongodb://127.0.0.1:27017/resume-matcher
    - Serverless API: mongodb://127.0.0.1:27017/resume-matcher

- Authentication and security
  - JWT_SECRET: Secret key used to sign and verify JWT tokens for authentication.
  - Default fallback: resume-matcher-jwt-secret-key-dev

- Server runtime
  - PORT: Port on which the backend server listens (defaults to 5000 if unset).

- Client-side runtime
  - Development proxy target: http://localhost:5000 (used by Vite dev server to forward API requests).

Notes:
- The frontend Axios client uses a relative base path (/api) and relies on the Vite proxy to reach the backend during development.
- Production deployments should configure the frontend to point to the production backend endpoint and ensure environment variables are injected appropriately.

**Section sources**
- [db.js:3-11](file://server/config/db.js#L3-L11)
- [auth.js:1-19](file://server/middleware/auth.js#L1-L19)
- [server.js:8-11](file://server/server.js#L8-L11)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)
- [vite.config.ts:12-19](file://client/vite.config.ts#L12-L19)
- [index.js:9-11](file://api/index.js#L9-L11)

## Architecture Overview
The environment variable loading and usage flow across the application:

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Vite as "Vite Dev Server"
participant Proxy as "Local Proxy"
participant Server as "Express Server"
participant DB as "MongoDB"
participant JWT as "JWT Secret"
Client->>Vite : Request page
Vite->>Proxy : Forward "/api" requests
Proxy->>Server : Forward to backend
Server->>Server : Load env vars (dotenv)
Server->>DB : Connect using MONGO_URI
DB-->>Server : Connection OK
Server->>JWT : Verify/Sign tokens using JWT_SECRET
Server-->>Proxy : API response
Proxy-->>Vite : Response
Vite-->>Client : Rendered page
```

**Diagram sources**
- [server.js:8-11](file://server/server.js#L8-L11)
- [db.js:3-11](file://server/config/db.js#L3-L11)
- [auth.js:1-19](file://server/middleware/auth.js#L1-L19)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)
- [vite.config.ts:12-19](file://client/vite.config.ts#L12-L19)

## Detailed Component Analysis

### Backend Environment Variables
- Database connection
  - Variable: MONGO_URI
  - Usage: Loaded in server startup and used to connect to MongoDB.
  - Fallback: mongodb://127.0.0.1:27017/resume-matcher
  - Implication: Ensure the URI includes credentials and database name in production.

- Authentication
  - Variable: JWT_SECRET
  - Usage: Used to sign and verify JWT tokens for protected routes.
  - Fallback: resume-matcher-jwt-secret-key-dev
  - Security: Never commit secrets to source control; use deployment-specific secrets.

- Server runtime
  - Variable: PORT
  - Usage: Determines the listening port for the Express server.
  - Fallback: 5000

- dotenv integration
  - The server loads environment variables via dotenv at startup.

**Section sources**
- [db.js:3-11](file://server/config/db.js#L3-L11)
- [auth.js:1-19](file://server/middleware/auth.js#L1-L19)
- [server.js:8-11](file://server/server.js#L8-L11)

### Frontend Environment Variables
- API base path
  - The Axios client sets a relative base path (/api), enabling the Vite dev server to proxy requests to the backend during development.

- Development proxy
  - Vite dev server proxies "/api" to http://localhost:5000 by default.
  - Adjust the proxy target in development as needed.

- Production considerations
  - In production, the frontend must be served behind a reverse proxy or static hosting that forwards "/api" to the production backend endpoint.
  - Environment variables are not applicable for the frontend in this codebase; configuration is handled via build and deployment.

**Section sources**
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)
- [vite.config.ts:12-19](file://client/vite.config.ts#L12-L19)

### Optional Serverless API Module
- Database and JWT configuration
  - The module defines MONGO_URI and JWT_SECRET similarly to the backend, with identical fallbacks.
  - Uses a cached database connection to reuse connections in serverless environments.

- Operational differences
  - Uses Express app export for serverless deployment.
  - Includes additional route handlers for authentication and matching.

**Section sources**
- [index.js:9-11](file://api/index.js#L9-L11)
- [index.js:13-20](file://api/index.js#L13-L20)

## Dependency Analysis
Environment variables dependencies across components:

```mermaid
graph LR
MONGO_URI["MONGO_URI"] --> DB_Connect["Database Connection"]
JWT_SECRET["JWT_SECRET"] --> Auth_MW["Auth Middleware"]
PORT["PORT"] --> Server_Listen["Server Listen"]
BASE_API["Axios Base Path (/api)"] --> Client_Proxy["Vite Proxy"]
Proxy_Target["Proxy Target (localhost:5000)"] --> Backend["Backend Server"]
DB_Connect --> Express_Server["Express Server"]
Auth_MW --> Express_Server
Backend --> Express_Server
```

**Diagram sources**
- [db.js:3-11](file://server/config/db.js#L3-L11)
- [auth.js:1-19](file://server/middleware/auth.js#L1-L19)
- [server.js:8-11](file://server/server.js#L8-L11)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)
- [vite.config.ts:12-19](file://client/vite.config.ts#L12-L19)

**Section sources**
- [db.js:3-11](file://server/config/db.js#L3-L11)
- [auth.js:1-19](file://server/middleware/auth.js#L1-L19)
- [server.js:8-11](file://server/server.js#L8-L11)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)
- [vite.config.ts:12-19](file://client/vite.config.ts#L12-L19)

## Performance Considerations
- Database connection caching
  - The optional serverless API module caches the database connection to reduce cold-start overhead and improve responsiveness.
  - Recommendation: Apply similar caching strategies in production deployments where appropriate.

- JWT secret strength
  - Use a cryptographically strong, random secret for JWT_SECRET in production.
  - Rotate secrets periodically and revoke active sessions after rotation.

- Environment variable validation
  - Validate required variables at startup to fail fast on misconfiguration.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common environment variable issues and resolutions:

- MongoDB connection failures
  - Symptom: Backend logs indicate connection errors.
  - Checks:
    - Confirm MONGO_URI includes host, port, database name, and credentials.
    - Verify network accessibility and firewall rules.
    - Ensure the database service is running and accepting connections.

- JWT authentication errors
  - Symptom: 401 responses on protected routes.
  - Checks:
    - Ensure JWT_SECRET matches across all instances.
    - Verify token issuance and verification endpoints are reachable.
    - Confirm the Authorization header format is Bearer <token>.

- Development proxy issues
  - Symptom: Frontend cannot reach backend APIs.
  - Checks:
    - Confirm Vite proxy target matches the backend port.
    - Verify the backend is running and listening on the expected port.

- dotenv not loading
  - Symptom: Variables appear undefined in the server.
  - Checks:
    - Ensure dotenv is imported and initialized at server startup.
    - Verify the .env file path and permissions.

**Section sources**
- [db.js:3-11](file://server/config/db.js#L3-L11)
- [auth.js:1-19](file://server/middleware/auth.js#L1-L19)
- [server.js:8-11](file://server/server.js#L8-L11)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)
- [vite.config.ts:12-19](file://client/vite.config.ts#L12-L19)

## Conclusion
Environment variables are central to configuring the Resume Matcher application’s database connectivity, authentication, and runtime behavior. By adhering to the variable names and defaults documented here, implementing secure storage practices, and validating configurations during deployment, teams can ensure reliable operation across development and production environments.