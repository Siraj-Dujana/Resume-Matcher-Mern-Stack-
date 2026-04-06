# Resume Matching Endpoints

<cite>
**Referenced Files in This Document**
- [server.js](file://server/server.js)
- [match.js](file://server/routes/match.js)
- [matcher.js](file://server/utils/matcher.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [Analysis.js](file://server/models/Analysis.js)
- [auth.js](file://server/middleware/auth.js)
- [db.js](file://server/config/db.js)
- [api.ts](file://client/src/lib/api.ts)
- [SingleMatch.tsx](file://client/src/pages/SingleMatch.tsx)
- [MultiCompare.tsx](file://client/src/pages/MultiCompare.tsx)
- [ATSSimulator.tsx](file://client/src/pages/ATSSimulator.tsx)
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
This document provides comprehensive API documentation for the Resume Matcher application’s resume analysis endpoints. It covers:
- POST /api/match/single for single resume analysis
- POST /api/match/multi for batch comparison across multiple resumes
- POST /api/match/ats for ATS simulation with weighted scoring

It details request formats, file upload validation, PDF parsing integration, keyword extraction and N-gram analysis, category scoring, and complete response schemas. It also includes error handling, processing considerations, and performance optimization guidelines.

## Project Structure
The application follows a layered architecture:
- Server (Express): routes, middleware, utilities, and models
- Client (React): pages and API client wrapper
- Authentication: JWT-based protected routes
- Storage: MongoDB for analysis history

```mermaid
graph TB
subgraph "Client"
SM["SingleMatch.tsx"]
MC["MultiCompare.tsx"]
ATS["ATSSimulator.tsx"]
API["api.ts"]
end
subgraph "Server"
SRV["server.js"]
AUTH["auth.js"]
MATCH["match.js"]
PDF["pdfParser.js"]
MATCHER["matcher.js"]
MODEL["Analysis.js"]
DB["db.js"]
end
SM --> API
MC --> API
ATS --> API
API --> SRV
SRV --> AUTH
SRV --> MATCH
MATCH --> PDF
MATCH --> MATCHER
MATCH --> MODEL
SRV --> DB
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [db.js:1-15](file://server/config/db.js#L1-L15)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [SingleMatch.tsx:1-254](file://client/src/pages/SingleMatch.tsx#L1-L254)
- [MultiCompare.tsx:1-248](file://client/src/pages/MultiCompare.tsx#L1-L248)
- [ATSSimulator.tsx:1-273](file://client/src/pages/ATSSimulator.tsx#L1-L273)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [match.js:1-195](file://server/routes/match.js#L1-L195)

## Core Components
- Route handlers for matching endpoints with file upload validation and authentication
- PDF text extraction utility
- Matching engine with keyword extraction, N-gram analysis, category scoring, and suggestions
- MongoDB model for persisting analysis results
- JWT-based authentication middleware
- Axios-based API client with bearer token injection

Key responsibilities:
- Validate and accept multipart/form-data uploads
- Parse PDFs to text
- Compute match scores and category breakdowns
- Persist analysis records
- Return structured JSON responses

**Section sources**
- [match.js:10-20](file://server/routes/match.js#L10-L20)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [api.ts:8-26](file://client/src/lib/api.ts#L8-L26)

## Architecture Overview
The matching pipeline integrates client uploads, server-side processing, and database persistence.

```mermaid
sequenceDiagram
participant C as "Client Page"
participant A as "Axios Client"
participant S as "Express Server"
participant M as "Match Router"
participant P as "PDF Parser"
participant E as "Matcher Engine"
participant D as "Analysis Model"
participant DB as "MongoDB"
C->>A : "FormData : resume(s), jobDescription, jobTitle"
A->>S : "POST /api/match/*"
S->>M : "Authenticate + Multer upload"
M->>P : "extractTextFromPDF(buffer)"
P-->>M : "resumeText"
M->>E : "analyzeMatch(resumeText, jobDescription)"
E-->>M : "{score, matchedKeywords, missingKeywords, suggestions, categoryScores}"
M->>D : "create(analysis)"
D->>DB : "save"
D-->>M : "analysisId"
M-->>A : "JSON result + analysisId"
A-->>C : "Display results"
```

**Diagram sources**
- [SingleMatch.tsx:47-63](file://client/src/pages/SingleMatch.tsx#L47-L63)
- [MultiCompare.tsx:47-64](file://client/src/pages/MultiCompare.tsx#L47-L64)
- [ATSSimulator.tsx:56-72](file://client/src/pages/ATSSimulator.tsx#L56-L72)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server.js:13-20](file://server/server.js#L13-L20)
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:39-39](file://server/models/Analysis.js#L39-L39)

## Detailed Component Analysis

### POST /api/match/single
Purpose: Analyze a single resume against a job description.

- Authentication: Required (Bearer token)
- Request Method: POST
- Content-Type: multipart/form-data
- Upload Field: resume (PDF)
- Form Fields:
  - jobDescription: string (required)
  - jobTitle: string (optional)
- Response: JSON object containing analysis metadata and scoring results

Request validation and processing:
- File upload validation enforces PDF MIME type and size limit
- PDF parsed to text; empty or unreadable content returns 400
- Matching engine computes:
  - Overall match percentage
  - Matched and missing keywords
  - Category scores (skills, experience, education, formatting, relevance)
  - Improvement suggestions
- Analysis record persisted with user association

Response schema:
- analysisId: string
- fileName: string
- score: number (0–100)
- matchedKeywords: string[]
- missingKeywords: string[]
- suggestions: string[]
- categoryScores: {
  skills: number,
  experience: number,
  education: number,
  formatting: number,
  relevance: number
}

Processing flow:

```mermaid
flowchart TD
Start(["POST /api/match/single"]) --> Auth["Verify Bearer Token"]
Auth --> Upload["Multer upload single 'resume'"]
Upload --> Validate{"Has resume + jobDescription?"}
Validate --> |No| Err400["400 Bad Request"]
Validate --> |Yes| Parse["Parse PDF to text"]
Parse --> TextEmpty{"Text extracted?"}
TextEmpty --> |No| Err400Text["400 Bad Request"]
TextEmpty --> |Yes| Analyze["analyzeMatch(resumeText, jobDescription)"]
Analyze --> Save["Persist Analysis"]
Save --> Resp["Return JSON with analysisId, fileName, and results"]
```

**Diagram sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:39-39](file://server/models/Analysis.js#L39-L39)

**Section sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [SingleMatch.tsx:47-63](file://client/src/pages/SingleMatch.tsx#L47-L63)

### POST /api/match/multi
Purpose: Batch-compare multiple resumes against a single job description.

- Authentication: Required (Bearer token)
- Request Method: POST
- Content-Type: multipart/form-data
- Upload Fields: resumes (array, up to 10 files)
- Form Fields:
  - jobDescription: string (required)
  - jobTitle: string (optional)
- Response: JSON object with ordered results

Request validation and processing:
- Requires at least 2 PDFs and a job description
- Iterates over uploaded files, parses each, and runs matching
- Sorts results by descending score
- Persists analysis with multiple resume entries

Response schema:
- analysisId: string
- results: array of:
  - fileName: string
  - score: number (0–100)
  - matchedKeywords: string[]
  - missingKeywords: string[]
  - suggestions: string[]
  - categoryScores: {
    skills: number,
    experience: number,
    education: number,
    formatting: number,
    relevance: number
  }

Processing flow:

```mermaid
flowchart TD
Start(["POST /api/match/multi"]) --> Auth["Verify Bearer Token"]
Auth --> Upload["Multer upload array 'resumes' (<=10)"]
Upload --> Validate{">=2 resumes + jobDescription?"}
Validate --> |No| Err400["400 Bad Request"]
Validate --> |Yes| Loop["For each file: parse + analyze"]
Loop --> Sort["Sort results by score desc"]
Sort --> Save["Persist Analysis with multiple resumes"]
Save --> Resp["Return results array + analysisId"]
```

**Diagram sources**
- [match.js:66-117](file://server/routes/match.js#L66-L117)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:39-39](file://server/models/Analysis.js#L39-L39)

**Section sources**
- [match.js:66-117](file://server/routes/match.js#L66-L117)
- [MultiCompare.tsx:47-64](file://client/src/pages/MultiCompare.tsx#L47-L64)

### POST /api/match/ats
Purpose: Simulate ATS scoring with weighted categories and pass threshold.

- Authentication: Required (Bearer token)
- Request Method: POST
- Content-Type: multipart/form-data
- Upload Field: resume (PDF)
- Form Fields:
  - jobDescription: string (required)
  - jobTitle: string (optional)
- Response: JSON object with ATS-specific fields

Request validation and processing:
- Same validations as single match
- Matching engine computes base results
- ATS-specific enhancements:
  - Weighted composite score (skills 30%, experience 25%, education 15%, formatting 15%, relevance 15%)
  - Category breakdown with weights and labels
  - Pass threshold (default 75%)

Response schema:
- analysisId: string
- fileName: string
- atsScore: number (weighted composite)
- score: number (overall match)
- passThreshold: number
- breakdown: {
  skills: { score: number, weight: number, label: string },
  experience: { score: number, weight: number, label: string },
  education: { score: number, weight: number, label: string },
  formatting: { score: number, weight: number, label: string },
  relevance: { score: number, weight: number, label: string }
}
- matchedKeywords: string[]
- missingKeywords: string[]
- suggestions: string[]
- categoryScores: {
  skills: number,
  experience: number,
  education: number,
  formatting: number,
  relevance: number
}

Processing flow:

```mermaid
flowchart TD
Start(["POST /api/match/ats"]) --> Auth["Verify Bearer Token"]
Auth --> Upload["Multer upload single 'resume'"]
Upload --> Validate{"Has resume + jobDescription?"}
Validate --> |No| Err400["400 Bad Request"]
Validate --> |Yes| Parse["Parse PDF to text"]
Parse --> TextEmpty{"Text extracted?"}
TextEmpty --> |No| Err400Text["400 Bad Request"]
TextEmpty --> |Yes| Base["analyzeMatch(...)"]
Base --> Weight["Compute atsScore from categoryScores"]
Weight --> Save["Persist Analysis"]
Save --> Resp["Return atsScore + breakdown + results"]
```

**Diagram sources**
- [match.js:119-177](file://server/routes/match.js#L119-L177)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)

**Section sources**
- [match.js:119-177](file://server/routes/match.js#L119-L177)
- [ATSSimulator.tsx:56-72](file://client/src/pages/ATSSimulator.tsx#L56-L72)

### Supporting Utilities and Models

#### PDF Parsing
- Uses pdf-parse to extract text from uploaded PDF buffers
- Throws a descriptive error on parse failure

**Section sources**
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

#### Matching Engine
- Keyword extraction:
  - Builds candidate keywords from predefined lists (skills, education, experience)
  - Extracts N-grams up to order 3 from job description and resume
  - Identifies frequent non-stopwords as additional targets
- N-gram analysis:
  - Tokenization removes punctuation and splits on whitespace
  - Generates n-grams for 2–3 words to capture phrases
- Category scoring:
  - Computes per-category match percentages
  - Formatting score derived from presence of sections, length, and bullet structure
  - Overall relevance equals overall match percentage
- Suggestions:
  - Provides actionable improvements based on missing keywords and category scores

**Section sources**
- [matcher.js:3-19](file://server/utils/matcher.js#L3-L19)
- [matcher.js:48-59](file://server/utils/matcher.js#L48-L59)
- [matcher.js:61-101](file://server/utils/matcher.js#L61-L101)
- [matcher.js:103-108](file://server/utils/matcher.js#L103-L108)
- [matcher.js:159-178](file://server/utils/matcher.js#L159-L178)
- [matcher.js:180-215](file://server/utils/matcher.js#L180-L215)

#### Analysis Persistence
- Schema includes user reference, analysis type, job title/description, and an array of resume entries
- Each entry stores filename, sampled text, scores, keywords, suggestions, and category scores

**Section sources**
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

#### Authentication and Authorization
- JWT verification middleware checks Authorization header and attaches userId to request
- Routes enforce authentication for all matching endpoints

**Section sources**
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [match.js:66-117](file://server/routes/match.js#L66-L117)
- [match.js:119-177](file://server/routes/match.js#L119-L177)

## Dependency Analysis
External libraries and integrations:
- Express: HTTP server and routing
- Multer: in-memory file uploads with size and MIME-type validation
- pdf-parse: PDF text extraction
- Mongoose: MongoDB ODM for analysis persistence
- jsonwebtoken: JWT verification for authentication
- dotenv: environment configuration

```mermaid
graph LR
EX["Express"] --> RT["Routes"]
RT --> MU["Multer"]
RT --> PP["pdf-parse"]
RT --> ME["matcher.js"]
RT --> MD["Mongoose"]
MD --> DB["MongoDB"]
EX --> AU["jsonwebtoken"]
EX --> DV["dotenv"]
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [match.js:1-6](file://server/routes/match.js#L1-L6)
- [matcher.js:1-1](file://server/utils/matcher.js#L1-L1)
- [pdfParser.js:1-1](file://server/utils/pdfParser.js#L1-L1)
- [Analysis.js:1-1](file://server/models/Analysis.js#L1-L1)
- [auth.js:1-1](file://server/middleware/auth.js#L1-L1)
- [db.js:1-1](file://server/config/db.js#L1-L1)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [package.json:6-14](file://package.json#L6-L14)
- [server/package.json:9-18](file://server/package.json#L9-L18)

## Performance Considerations
- PDF parsing cost: Each resume triggers a synchronous parse operation; keep resume sizes reasonable and avoid scanned PDFs
- N-gram computation: Complexity grows with text length; consider limiting resume text length for very long documents
- Database writes: Each analysis persists a record; ensure MongoDB is tuned for write throughput
- Client-side batching: Prefer multi-resume comparisons to reduce repeated parsing overhead
- Memory usage: Multer uses memory storage; large files or many concurrent requests may increase memory pressure

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common errors and resolutions:
- 400 Bad Request
  - Missing resume or job description
  - Non-PDF uploads or unsupported MIME type
  - Empty or unreadable PDF content
- 401 Unauthorized
  - Missing or invalid Bearer token
- 500 Internal Server Error
  - Unexpected server-side failures during parsing or analysis

Client-side handling:
- The API client intercepts 401 responses and redirects to login

**Section sources**
- [match.js:27-29](file://server/routes/match.js#L27-L29)
- [match.js:13-19](file://server/routes/match.js#L13-L19)
- [match.js:33-35](file://server/routes/match.js#L33-L35)
- [auth.js:8-10](file://server/middleware/auth.js#L8-L10)
- [auth.js:16-18](file://server/middleware/auth.js#L16-L18)
- [api.ts:18-26](file://client/src/lib/api.ts#L18-L26)

## Conclusion
The Resume Matcher endpoints provide robust resume analysis workflows:
- Single match for individual review
- Multi-resume comparison for candidate ranking
- ATS simulation with weighted scoring and pass thresholds

They integrate secure authentication, strict file validation, reliable PDF parsing, and comprehensive scoring with actionable suggestions. For production deployments, monitor PDF parsing latency, optimize database writes, and consider file size limits and concurrency controls.