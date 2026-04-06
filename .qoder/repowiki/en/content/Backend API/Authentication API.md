# Authentication API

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
- [db-config.js](file://server/config/db.js)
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

## Introduction
This document provides comprehensive API documentation for the authentication system. It covers user registration with email/password validation and bcrypt password hashing, login with JWT token generation and expiration handling, protected route middleware for authentication validation, and profile management endpoints. The documentation includes request/response schemas, error handling scenarios, and practical curl examples for client integration.

## Project Structure
The authentication system spans both the backend server and the frontend client:

- Backend server exposes authentication endpoints and protected routes
- Frontend client manages authentication state and automatically attaches tokens to requests
- MongoDB stores user data with bcrypt password hashing
- JWT provides secure token-based authentication with 7-day expiration

```mermaid
graph TB
subgraph "Client Application"
LoginPage["Login Page<br/>client/src/pages/Login.tsx"]
RegisterPage["Register Page<br/>client/src/pages/Register.tsx"]
AuthContext["Auth Context<br/>client/src/context/AuthContext.tsx"]
ApiClient["API Client<br/>client/src/lib/api.ts"]
end
subgraph "Server Application"
ExpressApp["Express Server<br/>server/server.js"]
AuthRoutes["Auth Routes<br/>server/routes/auth.js"]
AuthMiddleware["Auth Middleware<br/>server/middleware/auth.js"]
UserModel["User Model<br/>server/models/User.js"]
MatchRoutes["Protected Routes<br/>server/routes/match.js"]
DBConfig["Database Config<br/>server/config/db.js"]
end
LoginPage --> AuthContext
RegisterPage --> AuthContext
AuthContext --> ApiClient
ApiClient --> ExpressApp
ExpressApp --> AuthRoutes
ExpressApp --> MatchRoutes
AuthRoutes --> UserModel
MatchRoutes --> AuthMiddleware
ExpressApp --> DBConfig
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)
- [user-model.js:1-38](file://server/models/User.js#L1-L38)
- [api-client.js:1-29](file://client/src/lib/api.ts#L1-L29)
- [auth-context.js:1-82](file://client/src/context/AuthContext.tsx#L1-L82)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth-middleware.js:1-23](file://server/middleware/auth.js#L1-L23)
- [user-model.js:1-38](file://server/models/User.js#L1-L38)
- [api-client.js:1-29](file://client/src/lib/api.ts#L1-L29)
- [auth-context.js:1-82](file://client/src/context/AuthContext.tsx#L1-L82)

## Core Components

### Authentication Endpoints

#### Registration Endpoint
- **POST** `/api/auth/register`
- Validates presence of name, email, and password
- Enforces minimum 6-character password length
- Checks for duplicate email addresses
- Creates new user with bcrypt-hashed password
- Returns JWT token with 7-day expiration

#### Login Endpoint
- **POST** `/api/auth/login`
- Requires both email and password
- Verifies user existence and password using bcrypt comparison
- Generates JWT token with 7-day expiration
- Returns user profile and authentication token

#### Profile Endpoint
- **GET** `/api/auth/me`
- Validates Bearer token from Authorization header
- Decodes JWT and retrieves user information
- Returns current authenticated user profile

**Section sources**
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)

### Authentication Middleware
- Extracts Bearer token from Authorization header
- Validates JWT signature using shared secret
- Attaches decoded user ID to request object
- Handles token expiration and invalid tokens

**Section sources**
- [auth-middleware.js:5-19](file://server/middleware/auth.js#L5-L19)

### User Model and Password Security
- MongoDB schema with unique email constraint
- Pre-save hook for bcrypt password hashing (12 rounds)
- comparePassword method for secure credential verification
- Password field hidden from query results by default

**Section sources**
- [user-model.js:4-35](file://server/models/User.js#L4-L35)

## Architecture Overview

```mermaid
sequenceDiagram
participant Client as "Client Application"
participant AuthAPI as "Auth API"
participant UserModel as "User Model"
participant JWT as "JWT Service"
participant DB as "MongoDB"
Note over Client,AuthAPI : User Registration Flow
Client->>AuthAPI : POST /api/auth/register (name, email, password)
AuthAPI->>AuthAPI : Validate input fields
AuthAPI->>UserModel : Check duplicate email
UserModel->>DB : findOne({ email })
DB-->>UserModel : User not found
UserModel->>UserModel : Hash password with bcrypt
UserModel->>DB : Create user document
DB-->>UserModel : User created
AuthAPI->>JWT : Sign token with 7-day expiry
JWT-->>AuthAPI : Signed token
AuthAPI-->>Client : { token, user }
Note over Client,AuthAPI : User Login Flow
Client->>AuthAPI : POST /api/auth/login (email, password)
AuthAPI->>UserModel : Find user by email
UserModel->>DB : findOne({ email })
DB-->>UserModel : User object
AuthAPI->>UserModel : Compare passwords
UserModel->>UserModel : bcrypt.compare()
UserModel-->>AuthAPI : Password match result
AuthAPI->>JWT : Sign token with 7-day expiry
JWT-->>AuthAPI : Signed token
AuthAPI-->>Client : { token, user }
Note over Client,AuthAPI : Protected Route Access
Client->>AuthAPI : GET /api/auth/me (Authorization : Bearer token)
AuthAPI->>JWT : Verify token
JWT-->>AuthAPI : Decoded payload
AuthAPI->>UserModel : Find user by ID
UserModel->>DB : findById(decoded.userId)
DB-->>UserModel : User object
AuthAPI-->>Client : { user }
```

**Diagram sources**
- [auth.js:8-38](file://server/routes/auth.js#L8-L38)
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)
- [user-model.js:26-35](file://server/models/User.js#L26-L35)
- [auth-middleware.js:5-19](file://server/middleware/auth.js#L5-L19)

## Detailed Component Analysis

### Registration Endpoint Implementation

```mermaid
flowchart TD
Start([Registration Request]) --> ValidateFields["Validate Required Fields"]
ValidateFields --> FieldsValid{"All fields present?"}
FieldsValid --> |No| Return400A["Return 400: All fields required"]
FieldsValid --> |Yes| ValidatePassword["Validate Password Length >= 6"]
ValidatePassword --> PassLength{"Password >= 6 chars?"}
PassLength --> |No| Return400B["Return 400: Password too short"]
PassLength --> |Yes| CheckDuplicate["Check Email Duplicate"]
CheckDuplicate --> EmailExists{"Email exists?"}
EmailExists --> |Yes| Return400C["Return 400: Email already registered"]
EmailExists --> |No| HashPassword["Hash Password with bcrypt"]
HashPassword --> CreateUser["Create User Document"]
CreateUser --> GenerateToken["Generate JWT Token (7 days)"]
GenerateToken --> Return201["Return 201 with token and user"]
Return400A --> End([End])
Return400B --> End
Return400C --> End
Return201 --> End
```

**Diagram sources**
- [auth.js:9-38](file://server/routes/auth.js#L9-L38)
- [user-model.js:26-35](file://server/models/User.js#L26-L35)

#### Request Schema
- **Method**: POST
- **URL**: `/api/auth/register`
- **Headers**: `Content-Type: application/json`
- **Body**:
  ```json
  {
    "name": "string (required)",
    "email": "string (required)",
    "password": "string (required, min 6 characters)"
  }
  ```

#### Response Schema
- **Success (201)**:
  ```json
  {
    "token": "string",
    "user": {
      "id": "string",
      "name": "string",
      "email": "string"
    }
  }
  ```

- **Errors (400)**:
  - "All fields are required"
  - "Password must be at least 6 characters"
  - "Email already registered"

**Section sources**
- [auth.js:9-38](file://server/routes/auth.js#L9-L38)

### Login Endpoint Implementation

```mermaid
sequenceDiagram
participant Client as "Client"
participant AuthAPI as "Auth API"
participant UserModel as "User Model"
participant JWT as "JWT Service"
participant DB as "MongoDB"
Client->>AuthAPI : POST /api/auth/login
AuthAPI->>AuthAPI : Validate email and password present
AuthAPI->>UserModel : Find user by email (with password)
UserModel->>DB : findOne({ email }).select('+password')
DB-->>UserModel : User document
AuthAPI->>UserModel : Compare passwords
UserModel->>UserModel : bcrypt.compare()
UserModel-->>AuthAPI : Match result
AuthAPI->>JWT : Sign token with 7-day expiry
JWT-->>AuthAPI : Signed token
AuthAPI-->>Client : { token, user }
Note over Client,AuthAPI : Error Scenarios
AuthAPI-->>Client : 400 if missing fields
AuthAPI-->>Client : 401 if user not found or wrong password
```

**Diagram sources**
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)
- [user-model.js:33-35](file://server/models/User.js#L33-L35)

#### Request Schema
- **Method**: POST
- **URL**: `/api/auth/login`
- **Headers**: `Content-Type: application/json`
- **Body**:
  ```json
  {
    "email": "string (required)",
    "password": "string (required)"
  }
  ```

#### Response Schema
- **Success (200)**:
  ```json
  {
    "token": "string",
    "user": {
      "id": "string",
      "name": "string",
      "email": "string"
    }
  }
  ```

- **Errors (400)**:
  - "Email and password are required"

- **Errors (401)**:
  - "Invalid credentials"

**Section sources**
- [auth.js:40-69](file://server/routes/auth.js#L40-L69)

### Protected Route Middleware

```mermaid
flowchart TD
Request([Incoming Request]) --> CheckAuthHeader["Check Authorization Header"]
CheckAuthHeader --> HasHeader{"Has Bearer token?"}
HasHeader --> |No| Return401A["Return 401: Authentication required"]
HasHeader --> |Yes| ExtractToken["Extract Token from Header"]
ExtractToken --> VerifyToken["Verify JWT Signature"]
VerifyToken --> TokenValid{"Token valid?"}
TokenValid --> |No| Return401B["Return 401: Invalid or expired token"]
TokenValid --> |Yes| DecodePayload["Decode User ID from Payload"]
DecodePayload --> AttachUserId["Attach req.userId"]
AttachUserId --> NextMiddleware["Call next() middleware"]
Return401A --> End([End])
Return401B --> End
NextMiddleware --> End
```

**Diagram sources**
- [auth-middleware.js:5-19](file://server/middleware/auth.js#L5-L19)

#### Middleware Behavior
- Extracts Bearer token from Authorization header
- Validates JWT signature using shared secret
- Attaches `req.userId` for downstream routes
- Handles token expiration and invalid tokens gracefully

**Section sources**
- [auth-middleware.js:5-19](file://server/middleware/auth.js#L5-L19)

### Profile Management Endpoint

```mermaid
sequenceDiagram
participant Client as "Client"
participant ProfileAPI as "Profile API"
participant JWT as "JWT Service"
participant UserModel as "User Model"
participant DB as "MongoDB"
Client->>ProfileAPI : GET /api/auth/me (Authorization : Bearer token)
ProfileAPI->>ProfileAPI : Validate Authorization header
ProfileAPI->>JWT : Verify token
JWT-->>ProfileAPI : Decoded payload with userId
ProfileAPI->>UserModel : Find user by ID
UserModel->>DB : findById(userId)
DB-->>UserModel : User document
ProfileAPI->>ProfileAPI : Check if user exists
ProfileAPI-->>Client : { user : { id, name, email } }
Note over Client,ProfileAPI : Error Scenarios
ProfileAPI-->>Client : 401 if missing/invalid token
ProfileAPI-->>Client : 404 if user not found
```

**Diagram sources**
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)

#### Request Schema
- **Method**: GET
- **URL**: `/api/auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: None

#### Response Schema
- **Success (200)**:
  ```json
  {
    "user": {
      "id": "string",
      "name": "string",
      "email": "string"
    }
  }
  ```

- **Errors (401)**:
  - "Not authenticated"
  - "Invalid token"

- **Errors (404)**:
  - "User not found"

**Section sources**
- [auth.js:71-91](file://server/routes/auth.js#L71-L91)

### Client-Side Authentication Flow

```mermaid
sequenceDiagram
participant User as "User"
participant LoginPage as "Login Page"
participant AuthContext as "Auth Context"
participant APIClient as "API Client"
participant Server as "Auth Server"
User->>LoginPage : Enter credentials
LoginPage->>AuthContext : login(email, password)
AuthContext->>APIClient : POST /api/auth/login
APIClient->>Server : Send credentials
Server-->>APIClient : { token, user }
APIClient-->>AuthContext : Response data
AuthContext->>AuthContext : Store token in localStorage
AuthContext->>AuthContext : Store user in localStorage
AuthContext-->>LoginPage : Success callback
LoginPage-->>User : Redirect to dashboard
Note over User,Server : Automatic Token Attachment
AuthContext->>APIClient : Intercept all requests
APIClient->>APIClient : Add Authorization : Bearer token
APIClient->>Server : Forward request with token
```

**Diagram sources**
- [login-page.js:18-31](file://client/src/pages/Login.tsx#L18-L31)
- [auth-context.js:47-61](file://client/src/context/AuthContext.tsx#L47-L61)
- [api-client.js:8-14](file://client/src/lib/api.ts#L8-L14)

**Section sources**
- [login-page.js:18-31](file://client/src/pages/Login.tsx#L18-L31)
- [auth-context.js:47-61](file://client/src/context/AuthContext.tsx#L47-L61)
- [api-client.js:8-14](file://client/src/lib/api.ts#L8-L14)

## Dependency Analysis

```mermaid
graph TB
subgraph "Server Dependencies"
Express["Express.js"]
JWT["jsonwebtoken"]
Bcrypt["bcryptjs"]
Mongoose["mongoose"]
Multer["multer"]
Dotenv["dotenv"]
end
subgraph "Application Modules"
AuthRoutes["Auth Routes"]
AuthMiddleware["Auth Middleware"]
UserModel["User Model"]
MatchRoutes["Match Routes"]
DBConfig["DB Config"]
end
Express --> AuthRoutes
Express --> MatchRoutes
AuthRoutes --> UserModel
MatchRoutes --> AuthMiddleware
AuthRoutes --> JWT
AuthRoutes --> Bcrypt
UserModel --> Mongoose
AuthMiddleware --> JWT
Express --> DBConfig
Express --> Dotenv
MatchRoutes --> Multer
```

**Diagram sources**
- [package.json:9-18](file://server/package.json#L9-L18)
- [auth.js:1-5](file://server/routes/auth.js#L1-L5)
- [auth-middleware.js:1](file://server/middleware/auth.js#L1)
- [user-model.js:1-2](file://server/models/User.js#L1-L2)
- [match-routes.js:1-6](file://server/routes/match.js#L1-L6)

### External Dependencies
- **jsonwebtoken**: JWT token generation and verification
- **bcryptjs**: Secure password hashing with configurable rounds
- **mongoose**: MongoDB object modeling and database operations
- **multer**: File upload handling for protected routes
- **dotenv**: Environment variable configuration

**Section sources**
- [package.json:9-18](file://server/package.json#L9-L18)
- [auth.js:1-5](file://server/routes/auth.js#L1-L5)
- [auth-middleware.js:1](file://server/middleware/auth.js#L1)
- [user-model.js:1-2](file://server/models/User.js#L1-L2)

## Performance Considerations

### Password Hashing
- Uses bcrypt with 12 rounds for secure password hashing
- Pre-save middleware ensures all password updates are hashed
- Hashing occurs only when password field is modified

### JWT Token Management
- Tokens expire after 7 days for security
- Middleware validates token signature efficiently
- No database round-trips for token verification

### Database Operations
- Email uniqueness enforced at database level
- Password field excluded from query results by default
- Efficient user lookup by email for authentication

## Troubleshooting Guide

### Common Authentication Issues

#### Registration Failures
- **Missing Fields**: Ensure name, email, and password are provided
- **Password Too Short**: Minimum 6 characters required
- **Duplicate Email**: Use a different email address

#### Login Failures
- **Invalid Credentials**: Verify email and password combination
- **Network Issues**: Check server connectivity and token validity

#### Token Validation Errors
- **Missing Authorization Header**: Include Bearer token in all protected requests
- **Expired Token**: Generate new token through login process
- **Invalid Token Format**: Ensure proper Bearer token format

#### Client-Side Issues
- **Token Not Persisting**: Check browser localStorage availability
- **Automatic Token Removal**: Client removes token on 401 responses
- **Redirect Loops**: Verify token storage and authentication state

**Section sources**
- [auth.js:13-24](file://server/routes/auth.js#L13-L24)
- [auth.js:45-57](file://server/routes/auth.js#L45-L57)
- [auth.js:75-77](file://server/routes/auth.js#L75-L77)
- [auth-middleware.js:8-18](file://server/middleware/auth.js#L8-L18)
- [api-client.js:19-25](file://client/src/lib/api.ts#L19-L25)

## Conclusion

The authentication system provides a robust, secure foundation for user management with the following key features:

- **Secure Password Handling**: Bcrypt-based hashing with configurable strength
- **JWT-Based Authentication**: Stateless authentication with automatic token management
- **Protected Routes**: Comprehensive middleware for route protection
- **Client Integration**: Seamless token attachment and automatic error handling
- **Database Security**: Unique constraints and field-level security

The system follows RESTful principles with clear error handling, supports scalable deployment through environment-based configuration, and provides comprehensive client-side integration patterns. The 7-day token expiration balance security with user experience, while the bcrypt implementation ensures strong password protection against various attack vectors.