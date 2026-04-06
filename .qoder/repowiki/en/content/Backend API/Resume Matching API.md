# Resume Matching API

<cite>
**Referenced Files in This Document**
- [api/index.js](file://api/index.js)
- [server/server.js](file://server/server.js)
- [server/middleware/auth.js](file://server/middleware/auth.js)
- [server/routes/match.js](file://server/routes/match.js)
- [server/utils/pdfParser.js](file://server/utils/pdfParser.js)
- [server/utils/matcher.js](file://server/utils/matcher.js)
- [server/models/Analysis.js](file://server/models/Analysis.js)
- [client/src/lib/api.ts](file://client/src/lib/api.ts)
- [client/src/pages/SingleMatch.tsx](file://client/src/pages/SingleMatch.tsx)
- [client/src/pages/MultiCompare.tsx](file://client/src/pages/MultiCompare.tsx)
- [client/src/pages/ATSSimulator.tsx](file://client/src/pages/ATSSimulator.tsx)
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
This document provides comprehensive API documentation for the Resume Matching System. It covers:
- Single resume analysis endpoint with PDF upload handling, text extraction, and keyword matching algorithms
- Multi-resume comparison endpoint for batch processing and comparative analysis
- ATS simulation endpoint with category scoring and formatting evaluation
- PDF parsing utility integration and file validation processes
- Request schemas for resume uploads, job description inputs, and analysis parameters
- Response formats with match scores, keyword lists, and improvement suggestions
- Performance considerations and file size limitations

## Project Structure
The system consists of:
- A server-side API built with Express.js and MongoDB for persistence
- A client-side React application for user interaction
- Shared utilities for PDF parsing and matching logic

```mermaid
graph TB
subgraph "Client"
UI_Single["SingleMatch Page"]
UI_Multi["MultiCompare Page"]
UI_ATS["ATSSimulator Page"]
API_Client["Axios Client"]
end
subgraph "Server"
ExpressApp["Express App"]
AuthMW["Auth Middleware"]
MatchRoutes["Match Routes"]
PDFParser["PDF Parser Utility"]
Matcher["Matcher Engine"]
AnalysisModel["Analysis Model"]
end
subgraph "External Services"
Mongo["MongoDB"]
PDFParse["pdf-parse Library"]
end
UI_Single --> API_Client
UI_Multi --> API_Client
UI_ATS --> API_Client
API_Client --> ExpressApp
ExpressApp --> AuthMW
ExpressApp --> MatchRoutes
MatchRoutes --> PDFParser
MatchRoutes --> Matcher
MatchRoutes --> AnalysisModel
AnalysisModel --> Mongo
PDFParser --> PDFParse
```

**Diagram sources**
- [server/server.js:10-25](file://server/server.js#L10-L25)
- [server/middleware/auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [server/routes/match.js:22-177](file://server/routes/match.js#L22-L177)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [server/server.js:10-25](file://server/server.js#L10-L25)
- [server/routes/match.js:22-177](file://server/routes/match.js#L22-L177)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

## Core Components
- Authentication middleware validates JWT tokens and attaches user ID to requests
- Match routes implement three endpoints:
  - Single resume analysis
  - Multi-resume comparison
  - ATS simulation
- PDF parser extracts text from uploaded PDFs
- Matcher engine computes keyword matches, categories, and suggestions
- Analysis model persists results to MongoDB

Key implementation references:
- Authentication middleware: [server/middleware/auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- Match routes: [server/routes/match.js:22-177](file://server/routes/match.js#L22-L177)
- PDF parser: [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- Matcher engine: [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- Analysis model: [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [server/middleware/auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [server/routes/match.js:22-177](file://server/routes/match.js#L22-L177)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

## Architecture Overview
The API follows a layered architecture:
- Presentation layer: Client pages send multipart/form-data requests
- Application layer: Express routes handle authentication, file uploads, and orchestrate processing
- Domain layer: PDF parsing and matching utilities implement core logic
- Persistence layer: Mongoose models store analysis history

```mermaid
sequenceDiagram
participant Client as "Client App"
participant API as "Express App"
participant Auth as "Auth Middleware"
participant Route as "Match Routes"
participant Parser as "PDF Parser"
participant Engine as "Matcher Engine"
participant DB as "Analysis Model"
Client->>API : POST /api/match/single (multipart/form-data)
API->>Auth : Verify Authorization
Auth-->>API : Attach req.userId
API->>Route : upload.single('resume')
Route->>Parser : extractTextFromPDF(buffer)
Parser-->>Route : resumeText
Route->>Engine : analyzeMatch(resumeText, jobDescription)
Engine-->>Route : {score, matchedKeywords, missingKeywords, categoryScores, suggestions}
Route->>DB : Analysis.create(...)
DB-->>Route : analysisId
Route-->>Client : {analysisId, fileName, ...result}
```

**Diagram sources**
- [server/server.js:10-25](file://server/server.js#L10-L25)
- [server/middleware/auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [server/routes/match.js:22-64](file://server/routes/match.js#L22-L64)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

## Detailed Component Analysis

### Single Resume Analysis Endpoint
- Endpoint: POST /api/match/single
- Purpose: Analyze a single resume against a job description
- Request
  - Headers: Content-Type: multipart/form-data
  - Body fields:
    - resume: PDF file (required)
    - jobDescription: Text (required)
    - jobTitle: Text (optional)
- Processing
  - Validates file type and size
  - Extracts text from PDF
  - Computes keyword matches and category scores
  - Generates suggestions
  - Persists analysis record
- Response
  - analysisId: ObjectId
  - fileName: Original filename
  - score: Overall match percentage
  - matchedKeywords: Array of matched keywords
  - missingKeywords: Array of missing keywords
  - suggestions: Improvement recommendations
  - categoryScores: skills, experience, education, formatting, relevance

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Route as "POST /api/match/single"
participant Parser as "PDF Parser"
participant Engine as "Matcher Engine"
participant DB as "Analysis Model"
Client->>Route : multipart/form-data {resume, jobDescription, jobTitle}
Route->>Parser : extractTextFromPDF(buffer)
Parser-->>Route : resumeText
Route->>Engine : analyzeMatch(resumeText, jobDescription)
Engine-->>Route : {score, matchedKeywords, missingKeywords, categoryScores, suggestions}
Route->>DB : Analysis.create({type : 'single', ...})
DB-->>Route : analysisId
Route-->>Client : {analysisId, fileName, score, matchedKeywords, missingKeywords, suggestions, categoryScores}
```

**Diagram sources**
- [server/routes/match.js:22-64](file://server/routes/match.js#L22-L64)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [server/routes/match.js:22-64](file://server/routes/match.js#L22-L64)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

### Multi-Resume Comparison Endpoint
- Endpoint: POST /api/match/multi
- Purpose: Batch-process multiple resumes and rank them by match score
- Request
  - Headers: Content-Type: multipart/form-data
  - Body fields:
    - resumes[]: PDF files (2–10 required)
    - jobDescription: Text (required)
    - jobTitle: Text (optional)
- Processing
  - Validates file count and types
  - Iterates over resumes, extracting text and computing matches
  - Sorts results by score (highest first)
  - Persists analysis record
- Response
  - analysisId: ObjectId
  - results: Array of objects containing fileName, score, matchedKeywords, missingKeywords, suggestions, categoryScores

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Route as "POST /api/match/multi"
participant Parser as "PDF Parser"
participant Engine as "Matcher Engine"
participant DB as "Analysis Model"
Client->>Route : multipart/form-data {resumes[], jobDescription, jobTitle}
loop for each resume
Route->>Parser : extractTextFromPDF(buffer)
Parser-->>Route : resumeText
Route->>Engine : analyzeMatch(resumeText, jobDescription)
Engine-->>Route : {score, matchedKeywords, missingKeywords, categoryScores, suggestions}
end
Route->>DB : Analysis.create({type : 'multi', ...})
DB-->>Route : analysisId
Route-->>Client : {analysisId, results : [{fileName, score, ...}]}
```

**Diagram sources**
- [server/routes/match.js:66-117](file://server/routes/match.js#L66-L117)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [server/routes/match.js:66-117](file://server/routes/match.js#L66-L117)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

### ATS Simulation Endpoint
- Endpoint: POST /api/match/ats
- Purpose: Simulate how an Applicant Tracking System would score a resume
- Request
  - Headers: Content-Type: multipart/form-data
  - Body fields:
    - resume: PDF file (required)
    - jobDescription: Text (required)
    - jobTitle: Text (optional)
- Processing
  - Same as single analysis
  - Computes weighted ATS score from categoryScores
  - Adds breakdown details and passThreshold
- Response
  - Same as single analysis plus:
    - atsScore: Weighted ATS score
    - breakdown: Per-category score, weight, and label
    - passThreshold: Minimum passing score (75%)

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Route as "POST /api/match/ats"
participant Parser as "PDF Parser"
participant Engine as "Matcher Engine"
participant DB as "Analysis Model"
Client->>Route : multipart/form-data {resume, jobDescription, jobTitle}
Route->>Parser : extractTextFromPDF(buffer)
Parser-->>Route : resumeText
Route->>Engine : analyzeMatch(resumeText, jobDescription)
Engine-->>Route : {score, matchedKeywords, missingKeywords, categoryScores, suggestions}
Route->>Route : Compute atsScore and breakdown
Route->>DB : Analysis.create({type : 'ats', ...})
DB-->>Route : analysisId
Route-->>Client : {analysisId, fileName, atsScore, breakdown, passThreshold, ...}
```

**Diagram sources**
- [server/routes/match.js:119-177](file://server/routes/match.js#L119-L177)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [server/routes/match.js:119-177](file://server/routes/match.js#L119-L177)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

### PDF Parsing Utility and File Validation
- PDF parsing
  - Uses pdf-parse library to extract text from PDF buffers
  - Returns empty string if parsing fails
- File validation
  - Multer configuration enforces:
    - Storage: memory buffer
    - Size limit: 5 MB
    - Type filter: application/pdf
  - Error handling returns 400 for invalid file types

```mermaid
flowchart TD
Start(["Upload Request"]) --> ValidateType["Validate MIME Type == application/pdf"]
ValidateType --> TypeOK{"Type OK?"}
TypeOK --> |No| ErrType["Return 400: Only PDF files are allowed"]
TypeOK --> |Yes| ValidateSize["Validate File Size <= 5MB"]
ValidateSize --> SizeOK{"Size OK?"}
SizeOK --> |No| ErrSize["Return 400: File too large"]
SizeOK --> ParsePDF["Parse PDF Buffer"]
ParsePDF --> ParseOK{"Parsing Success?"}
ParseOK --> |No| ErrParse["Throw Error: Failed to parse PDF"]
ParseOK --> ReturnText["Return extracted text"]
```

**Diagram sources**
- [server/routes/match.js:10-20](file://server/routes/match.js#L10-L20)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)

**Section sources**
- [server/routes/match.js:10-20](file://server/routes/match.js#L10-L20)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)

### Authentication and Authorization
- JWT-based authentication middleware
  - Expects Authorization: Bearer <token>
  - Verifies token and attaches req.userId
  - Rejects missing/expired/invalid tokens with 401

```mermaid
sequenceDiagram
participant Client as "Client App"
participant MW as "Auth Middleware"
participant Next as "Next Handler"
Client->>MW : Request with Authorization : Bearer <token>
MW->>MW : Verify JWT
alt Valid Token
MW-->>Next : Attach req.userId and continue
else Invalid/Expired
MW-->>Client : 401 Unauthorized
end
```

**Diagram sources**
- [server/middleware/auth.js:5-19](file://server/middleware/auth.js#L5-L19)

**Section sources**
- [server/middleware/auth.js:5-19](file://server/middleware/auth.js#L5-L19)

### Data Models and Persistence
- Analysis model stores:
  - user: ObjectId reference
  - type: enum ['single', 'multi', 'ats']
  - jobTitle: String
  - jobDescription: String
  - resumes: Array of result objects with fileName, text, score, matchedKeywords, missingKeywords, suggestions, categoryScores

```mermaid
erDiagram
ANALYSIS {
ObjectId _id PK
ObjectId user FK
String type
String jobTitle
String jobDescription
Date createdAt
Date updatedAt
}
RESUME_RESULT {
String fileName
String text
Number score
String[] matchedKeywords
String[] missingKeywords
String[] suggestions
Number skills
Number experience
Number education
Number formatting
Number relevance
}
ANALYSIS ||--o{ RESUME_RESULT : "contains"
```

**Diagram sources**
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

## Dependency Analysis
- Internal dependencies
  - Match routes depend on pdfParser and matcher utilities
  - Analysis model depends on Mongoose
  - Auth middleware depends on jsonwebtoken
- External dependencies
  - pdf-parse for PDF text extraction
  - multer for multipart form handling
  - mongoose for MongoDB integration
  - bcryptjs for password hashing

```mermaid
graph LR
MatchRoutes["Match Routes"] --> PDFParser["PDF Parser"]
MatchRoutes --> Matcher["Matcher Engine"]
MatchRoutes --> AnalysisModel["Analysis Model"]
AuthMW["Auth Middleware"] --> JWT["jsonwebtoken"]
AnalysisModel --> Mongoose["mongoose"]
PDFParser --> PDFParse["pdf-parse"]
MatchRoutes --> Multer["multer"]
MatchRoutes --> Mongoose
```

**Diagram sources**
- [server/routes/match.js:22-177](file://server/routes/match.js#L22-L177)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)
- [server/middleware/auth.js:5-19](file://server/middleware/auth.js#L5-L19)

**Section sources**
- [server/routes/match.js:22-177](file://server/routes/match.js#L22-L177)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)
- [server/middleware/auth.js:5-19](file://server/middleware/auth.js#L5-L19)

## Performance Considerations
- File size limitations
  - Maximum file size: 5 MB per PDF
  - Limit uploads to 10 files for multi-compare
- Memory usage
  - Multer uses memoryStorage; large files increase memory pressure
  - Resume text is truncated in persisted records to reduce storage overhead
- Processing complexity
  - Keyword extraction and matching scales with job description length and resume text length
  - N-gram extraction up to 3-grams adds computational overhead
- Network and database
  - JSON payload size limit set to 10 MB
  - MongoDB connection is established per request; consider connection pooling for production

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication errors
  - Ensure Authorization header includes a valid Bearer token
  - Tokens must not be expired
- File upload errors
  - Only PDF files are accepted
  - File size must not exceed 5 MB
  - For multi-compare, upload at least 2 files
- PDF parsing failures
  - Ensure the PDF is not scanned/image-based
  - Try re-saving the PDF as searchable text
- Server errors
  - Check server logs for unhandled exceptions
  - Verify MongoDB connectivity and credentials

**Section sources**
- [server/routes/match.js:22-64](file://server/routes/match.js#L22-L64)
- [server/routes/match.js:66-117](file://server/routes/match.js#L66-L117)
- [server/routes/match.js:119-177](file://server/routes/match.js#L119-L177)
- [server/utils/pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [server/server.js:27-34](file://server/server.js#L27-L34)

## Conclusion
The Resume Matching API provides three complementary analysis modes:
- Single analysis for individual review
- Multi-comparison for candidate ranking
- ATS simulation for pre-screening readiness

It integrates robust PDF parsing, intelligent keyword matching, and structured suggestion generation, while enforcing secure authentication and strict file validation.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Reference

#### Authentication
- Header: Authorization: Bearer <token>
- 401 responses for missing/invalid/expired tokens

#### Single Resume Analysis
- Method: POST
- Path: /api/match/single
- Content-Type: multipart/form-data
- Form fields:
  - resume: PDF file (required)
  - jobDescription: Text (required)
  - jobTitle: Text (optional)
- Response fields:
  - analysisId: ObjectId
  - fileName: String
  - score: Number
  - matchedKeywords: String[]
  - missingKeywords: String[]
  - suggestions: String[]
  - categoryScores: Object with skills, experience, education, formatting, relevance

#### Multi-Resume Comparison
- Method: POST
- Path: /api/match/multi
- Content-Type: multipart/form-data
- Form fields:
  - resumes[]: PDF files (2–10 required)
  - jobDescription: Text (required)
  - jobTitle: Text (optional)
- Response fields:
  - analysisId: ObjectId
  - results: Array of objects with fileName, score, matchedKeywords, missingKeywords, suggestions, categoryScores

#### ATS Simulation
- Method: POST
- Path: /api/match/ats
- Content-Type: multipart/form-data
- Form fields:
  - resume: PDF file (required)
  - jobDescription: Text (required)
  - jobTitle: Text (optional)
- Response fields:
  - analysisId: ObjectId
  - fileName: String
  - atsScore: Number
  - breakdown: Object with entries for skills, experience, education, formatting, relevance
  - passThreshold: Number (default 75)
  - score: Number
  - matchedKeywords: String[]
  - missingKeywords: String[]
  - suggestions: String[]

#### History
- Method: GET
- Path: /api/match/history
- Response fields:
  - Array of Analysis documents with type, jobTitle, resumes.fileName, resumes.score, createdAt

**Section sources**
- [server/routes/match.js:22-177](file://server/routes/match.js#L22-L177)
- [server/models/Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

### Client Integration Notes
- Axios client automatically attaches Authorization header from localStorage token
- Pages construct FormData for multipart uploads
- Results are rendered with score breakdowns, keyword badges, and improvement suggestions

**Section sources**
- [client/src/lib/api.ts:8-26](file://client/src/lib/api.ts#L8-L26)
- [client/src/pages/SingleMatch.tsx:47-63](file://client/src/pages/SingleMatch.tsx#L47-L63)
- [client/src/pages/MultiCompare.tsx:47-64](file://client/src/pages/MultiCompare.tsx#L47-L64)
- [client/src/pages/ATSSimulator.tsx:56-72](file://client/src/pages/ATSSimulator.tsx#L56-L72)