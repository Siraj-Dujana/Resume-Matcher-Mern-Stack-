# PDF Processing System

<cite>
**Referenced Files in This Document**
- [pdfParser.js](file://server/utils/pdfParser.js)
- [matcher.js](file://server/utils/matcher.js)
- [match.js](file://server/routes/match.js)
- [Analysis.js](file://server/models/Analysis.js)
- [auth.js](file://server/middleware/auth.js)
- [server.js](file://server/server.js)
- [package.json](file://server/package.json)
- [api.ts](file://client/src/lib/api.ts)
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
This document describes the PDF processing pipeline used to extract text from binary PDF files and integrate with the resume matching engine. It covers the text extraction process via the pdf-parse library, error handling for corrupted or encrypted documents, file validation for supported formats and content, preprocessing steps applied to extracted text, performance considerations for large PDFs, and integration with the matching engine and persistence layer. Examples of supported PDF structures and common processing scenarios are included to guide users and developers.

## Project Structure
The system is organized into a Node.js/Express backend with modular utilities, routes, and models, and a separate client application. The PDF processing pipeline resides primarily in server-side utilities and routes.

```mermaid
graph TB
subgraph "Client"
FE_API["api.ts<br/>Axios client with auth interceptors"]
end
subgraph "Server"
SRV["server.js<br/>Express app bootstrap"]
AUTH_MW["auth.js<br/>JWT auth middleware"]
ROUTE_MATCH["match.js<br/>/api/match routes"]
UTIL_PDF["pdfParser.js<br/>extractTextFromPDF"]
UTIL_MATCHER["matcher.js<br/>analyzeMatch + helpers"]
MODEL_ANALYSIS["Analysis.js<br/>MongoDB model"]
end
FE_API --> SRV
SRV --> AUTH_MW
AUTH_MW --> ROUTE_MATCH
ROUTE_MATCH --> UTIL_PDF
ROUTE_MATCH --> UTIL_MATCHER
ROUTE_MATCH --> MODEL_ANALYSIS
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

## Core Components
- PDF Text Extraction Utility: Provides asynchronous text extraction from binary buffers using pdf-parse, with robust error handling and standardized return values.
- Matching Engine: Tokenization, n-gram extraction, keyword matching against job descriptions, category scoring, formatting evaluation, and suggestion generation.
- Route Handlers: Validate uploads, enforce file type and size constraints, orchestrate parsing and matching, persist results, and propagate errors.
- Persistence Model: Stores analysis records with user association, job metadata, and per-resume results.
- Authentication Middleware: Validates JWT tokens for protected endpoints.
- Client API Layer: Axios client configured with base URL and automatic bearer token injection.

Key responsibilities:
- Text extraction: [extractTextFromPDF:3-11](file://server/utils/pdfParser.js#L3-L11)
- Matching: [analyzeMatch:110-157](file://server/utils/matcher.js#L110-L157)
- Upload validation and routing: [match.js:10-117](file://server/routes/match.js#L10-L117)
- Persistence: [Analysis model:3-37](file://server/models/Analysis.js#L3-L37)
- Auth: [auth middleware:5-19](file://server/middleware/auth.js#L5-L19)
- Client integration: [api.ts:8-14](file://client/src/lib/api.ts#L8-L14)

**Section sources**
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

## Architecture Overview
The PDF processing pipeline follows a clear separation of concerns:
- Client uploads PDF(s) to server endpoints.
- Server validates file type and size, extracts text, and runs matching analysis.
- Results are persisted and returned to the client.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant API as "Express Server"
participant Auth as "Auth Middleware"
participant Route as "Match Routes"
participant Parser as "PDF Parser"
participant Matcher as "Matcher Engine"
participant DB as "Analysis Model"
Client->>API : "POST /api/match/single with PDF buffer"
API->>Auth : "Verify JWT"
Auth-->>API : "Authorized"
API->>Route : "Invoke single match handler"
Route->>Parser : "extractTextFromPDF(buffer)"
Parser-->>Route : "resumeText or throws"
Route->>Matcher : "analyzeMatch(resumeText, jobDescription)"
Matcher-->>Route : "score, keywords, categoryScores"
Route->>DB : "Create Analysis record"
DB-->>Route : "Saved analysis"
Route-->>Client : "Results + analysisId"
```

**Diagram sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)
- [auth.js:5-19](file://server/middleware/auth.js#L5-L19)

## Detailed Component Analysis

### PDF Text Extraction Pipeline
The extraction utility wraps pdf-parse to convert binary buffers into text. It standardizes empty results and centralizes error handling.

```mermaid
flowchart TD
Start(["Call extractTextFromPDF(buffer)"]) --> TryParse["Try pdf(buffer)"]
TryParse --> ParseSuccess{"Parse succeeded?"}
ParseSuccess --> |Yes| ReturnText["Return data.text or empty string"]
ParseSuccess --> |No| LogError["Log error message"]
LogError --> ThrowError["Throw standardized error"]
ReturnText --> End(["Done"])
ThrowError --> End
```

**Diagram sources**
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)

**Section sources**
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

### File Validation and Upload Handling
The route handlers configure multer to accept only PDFs up to a fixed size and reject invalid inputs early. They validate presence of required fields and ensure extracted text is not empty.

```mermaid
flowchart TD
Receive["Receive multipart/form-data"] --> Filter["Multer fileFilter: application/pdf"]
Filter --> SizeCheck["Size within 5MB limit"]
SizeCheck --> FieldsCheck{"jobDescription present?"}
FieldsCheck --> |No| BadRequest["400: Missing fields"]
FieldsCheck --> |Yes| Extract["extractTextFromPDF(buffer)"]
Extract --> EmptyCheck{"Text empty?"}
EmptyCheck --> |Yes| NoTextErr["400: Could not extract text"]
EmptyCheck --> |No| Analyze["analyzeMatch(resumeText, jobDescription)"]
Analyze --> Persist["Persist Analysis record"]
Persist --> Success["Return results + analysisId"]
BadRequest --> End(["End"])
NoTextErr --> End
Success --> End
```

**Diagram sources**
- [match.js:10-20](file://server/routes/match.js#L10-L20)
- [match.js:27-35](file://server/routes/match.js#L27-L35)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [match.js:10-20](file://server/routes/match.js#L10-L20)
- [match.js:27-35](file://server/routes/match.js#L27-L35)

### Preprocessing and Text Normalization
The matching engine performs normalization on resume text during tokenization and n-gram extraction:
- Lowercasing
- Punctuation and special character replacement
- Whitespace splitting and filtering short tokens
- N-gram generation up to a configurable order

These steps improve matching robustness by reducing noise and normalizing variations in presentation.

**Section sources**
- [matcher.js:40-59](file://server/utils/matcher.js#L40-L59)

### Matching Engine and Scoring
The engine:
- Builds keyword sets from job descriptions using n-grams and frequency analysis
- Matches keywords against normalized resume text
- Computes overall and category-wise scores
- Evaluates formatting heuristics and generates suggestions

```mermaid
flowchart TD
JD["Job Description"] --> NormalizeJD["Normalize + tokenize"]
NormalizeJD --> NgramsJD["Generate n-grams"]
NgramsJD --> ExtractKeywords["Extract candidate keywords"]
Resume["Resume Text"] --> NormalizeRes["Normalize + tokenize"]
NormalizeRes --> NgramsRes["Generate n-grams"]
ExtractKeywords --> Match["Match against resume text and n-grams"]
Match --> Scores["Compute category scores"]
Scores --> Formatting["Evaluate formatting heuristics"]
Formatting --> Suggestions["Generate suggestions"]
Suggestions --> Output["Return score, keywords, categoryScores, suggestions"]
```

**Diagram sources**
- [matcher.js:61-101](file://server/utils/matcher.js#L61-L101)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [matcher.js:159-178](file://server/utils/matcher.js#L159-L178)
- [matcher.js:180-215](file://server/utils/matcher.js#L180-L215)

**Section sources**
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)

### Persistence and Results
Analysis records are stored with user association, job metadata, and per-resume results. The routes create these records after successful processing.

```mermaid
erDiagram
USER {
ObjectId id PK
string name
string email
}
ANALYSIS {
ObjectId id PK
ObjectId user FK
string type
string jobTitle
string jobDescription
timestamp createdAt
timestamp updatedAt
}
RESUME {
string fileName
string text
number score
string[] matchedKeywords
string[] missingKeywords
string[] suggestions
object categoryScores
}
USER ||--o{ ANALYSIS : "owns"
ANALYSIS ||--o{ RESUME : "contains"
```

**Diagram sources**
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [match.js:39-53](file://server/routes/match.js#L39-L53)

### Client Integration
The client uses an Axios instance configured with:
- Base URL pointing to the server’s API
- Automatic Authorization header injection from local storage
- Redirect to login on 401 responses

**Section sources**
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

## Dependency Analysis
External libraries and their roles:
- pdf-parse: Binary-to-text extraction from PDFs
- multer: Memory-based upload handling with size and MIME-type constraints
- express: Web framework for routes and middleware
- mongoose: MongoDB ODM for persistence
- jsonwebtoken/bcryptjs: Authentication and password hashing
- cors: Cross-origin support

```mermaid
graph LR
PDF_PARSE["pdf-parse"] --> UTIL_PDF["pdfParser.js"]
MULTER["multer"] --> ROUTE_MATCH["match.js"]
EXPRESS["express"] --> ROUTE_MATCH
MONGOOSE["mongoose"] --> MODEL_ANALYSIS["Analysis.js"]
JWT["jsonwebtoken"] --> AUTH_MW["auth.js"]
BCRYPT["bcryptjs"] --> AUTH_MW
CORS["cors"] --> SERVER["server.js"]
```

**Diagram sources**
- [package.json:6-13](file://server/package.json#L6-L13)
- [pdfParser.js:1](file://server/utils/pdfParser.js#L1)
- [match.js:10-20](file://server/routes/match.js#L10-L20)
- [Analysis.js:1](file://server/models/Analysis.js#L1)
- [auth.js:1](file://server/middleware/auth.js#L1)
- [server.js:1-16](file://server/server.js#L1-L16)

**Section sources**
- [package.json:1-20](file://server/package.json#L1-L20)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server.js:1-45](file://server/server.js#L1-L45)

## Performance Considerations
- Upload constraints: Multer is configured with a 5 MB file size limit and accepts only PDFs, reducing unnecessary processing and memory pressure.
- In-memory buffers: Using memory storage avoids disk I/O but increases RAM usage proportional to file size; ensure adequate server resources for large PDFs.
- Text normalization: Tokenization and n-gram generation are linear in the number of tokens; keep job descriptions concise and avoid excessively large inputs.
- Database writes: Analysis records include truncated resume text snapshots; adjust truncation length to balance insight and storage costs.
- Concurrency: Multi-resume comparisons iterate sequentially; consider batching or worker queues for very large batches.
- Caching: The server connects to MongoDB on each request; ensure connection pooling and indexing are configured appropriately for production.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Corrupted or unreadable PDFs: The parser throws a standardized error; the route catches and returns a 500 response. Verify PDF integrity and re-upload.
- Encrypted PDFs: pdf-parse does not handle encryption; attempts to parse will fail. Provide decrypted PDFs.
- Scanned/image-based PDFs: These lack selectable text; extraction yields empty results. Convert to searchable PDFs using OCR before uploading.
- Incorrect file type: Multer rejects non-PDF uploads; ensure clients send application/pdf.
- Missing fields: The route requires a job description and a valid PDF; ensure both are provided.
- Authentication failures: Invalid or expired tokens result in 401 responses; refresh or re-authenticate.

**Section sources**
- [pdfParser.js:7-10](file://server/utils/pdfParser.js#L7-L10)
- [match.js:27-35](file://server/routes/match.js#L27-L35)
- [match.js:14-18](file://server/routes/match.js#L14-L18)
- [auth.js:8-18](file://server/middleware/auth.js#L8-L18)

## Conclusion
The PDF processing pipeline integrates secure, validated uploads with robust text extraction and intelligent matching. It enforces file constraints, normalizes text, computes meaningful scores, and persists results for later retrieval. While pdf-parse does not support encrypted PDFs, the system provides clear error propagation and guidance for unsupported content. With appropriate resource planning and optional enhancements (OCR, worker queues), it scales to handle diverse resume processing scenarios.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Supported PDF Structures and Scenarios
- Searchable PDFs with embedded text: Fully supported; text extraction and matching work reliably.
- PDFs with images/text overlays: Not supported; use OCR to make text selectable before upload.
- Password-protected PDFs: Not supported; decrypt before upload.
- Very large PDFs (>5 MB): Exceeds current upload limit; split into smaller files or increase limits cautiously.

[No sources needed since this section provides general guidance]