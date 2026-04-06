# Database Configuration

<cite>
**Referenced Files in This Document**
- [db.js](file://server/config/db.js)
- [server.js](file://server/server.js)
- [User.js](file://server/models/User.js)
- [Analysis.js](file://server/models/Analysis.js)
- [auth.js](file://server/routes/auth.js)
- [match.js](file://server/routes/match.js)
- [auth.js](file://server/middleware/auth.js)
- [package.json](file://server/package.json)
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
This document provides comprehensive database configuration guidance for the project’s MongoDB backend. It covers connection setup, Mongoose configuration, model definitions, indexing strategies, error handling, migration procedures, connection retry logic, performance tuning, and both local development and MongoDB Atlas cloud connectivity options.

## Project Structure
The database configuration is centralized in the server module with the following key areas:
- Connection initialization and lifecycle
- Mongoose models for User and Analysis
- Route handlers that persist data via Mongoose
- Environment-driven configuration for connection strings and secrets

```mermaid
graph TB
subgraph "Server"
S["server.js"]
C["config/db.js"]
U["models/User.js"]
A["models/Analysis.js"]
RA["routes/auth.js"]
RM["routes/match.js"]
MW["middleware/auth.js"]
end
S --> C
S --> RA
S --> RM
RA --> U
RM --> U
RM --> A
RM --> MW
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

## Core Components
- Database connection: Establishes a MongoDB connection using Mongoose with environment-driven URI and robust error handling.
- Models: Define schemas for User and Analysis with validation, hashing, and embedded structures.
- Routes: Persist data to MongoDB and enforce authentication.
- Middleware: Provides JWT-based authentication and secret management.

Key implementation references:
- Connection setup and error handling: [db.js:3-12](file://server/config/db.js#L3-L12)
- User model with pre-save hooks and password comparison: [User.js:26-35](file://server/models/User.js#L26-L35)
- Analysis model with nested arrays and embedded documents: [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)
- Route persistence and error handling: [auth.js:26](file://server/routes/auth.js#L26), [match.js:39](file://server/routes/match.js#L39), [match.js:94](file://server/routes/match.js#L94), [match.js:156](file://server/routes/match.js#L156)

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)

## Architecture Overview
The application initializes the database connection during server startup, then exposes REST endpoints that read/write to MongoDB via Mongoose models.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "Express Server"
participant DB as "MongoDB"
Client->>Server : "POST /api/auth/register"
Server->>Server : "Validate input"
Server->>DB : "Mongoose User.create()"
DB-->>Server : "User document"
Server-->>Client : "Token + User"
Client->>Server : "POST /api/match/single"
Server->>Server : "Authenticate + Parse PDF"
Server->>DB : "Mongoose Analysis.create()"
DB-->>Server : "Analysis document"
Server-->>Client : "Analysis result"
```

**Diagram sources**
- [server.js:37-42](file://server/server.js#L37-L42)
- [auth.js:9-38](file://server/routes/auth.js#L9-L38)
- [match.js:23-64](file://server/routes/match.js#L23-L64)
- [User.js:37](file://server/models/User.js#L37)
- [Analysis.js:39](file://server/models/Analysis.js#L39)

## Detailed Component Analysis

### Database Connection Setup
- Connection string source: Environment variable with fallback to a local default.
- Connection lifecycle: Attempted at server startup; failure exits the process.
- No explicit connection pooling options are configured in code.

Operational references:
- Connection attempt and logging: [db.js:4-11](file://server/config/db.js#L4-L11)
- Startup orchestration: [server.js:37-42](file://server/server.js#L37-L42)

```mermaid
flowchart TD
Start(["Server start"]) --> LoadEnv["Load environment variables"]
LoadEnv --> Connect["Connect to MongoDB"]
Connect --> Success{"Connected?"}
Success --> |Yes| Ready["Server ready"]
Success --> |No| LogErr["Log error and exit process"]
```

**Diagram sources**
- [db.js:4-11](file://server/config/db.js#L4-L11)
- [server.js:37-42](file://server/server.js#L37-L42)

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [server.js:1-45](file://server/server.js#L1-L45)

### Mongoose Configuration and Options
- Default Mongoose options: Not explicitly overridden in code.
- Recommended production options (not currently set):
  - Enable retryWrites and retryReads for replica sets
  - Configure connection pool size and timeouts
  - Enable useUnifiedTopology and useNewUrlParser (already default in newer versions)
  - Add serverSelectionTimeoutMS and socketTimeoutMS for resilience

Implementation references:
- Default Mongoose connect call: [db.js:6](file://server/config/db.js#L6)
- Dependencies: [package.json:9-18](file://server/package.json#L9-L18)

**Section sources**
- [db.js:6](file://server/config/db.js#L6)
- [package.json:1-20](file://server/package.json#L1-L20)

### Model Definitions

#### User Model
- Fields and validation:
  - Name: required, trimmed, max length constraint
  - Email: required, unique, lowercased, trimmed
  - Password: required, minimum length, hidden from queries by default
- Pre-save hook: Hashes password using bcrypt with a configurable salt round count.
- Instance method: Compares candidate passwords using bcrypt.

References:
- Schema definition: [User.js:4-24](file://server/models/User.js#L4-L24)
- Pre-save hashing: [User.js:26-31](file://server/models/User.js#L26-L31)
- Password comparison: [User.js:33-35](file://server/models/User.js#L33-L35)

```mermaid
classDiagram
class UserModel {
+string name
+string email
+string password
+timestamps
+comparePassword(candidatePassword) bool
}
```

**Diagram sources**
- [User.js:4-35](file://server/models/User.js#L4-L35)

**Section sources**
- [User.js:1-38](file://server/models/User.js#L1-L38)

#### Analysis Model
- Fields and validation:
  - user: ObjectId referencing User, required
  - type: enum of single, multi, ats, required
  - jobTitle: optional string
  - jobDescription: required string
  - resumes: array of embedded documents containing:
    - fileName, text, score, matchedKeywords, missingKeywords, suggestions
    - categoryScores: nested object with numeric scores for skills, experience, education, formatting, relevance
- Timestamps enabled.

References:
- Schema definition: [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

```mermaid
erDiagram
USER {
ObjectId _id PK
string name
string email
string password
}
ANALYSIS {
ObjectId _id PK
ObjectId user FK
string type
string jobTitle
string jobDescription
datetime createdAt
datetime updatedAt
}
USER ||--o{ ANALYSIS : "references"
```

**Diagram sources**
- [User.js:37](file://server/models/User.js#L37)
- [Analysis.js:39](file://server/models/Analysis.js#L39)

**Section sources**
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### Indexing Strategies
- Unique index: Email field in User model enforces uniqueness at the database level.
- Compound indexes (recommended but not present in current code):
  - Compound index on Analysis.user + Analysis.createdAt for history queries
  - Text index on Analysis.jobDescription and embedded resume.text for keyword searches
  - TTL index on createdAt for automatic cleanup of old records (optional)

References:
- Unique email index: [User.js:14](file://server/models/User.js#L14)
- History query pattern: [match.js:182](file://server/routes/match.js#L182)

**Section sources**
- [User.js:14](file://server/models/User.js#L14)
- [match.js:182](file://server/routes/match.js#L182)

### Connection Retry Logic
- Current implementation does not include retry loops or exponential backoff.
- Recommended enhancements:
  - Wrap connectDB in a retry loop with capped attempts and backoff
  - Use serverSelectionTimeoutMS and socketTimeoutMS to improve resilience
  - Graceful degradation or circuit breaker for transient failures

References:
- Single-shot connection: [db.js:4-11](file://server/config/db.js#L4-L11)

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)

### Migration Procedures
- No migration scripts are present in the repository.
- Recommended approach:
  - Use a migrations folder with numbered scripts
  - Apply migrations at startup before routes bind
  - Track applied migrations in a dedicated collection
  - For schema changes, add indexes and data corrections in separate migration steps

[No sources needed since this section provides general guidance]

### Error Handling Strategies
- Connection errors: Logged and cause process exit to prevent undefined behavior.
- Route-level errors: Centralized handler logs unhandled errors and returns appropriate HTTP status codes.
- Validation errors: Explicit checks in routes return 400 with descriptive messages.

References:
- Connection error handling: [db.js:8-11](file://server/config/db.js#L8-L11)
- Global error handler: [server.js:28-34](file://server/server.js#L28-L34)
- Route validation examples: [auth.js:13-19](file://server/routes/auth.js#L13-L19), [match.js:27-29](file://server/routes/match.js#L27-L29)

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)

## Dependency Analysis
- Express server depends on the database connection module and routes.
- Routes depend on models and middleware.
- Models depend on Mongoose.

```mermaid
graph LR
Express["server.js"] --> DB["config/db.js"]
Express --> AuthRoutes["routes/auth.js"]
Express --> MatchRoutes["routes/match.js"]
AuthRoutes --> UserModel["models/User.js"]
MatchRoutes --> UserModel
MatchRoutes --> AnalysisModel["models/Analysis.js"]
MatchRoutes --> AuthMW["middleware/auth.js"]
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

## Performance Considerations
- Connection pooling: Configure poolSize, maxPoolSize, minPoolSize, and connectionTimeoutMS in Mongoose connect options.
- Query optimization: Use projections and sorting on frequently accessed fields (e.g., Analysis.user + createdAt).
- Indexing: Add compound and text indexes for search-heavy workloads.
- Memory usage: Limit uploaded file sizes and query result sets; avoid loading unnecessary fields.
- Atlas-specific: Enable read replicas and use serverSelectionTimeoutMS for resilient reads.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Connection refused:
  - Verify MONGO_URI environment variable and local MongoDB service status.
  - Confirm firewall and network access.
- Authentication failures:
  - Ensure JWT_SECRET is set consistently across environments.
- Duplicate key errors:
  - Unique index on email is enforced; handle duplicate registration gracefully.
- Slow queries:
  - Add indexes for frequent filters and sorts.
- Excessive memory usage:
  - Limit file uploads and query result sizes.

References:
- Environment variables: [db.js:5](file://server/config/db.js#L5), [auth.js:3](file://server/middleware/auth.js#L3)
- Route validations: [auth.js:13-24](file://server/routes/auth.js#L13-L24), [match.js:27-73](file://server/routes/match.js#L27-L73)

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)

## Conclusion
The project establishes a straightforward MongoDB connection using Mongoose, with clear models for User and Analysis and route handlers that persist data. While the current setup is minimal, it provides a solid foundation for adding production-grade features such as connection pooling, retry logic, indexing, and migrations.

## Appendices

### Connection String Formats
- Local development (default fallback): mongodb://127.0.0.1:27017/resume-matcher
- MongoDB Atlas (cloud): mongodb+srv://<user>:<password>@cluster.mongodb.net/<dbname>?retryWrites=true&w=majority

Notes:
- Replace placeholders with actual credentials and cluster details.
- For Atlas, ensure IP whitelist and user credentials are configured.

[No sources needed since this section provides general guidance]

### Environment Variables
- MONGO_URI: MongoDB connection string
- JWT_SECRET: Secret for JWT signing

References:
- [db.js:5](file://server/config/db.js#L5)
- [auth.js:3](file://server/middleware/auth.js#L3)

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)