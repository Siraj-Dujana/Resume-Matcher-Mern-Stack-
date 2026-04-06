# Getting Started

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [client/package.json](file://client/package.json)
- [server/package.json](file://server/package.json)
- [server/server.js](file://server/server.js)
- [server/config/db.js](file://server/config/db.js)
- [server/middleware/auth.js](file://server/middleware/auth.js)
- [server/routes/auth.js](file://server/routes/auth.js)
- [server/routes/match.js](file://server/routes/match.js)
- [server/utils/matcher.js](file://server/utils/matcher.js)
- [server/utils/pdfParser.js](file://server/utils/pdfParser.js)
- [client/src/lib/api.ts](file://client/src/lib/api.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Prerequisites](#prerequisites)
4. [Installation](#installation)
5. [Environment Variables](#environment-variables)
6. [Development Setup](#development-setup)
7. [Initial Verification](#initial-verification)
8. [Basic Usage Examples](#basic-usage-examples)
9. [Architecture Overview](#architecture-overview)
10. [Troubleshooting](#troubleshooting)
11. [Conclusion](#conclusion)

## Introduction
This guide helps you set up and run the Resume Matcher application locally. It covers prerequisites, installation for both frontend and backend, environment configuration, development server startup, verification steps, and common troubleshooting tips. The application consists of:
- A React-based frontend (Vite + TypeScript) that communicates with the backend via Axios.
- A Node.js/Express backend that handles authentication, resume matching, and PDF parsing, storing data in MongoDB.

## Project Structure
The repository is organized into three main parts:
- Root: shared dependencies and metadata
- client/: React frontend built with Vite and TypeScript
- server/: Node.js/Express backend with MongoDB integration

```mermaid
graph TB
subgraph "Root"
R_pkg["package.json"]
end
subgraph "Client"
C_pkg["client/package.json"]
C_api["client/src/lib/api.ts"]
end
subgraph "Server"
S_pkg["server/package.json"]
S_srv["server/server.js"]
S_db["server/config/db.js"]
S_auth_mw["server/middleware/auth.js"]
S_auth_rt["server/routes/auth.js"]
S_match_rt["server/routes/match.js"]
S_match_util["server/utils/matcher.js"]
S_pdf_util["server/utils/pdfParser.js"]
end
R_pkg --> S_pkg
R_pkg --> C_pkg
C_api --> S_auth_rt
C_api --> S_match_rt
S_srv --> S_db
S_srv --> S_auth_rt
S_srv --> S_match_rt
S_match_rt --> S_pdf_util
S_match_rt --> S_match_util
S_auth_rt --> S_auth_mw
```

**Diagram sources**
- [client/package.json:1-35](file://client/package.json#L1-L35)
- [server/package.json:1-20](file://server/package.json#L1-L20)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/utils/matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

**Section sources**
- [client/package.json:1-35](file://client/package.json#L1-L35)
- [server/package.json:1-20](file://server/package.json#L1-L20)
- [server/server.js:1-45](file://server/server.js#L1-L45)

## Prerequisites
Before installing, ensure your machine meets the following requirements:
- Node.js: The backend uses ES modules and requires a modern Node.js version compatible with Express and Mongoose. Confirm your Node.js version supports the dependencies declared in the server package file.
- MongoDB: The backend connects to MongoDB using Mongoose. You can use either:
  - A local MongoDB instance (default fallback URI is provided)
  - A cloud MongoDB service (Atlas) with a connection string
- Git: Optional, but recommended for cloning the repository.

Verification steps:
- Open a terminal and run:
  - node --version
  - npm --version
  - mongod --version (if using a local MongoDB instance)

**Section sources**
- [server/package.json:1-20](file://server/package.json#L1-L20)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)

## Installation
Follow these steps to install and prepare the application:

1. Install root dependencies
   - Navigate to the repository root and install shared dependencies.
   - Command: npm install

2. Install client dependencies
   - Navigate to the client directory and install frontend dependencies.
   - Command: cd client && npm install

3. Install server dependencies
   - Navigate to the server directory and install backend dependencies.
   - Command: cd ../server && npm install

Notes:
- The root package file declares backend dependencies, so installing at the root ensures the server dependencies are available.
- The client uses Vite and TypeScript; the server uses ES modules and dotenv for environment configuration.

**Section sources**
- [package.json:1-16](file://package.json#L1-L16)
- [client/package.json:1-35](file://client/package.json#L1-L35)
- [server/package.json:1-20](file://server/package.json#L1-L20)

## Environment Variables
Configure the following environment variables for the backend:

- Database
  - MONGO_URI: MongoDB connection string. If unset, the backend falls back to a local MongoDB instance.
  - Example value: mongodb://127.0.0.1:27017/resume-matcher

- Authentication
  - JWT_SECRET: Secret key used to sign and verify JSON Web Tokens. Keep this secure and do not commit it to version control.
  - Example value: your-super-secret-jwt-key

- Server
  - PORT: Port number for the backend server. Defaults to 5000 if unset.

Where to place these:
- Create a .env file in the server directory and define the variables above.

Validation:
- The backend reads these variables during startup and logs connection status and errors if misconfigured.

**Section sources**
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/server.js:1-45](file://server/server.js#L1-L45)

## Development Setup
Start the development servers for both frontend and backend:

1. Start the backend server
   - Navigate to the server directory.
   - Command: npm run dev
   - The server starts with nodemon-like watch mode and logs the port it is listening on.

2. Start the frontend development server
   - Navigate to the client directory.
   - Command: npm run dev
   - The frontend starts and opens a development server (commonly http://localhost:5173).

3. Verify connectivity
   - Backend health endpoint: GET http://localhost:5000/api/health
   - Frontend should proxy requests to /api to the backend automatically.

Notes:
- The frontend’s Axios base URL is configured to /api, which Vite proxies to the backend during development.
- The backend enables CORS globally and parses JSON payloads.

**Section sources**
- [server/package.json:5-8](file://server/package.json#L5-L8)
- [client/package.json:6-10](file://client/package.json#L6-L10)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)

## Initial Verification
Perform these checks after starting both servers:

1. Backend health
   - Endpoint: GET http://localhost:5000/api/health
   - Expected: A JSON response indicating the service is running.

2. Database connection
   - Look for a “MongoDB connected successfully” log in the backend terminal.
   - If connection fails, verify MONGO_URI and that MongoDB is running.

3. Frontend access
   - Visit http://localhost:5173 in your browser.
   - You should see the landing page and navigation.

4. Authentication flow
   - Register a new user via the frontend.
   - Log in and confirm the frontend stores a token in local storage.
   - Access protected routes (e.g., profile) to verify token-based authentication.

5. Resume matching
   - Upload a PDF resume and a job description.
   - Review the returned match score and suggestions.

**Section sources**
- [server/server.js:22-25](file://server/server.js#L22-L25)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)

## Basic Usage Examples
Below are typical workflows you can test after setup:

- Register a new user
  - Send a POST request to /api/auth/register with name, email, and password.
  - On success, the backend returns a JWT token and user details.

- Log in
  - Send a POST request to /api/auth/login with email and password.
  - On success, the backend returns a JWT token and user details.

- Single resume match
  - Authenticate and send a multipart/form-data POST to /api/match/single with:
    - resume (PDF file)
    - jobDescription (text)
    - jobTitle (optional)
  - The backend returns a match score, matched and missing keywords, and suggestions.

- Multi-resume comparison
  - Authenticate and send a multipart/form-data POST to /api/match/multi with:
    - resumes (array of up to 10 PDF files)
    - jobDescription (text)
    - jobTitle (optional)
  - The backend returns ranked results for each resume.

- ATS simulation
  - Authenticate and send a multipart/form-data POST to /api/match/ats with:
    - resume (PDF file)
    - jobDescription (text)
    - jobTitle (optional)
  - The backend returns an ATS-style score and a weighted breakdown.

- View history
  - Send a GET request to /api/match/history while authenticated.
  - The backend returns recent analysis records.

**Section sources**
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)

## Architecture Overview
High-level flow of a typical request from the client to the backend:

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Client as "React Client"
participant API as "Axios Client"
participant Server as "Express Server"
participant AuthMW as "Auth Middleware"
participant DB as "MongoDB"
Browser->>Client : "Open app"
Client->>API : "POST /api/auth/register"
API->>Server : "Forward request"
Server->>DB : "Save user"
DB-->>Server : "User saved"
Server-->>API : "Return token + user"
API-->>Client : "Store token in localStorage"
Client->>API : "GET /api/match/history"
API->>Server : "Forward request"
Server->>AuthMW : "Verify JWT"
AuthMW-->>Server : "Authenticated"
Server->>DB : "Fetch analyses"
DB-->>Server : "Analyses"
Server-->>API : "Return analyses"
API-->>Client : "Render history"
```

**Diagram sources**
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js:1-45](file://server/server.js#L1-L45)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [server/routes/match.js:1-195](file://server/routes/match.js#L1-L195)
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)

## Troubleshooting
Common issues and resolutions:

- MongoDB connection fails
  - Symptom: Backend logs a connection error and exits.
  - Checks:
    - Ensure MongoDB is running locally or update MONGO_URI to a valid connection string.
    - Verify network/firewall settings if using a remote database.
  - Reference: [server/config/db.js:1-15](file://server/config/db.js#L1-L15)

- JWT authentication errors
  - Symptom: Requests return 401 Unauthorized or invalid token messages.
  - Checks:
    - Confirm JWT_SECRET is set consistently in the environment.
    - Ensure the frontend includes the Authorization header with the stored token.
  - References:
    - [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
    - [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

- PDF parsing failures
  - Symptom: Backend reports “Failed to parse PDF file” or empty text extraction.
  - Checks:
    - Ensure the uploaded file is a valid PDF and not image-based.
    - Verify the file size is within limits (backend enforces a 5MB limit).
  - References:
    - [server/routes/match.js:10-20](file://server/routes/match.js#L10-L20)
    - [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

- Frontend cannot reach backend
  - Symptom: Network errors when calling /api endpoints.
  - Checks:
    - Confirm the backend is running on the expected port.
    - Verify Vite proxy settings if using a custom backend port.
  - References:
    - [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
    - [server/server.js:1-45](file://server/server.js#L1-L45)

- CORS errors
  - Symptom: Cross-origin requests blocked by the browser.
  - Checks:
    - The backend enables CORS globally; ensure requests originate from the frontend’s development server.
  - Reference: [server/server.js](file://server/server.js#L14)

- Token auto-logout behavior
  - Symptom: Being redirected to the login page after a 401 response.
  - Behavior: The frontend clears local storage and redirects to /login upon receiving a 401.
  - Reference: [client/src/lib/api.ts:16-26](file://client/src/lib/api.ts#L16-L26)

**Section sources**
- [server/config/db.js:1-15](file://server/config/db.js#L1-L15)
- [server/middleware/auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server/routes/match.js:10-20](file://server/routes/match.js#L10-L20)
- [server/utils/pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [client/src/lib/api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server/server.js](file://server/server.js#L14)

## Conclusion
You now have the Resume Matcher application running locally with both frontend and backend. Use the provided endpoints to register, log in, and analyze resumes against job descriptions. If you encounter issues, consult the troubleshooting section and verify your environment variables and database connectivity.