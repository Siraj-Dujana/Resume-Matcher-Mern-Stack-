# Database Design

<cite>
**Referenced Files in This Document**
- [db.js](file://server/config/db.js)
- [User.js](file://server/models/User.js)
- [Analysis.js](file://server/models/Analysis.js)
- [auth.js](file://server/middleware/auth.js)
- [auth-routes.js](file://server/routes/auth.js)
- [match-routes.js](file://server/routes/match.js)
- [server.js](file://server/server.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [matcher.js](file://server/utils/matcher.js)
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
This document provides comprehensive data model documentation for the MongoDB database design used in the Resume Matcher application. It details the User collection schema, password encryption implementation, database connection configuration, validation rules, security considerations, and data access patterns. It also covers the relationship between collections, data lifecycle management, and performance optimization strategies for query operations.

## Project Structure
The database design is implemented using Mongoose ODM with two primary models:
- User: Stores user account information and authentication credentials
- Analysis: Stores matching results and historical analysis records linked to users

```mermaid
graph TB
subgraph "Server Layer"
S["Express Server<br/>server.js"]
RAuth["Auth Routes<br/>routes/auth.js"]
RMatch["Match Routes<br/>routes/match.js"]
MWAuth["Auth Middleware<br/>middleware/auth.js"]
end
subgraph "Models"
MUser["User Model<br/>models/User.js"]
MAnalysis["Analysis Model<br/>models/Analysis.js"]
end
subgraph "Database"
DB["MongoDB Instance"]
UC["Users Collection"]
AC["Analyses Collection"]
end
subgraph "Utilities"
PDF["PDF Parser<br/>utils/pdfParser.js"]
MATCH["Matcher Engine<br/>utils/matcher.js"]
end
S --> RAuth
S --> RMatch
RAuth --> MUser
RMatch --> MAnalysis
RMatch --> PDF
RMatch --> MATCH
MUser --> DB
MAnalysis --> DB
DB --> UC
DB --> AC
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth-routes.js:1-94](file://server/routes/auth.js#L1-L94)
- [match-routes.js:1-195](file://server/routes/match.js#L1-L195)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [package.json:1-20](file://server/package.json#L1-L20)

## Core Components

### Database Connection Configuration
The application establishes a MongoDB connection using Mongoose with the following configuration:

- **Connection Method**: Single connection established during server startup
- **Connection URI**: Environment variable MONGO_URI with fallback to localhost
- **Connection Pooling**: Uses Mongoose default connection pool settings
- **Error Handling**: Graceful error handling with process exit on failure

**Section sources**
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [server.js:37-42](file://server/server.js#L37-L42)

### User Collection Schema
The User collection stores authentication and profile information with comprehensive validation:

#### Field Definitions
- **name** (String): Required, trimmed, maximum 100 characters
- **email** (String): Required, unique, lowercase, trimmed
- **password** (String): Required, minimum 6 characters, hidden from queries
- **timestamps** (Auto-generated): createdAt, updatedAt

#### Validation Rules
- **Required Fields**: All fields marked as required trigger validation errors
- **Unique Constraints**: Email uniqueness enforced at database level
- **Length Constraints**: Password minimum length, name maximum length
- **Format Constraints**: Email validation through MongoDB schema definition
- **Security**: Password field excluded from query results by default

#### Indexing Strategy
- **Unique Index**: Email field has unique index for fast lookups
- **Compound Indexes**: No additional compound indexes defined
- **Sparse Indexes**: Not applicable for this schema

**Section sources**
- [User.js:4-24](file://server/models/User.js#L4-L24)
- [User.js:11-17](file://server/models/User.js#L11-L17)

### Analysis Collection Schema
The Analysis collection stores matching results and historical data with embedded documents:

#### Field Definitions
- **user** (ObjectId): References User collection, required
- **type** (String): Enumerated values: 'single', 'multi', 'ats'
- **jobTitle** (String): Optional, default empty string
- **jobDescription** (String): Required
- **resumes** (Array): Embedded documents containing analysis results

#### Embedded Resume Documents
Each resume in the analysis contains:
- **fileName** (String): Original file name
- **text** (String): Extracted text (first 5000 characters)
- **score** (Number): Overall match percentage
- **matchedKeywords** (Array): Keywords found
- **missingKeywords** (Array): Keywords not found
- **suggestions** (Array): Improvement recommendations
- **categoryScores** (Object): Scores by category (skills, experience, education, formatting, relevance)

#### Validation Rules
- **Required Fields**: user, type, jobDescription are mandatory
- **Enum Validation**: type field restricted to predefined values
- **Reference Integrity**: ObjectId references User collection
- **Embedded Document Validation**: Nested arrays and objects validated

**Section sources**
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

## Architecture Overview
The database architecture follows a document-oriented design with clear separation of concerns:

```mermaid
erDiagram
USER {
ObjectId _id PK
string name
string email UK
string password
date createdAt
date updatedAt
}
ANALYSIS {
ObjectId _id PK
ObjectId user FK
enum type
string jobTitle
string jobDescription
date createdAt
date updatedAt
}
RESUME {
string fileName
string text
number score
array matchedKeywords
array missingKeywords
array suggestions
object categoryScores
}
USER ||--o{ ANALYSIS : "creates"
ANALYSIS ||--o{ RESUME : "contains"
```

**Diagram sources**
- [User.js:4-24](file://server/models/User.js#L4-L24)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

The architecture implements:
- **One-to-Many Relationship**: Users can have multiple analysis records
- **Embedded Documents**: Analysis results stored within Analysis documents
- **Reference Pattern**: User references maintain referential integrity
- **Separation of Concerns**: Authentication data separate from analysis data

## Detailed Component Analysis

### Password Encryption Implementation
The application implements robust password security using bcryptjs:

#### Encryption Process
- **Salt Generation**: 12 rounds of salt generation for strong hashing
- **Hash Storage**: Plain text passwords never stored in database
- **Comparison Method**: Custom comparePassword method for verification
- **Pre-save Hook**: Automatic encryption during user creation/update

#### Security Considerations
- **Salt Rounds**: 12 rounds provide strong protection against rainbow table attacks
- **Memory Usage**: bcryptjs handles memory management efficiently
- **Performance Impact**: Hashing occurs only on password changes
- **No Plain Text**: Password field is excluded from all query results

```mermaid
sequenceDiagram
participant Client as "Client"
participant Route as "Auth Route"
participant Model as "User Model"
participant BCrypt as "bcryptjs"
participant DB as "MongoDB"
Client->>Route : POST /api/auth/register
Route->>Model : User.create({name,email,password})
Model->>BCrypt : genSalt(12)
BCrypt-->>Model : salt
Model->>BCrypt : hash(password, salt)
BCrypt-->>Model : hashedPassword
Model->>DB : Insert user with hashed password
DB-->>Model : success
Model-->>Route : User object
Route-->>Client : JWT token + user data
```

**Diagram sources**
- [User.js:26-35](file://server/models/User.js#L26-L35)
- [auth-routes.js:26-33](file://server/routes/auth.js#L26-L33)

**Section sources**
- [User.js:26-35](file://server/models/User.js#L26-L35)
- [auth-routes.js:8-38](file://server/routes/auth.js#L8-L38)

### Database Connection and Pooling
The application uses Mongoose for database connectivity:

#### Connection Configuration
- **Single Connection**: One connection established per server instance
- **Environment Variables**: MONGO_URI configurable via environment
- **Default Pool Size**: Uses Mongoose defaults (recommended for development)
- **Connection Monitoring**: Basic success/error logging

#### Pool Management
- **Automatic Pooling**: Mongoose manages connection pool automatically
- **Reconnection**: Built-in retry mechanisms for transient failures
- **Resource Cleanup**: Proper cleanup on server shutdown

**Section sources**
- [db.js:3-12](file://server/config/db.js#L3-L12)
- [server.js:37-42](file://server/server.js#L37-L42)

### Data Access Patterns
The application implements several data access patterns:

#### Authentication Flow
```mermaid
sequenceDiagram
participant Client as "Client"
participant AuthRoute as "Auth Route"
participant UserModel as "User Model"
participant JWT as "JWT Service"
Client->>AuthRoute : POST /api/auth/login
AuthRoute->>UserModel : findOne({email}).select('+password')
UserModel-->>AuthRoute : User object
AuthRoute->>UserModel : comparePassword(input)
UserModel-->>AuthRoute : boolean
AuthRoute->>JWT : sign({userId}, secret, {expiresIn : '7d'})
JWT-->>AuthRoute : token
AuthRoute-->>Client : {token, user}
```

**Diagram sources**
- [auth-routes.js:40-69](file://server/routes/auth.js#L40-L69)
- [User.js:33-35](file://server/models/User.js#L33-L35)

#### Analysis Creation Flow
```mermaid
flowchart TD
Start([Request Received]) --> Validate["Validate Request<br/>PDF + Job Description"]
Validate --> ParsePDF["Parse PDF Content<br/>extractTextFromPDF()"]
ParsePDF --> Analyze["Run Matching Algorithm<br/>analyzeMatch()"]
Analyze --> CreateAnalysis["Create Analysis Document<br/>with embedded results"]
CreateAnalysis --> Return["Return Analysis Results"]
Validate --> |Invalid| Error["Return Validation Error"]
ParsePDF --> |Empty| Error
Analyze --> |Error| Error
Error --> End([End])
Return --> End
```

**Diagram sources**
- [match-routes.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)

**Section sources**
- [match-routes.js:22-117](file://server/routes/match.js#L22-L117)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)

### Business Logic Constraints
The application enforces several business rules:

#### Validation Rules
- **Registration**: All fields required, unique email constraint
- **Login**: Email and password required, credential verification
- **File Upload**: PDF-only restriction, size limits
- **Analysis**: Minimum requirements vary by operation type

#### Data Integrity Measures
- **Atomic Operations**: Individual document writes for user and analysis
- **Reference Integrity**: ObjectId references maintain relationships
- **Embedded Data**: Related analysis results stored with parent document
- **Timestamps**: Automatic createdAt/updatedAt tracking

**Section sources**
- [auth-routes.js:13-24](file://server/routes/auth.js#L13-L24)
- [match-routes.js:10-20](file://server/routes/match.js#L10-L20)
- [match-routes.js:67-73](file://server/routes/match.js#L67-L73)

## Dependency Analysis
The database design has clear dependency relationships:

```mermaid
graph LR
subgraph "External Dependencies"
MONGOOSE["Mongoose ODM"]
BCRYPT["bcryptjs"]
JWT["jsonwebtoken"]
PDFPARSE["pdf-parse"]
MULTER["multer"]
end
subgraph "Application Modules"
DB["Database Config<br/>db.js"]
USER["User Model<br/>User.js"]
ANALYSIS["Analysis Model<br/>Analysis.js"]
AUTH["Auth Routes<br/>auth.js"]
MATCH["Match Routes<br/>match.js"]
PDFUTIL["PDF Parser<br/>pdfParser.js"]
MATCHUTIL["Matcher Engine<br/>matcher.js"]
end
DB --> MONGOOSE
USER --> MONGOOSE
ANALYSIS --> MONGOOSE
USER --> BCRYPT
AUTH --> JWT
MATCH --> MULTER
MATCH --> PDFUTIL
MATCH --> MATCHUTIL
```

**Diagram sources**
- [package.json:9-18](file://server/package.json#L9-L18)
- [db.js:1](file://server/config/db.js#L1)
- [User.js:1](file://server/models/User.js#L1)
- [Analysis.js:1](file://server/models/Analysis.js#L1)

**Section sources**
- [package.json:9-18](file://server/package.json#L9-L18)

## Performance Considerations

### Query Optimization
- **Index Usage**: Email field has unique index for efficient lookups
- **Projection**: Password field excluded from queries using select:false
- **Pagination**: History endpoint limits results to 20 most recent entries
- **Sorting**: History sorted by creation time for optimal performance

### Memory Management
- **PDF Processing**: Memory storage for uploaded files to handle large files
- **Text Extraction**: First 5000 characters stored for performance
- **Array Limits**: Reasonable limits on multi-resume comparisons

### Connection Pooling
- **Default Settings**: Using Mongoose defaults suitable for development
- **Scalability**: Consider connection pool tuning for production deployment
- **Error Recovery**: Built-in retry mechanisms for transient failures

### Data Lifecycle Management
- **Retention Policy**: No automatic cleanup implemented
- **Storage Limits**: Text extraction truncation prevents excessive storage
- **Archival Strategy**: Consider implementing TTL indexes for old analysis data

## Troubleshooting Guide

### Common Issues and Solutions

#### Database Connection Problems
- **Symptom**: Application fails to start with MongoDB error
- **Cause**: Incorrect MONGO_URI or MongoDB service unavailable
- **Solution**: Verify environment configuration and MongoDB service status

#### Authentication Failures
- **Symptom**: Registration/login returns validation errors
- **Cause**: Missing required fields or invalid email format
- **Solution**: Ensure all required fields are provided and email format is valid

#### PDF Processing Errors
- **Symptom**: "Could not extract text from PDF" error
- **Cause**: Non-PDF files or scanned images without text
- **Solution**: Verify file type and ensure PDF contains selectable text

#### Performance Issues
- **Symptom**: Slow response times for analysis operations
- **Cause**: Large PDF files or complex job descriptions
- **Solution**: Optimize file sizes and consider implementing caching

**Section sources**
- [db.js:8-11](file://server/config/db.js#L8-L11)
- [auth-routes.js:13-19](file://server/routes/auth.js#L13-L19)
- [match-routes.js:33-35](file://server/routes/match.js#L33-L35)

## Conclusion
The Resume Matcher application implements a well-designed MongoDB schema with clear separation of authentication and analysis data. The User collection provides secure authentication with bcrypt encryption, while the Analysis collection efficiently stores matching results with embedded documents. The design balances performance with security, implements proper validation rules, and follows best practices for document-oriented database design. Future enhancements could include connection pool tuning, TTL indexes for data lifecycle management, and additional indexing strategies for improved query performance.