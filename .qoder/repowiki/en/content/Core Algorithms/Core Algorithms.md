# Core Algorithms

<cite>
**Referenced Files in This Document**
- [matcher.js](file://server/utils/matcher.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [match.js](file://server/routes/match.js)
- [User.js](file://server/models/User.js)
- [Analysis.js](file://server/models/Analysis.js)
- [auth.js](file://server/routes/auth.js)
- [auth.js](file://server/middleware/auth.js)
- [db.js](file://server/config/db.js)
- [server.js](file://server/server.js)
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
This document explains the core algorithms that power the resume matching functionality. It covers:
- Resume-to-job description similarity analysis
- Keyword extraction and N-gram analysis
- Category scoring (skills, experience, education)
- Match calculation and suggestion generation
- PDF processing pipeline using pdf-parse
- Database models for user and analysis history
- Security with bcryptjs-based password encryption
- Performance considerations and optimization strategies for large-scale processing

## Project Structure
The matching engine is implemented in the server-side codebase under the server directory. Key components include:
- Matching utilities: keyword extraction, N-gram generation, scoring, and suggestions
- PDF parsing: extracting text from uploaded PDFs
- Express routes: single match, multi-resume comparison, and ATS simulation
- Authentication and authorization middleware
- Mongoose models for User and Analysis
- MongoDB connection configuration

```mermaid
graph TB
subgraph "Server"
A["Express Server<br/>server.js"]
B["Auth Middleware<br/>middleware/auth.js"]
C["Routes<br/>routes/auth.js<br/>routes/match.js"]
D["PDF Parser<br/>utils/pdfParser.js"]
E["Matcher Engine<br/>utils/matcher.js"]
F["Models<br/>models/User.js<br/>models/Analysis.js"]
G["DB Config<br/>config/db.js"]
end
A --> B
A --> C
C --> D
C --> E
C --> F
A --> G
G --> F
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [db.js:1-15](file://server/config/db.js#L1-L15)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [package.json:1-20](file://server/package.json#L1-L20)

## Core Components
- PDF Text Extraction: Converts uploaded PDF buffers into readable text using pdf-parse.
- Keyword Extraction: Tokenizes job descriptions and extracts candidate keywords via N-grams and frequency analysis.
- N-gram Analysis: Generates up-to-3-grams from text to improve matching robustness.
- Category Scoring: Computes category-wise scores for skills, experience, education, formatting, and overall relevance.
- Match Calculation: Computes overall percentage match and generates actionable suggestions.
- Database Models: Stores user profiles and analysis history with encrypted passwords and structured results.
- Authentication: JWT-based protected routes for secure access to matching features.

**Section sources**
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [matcher.js:40-101](file://server/utils/matcher.js#L40-L101)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [matcher.js:159-178](file://server/utils/matcher.js#L159-L178)
- [matcher.js:180-215](file://server/utils/matcher.js#L180-L215)
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

## Architecture Overview
The matching pipeline integrates PDF parsing, text analysis, and scoring, then persists results to MongoDB.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Server as "Express Server"
participant Auth as "Auth Middleware"
participant Route as "Match Routes"
participant Parser as "PDF Parser"
participant Matcher as "Matcher Engine"
participant DB as "MongoDB"
Client->>Server : "POST /api/match/single"
Server->>Auth : "Verify JWT"
Auth-->>Server : "userId"
Server->>Route : "Handle upload and body"
Route->>Parser : "extractTextFromPDF(buffer)"
Parser-->>Route : "text"
Route->>Matcher : "analyzeMatch(text, jobDescription)"
Matcher-->>Route : "{score, matched, missing, suggestions, categoryScores}"
Route->>DB : "Create Analysis record"
DB-->>Route : "Analysis saved"
Route-->>Client : "Response with results"
```

**Diagram sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:39-39](file://server/models/Analysis.js#L39-L39)

## Detailed Component Analysis

### PDF Processing Pipeline
- Input: Binary buffer from Multer memory storage
- Processing: pdf-parse extracts text from PDF
- Validation: Empty or whitespace-only text triggers a user-facing error
- Output: Clean text string for downstream analysis

```mermaid
flowchart TD
Start(["Upload PDF"]) --> Buffer["Buffer from Multer"]
Buffer --> Parse["Call pdf-parse"]
Parse --> Text{"Text extracted?"}
Text --> |Yes| ReturnText["Return text"]
Text --> |No| Error["Throw 'Failed to parse PDF'"]
Error --> End(["End"])
ReturnText --> End
```

**Diagram sources**
- [match.js:10-20](file://server/routes/match.js#L10-L20)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)

**Section sources**
- [match.js:10-20](file://server/routes/match.js#L10-L20)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)

### Keyword Extraction and N-gram Analysis
- Tokenization: Lowercase, punctuation removal, split by whitespace, filter short tokens
- N-gram Generation: Builds unigrams, bigrams, and trigrams from tokens
- Job Description Keywords: Extracts known skill/education/experience keywords plus frequent words (excluding stop words)
- Candidate Frequency Threshold: Words appearing at least twice are considered

```mermaid
flowchart TD
JD["Job Description"] --> Lower["Lowercase"]
Lower --> Tokenize["Tokenize and filter"]
Tokenize --> Ngrams["Generate 1-grams, 2-grams, 3-grams"]
Ngrams --> Known["Match against predefined keywords"]
Tokenize --> Stopwords["Remove stop words"]
Stopwords --> Freq["Compute word frequencies"]
Freq --> Threshold{"Frequency >= 2?"}
Threshold --> |Yes| Add["Include in keywords"]
Threshold --> |No| Skip["Skip"]
Known --> Combine["Combine known + frequent"]
Add --> Combine
Combine --> Out["JD Keywords"]
```

**Diagram sources**
- [matcher.js:40-59](file://server/utils/matcher.js#L40-L59)
- [matcher.js:61-101](file://server/utils/matcher.js#L61-L101)

**Section sources**
- [matcher.js:40-101](file://server/utils/matcher.js#L40-L101)

### Category Scoring and Match Calculation
- Matching: For each keyword, check presence in resume text or N-grams
- Overall Score: Percentage of matched keywords vs total keywords
- Category Scores: Count matched/total per category (skills, experience, education)
- Formatting Score: Heuristic based on section headers, word count, and bullet usage
- Suggestions: Contextual advice derived from missing keywords and category thresholds

```mermaid
flowchart TD
KWS["JD Keywords"] --> Loop["For each keyword"]
Loop --> Check{"Present in resume?"}
Check --> |Yes| AddMatch["Add to matched"]
Check --> |No| AddMiss["Add to missing"]
AddMatch --> Next["Next keyword"]
AddMiss --> Next
Next --> Done["All keywords processed"]
Done --> Score["Compute overall score"]
Score --> Categories["Compute category scores"]
Categories --> Formatting["Evaluate formatting heuristic"]
Formatting --> Suggestions["Generate suggestions"]
Suggestions --> Result["Return {score, matched, missing, suggestions, categoryScores}"]
```

**Diagram sources**
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [matcher.js:159-178](file://server/utils/matcher.js#L159-L178)
- [matcher.js:180-215](file://server/utils/matcher.js#L180-L215)

**Section sources**
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [matcher.js:159-178](file://server/utils/matcher.js#L159-L178)
- [matcher.js:180-215](file://server/utils/matcher.js#L180-L215)

### Database Models
- User Schema: name, email, password with bcrypt hashing on save; includes comparePassword helper
- Analysis Schema: stores user reference, analysis type, job title/description, and an array of resume results with scores and suggestions

```mermaid
erDiagram
USER {
ObjectId id PK
string name
string email UK
string password
timestamp createdAt
timestamp updatedAt
}
ANALYSIS {
ObjectId id PK
ObjectId user FK
enum type
string jobTitle
string jobDescription
timestamp createdAt
timestamp updatedAt
}
RESUME_RESULT {
string fileName
string text
number score
string[] matchedKeywords
string[] missingKeywords
string[] suggestions
number skills
number experience
number education
number formatting
number relevance
}
USER ||--o{ ANALYSIS : "has many"
ANALYSIS ||--o{ RESUME_RESULT : "contains"
```

**Diagram sources**
- [User.js:4-35](file://server/models/User.js#L4-L35)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

**Section sources**
- [User.js:1-38](file://server/models/User.js#L1-L38)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)

### Authentication and Authorization
- JWT Secret: Environment-controlled secret for signing tokens
- Auth Middleware: Validates Bearer token and attaches userId to request
- Auth Routes: Registration (bcrypt hash), login (comparePassword), profile retrieval

```mermaid
sequenceDiagram
participant Client as "Client"
participant AuthRoute as "Auth Routes"
participant User as "User Model"
participant JWT as "JWT Sign/Verify"
Client->>AuthRoute : "POST /api/auth/register"
AuthRoute->>User : "Create user with hashed password"
User-->>AuthRoute : "Saved user"
AuthRoute->>JWT : "Sign token"
JWT-->>AuthRoute : "token"
AuthRoute-->>Client : "token + user"
Client->>AuthRoute : "POST /api/auth/login"
AuthRoute->>User : "Find by email"
User-->>AuthRoute : "User with password"
AuthRoute->>User : "comparePassword"
User-->>AuthRoute : "match?"
AuthRoute->>JWT : "Sign token"
JWT-->>AuthRoute : "token"
AuthRoute-->>Client : "token + user"
```

**Diagram sources**
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [User.js:26-35](file://server/models/User.js#L26-L35)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)

**Section sources**
- [auth.js:1-94](file://server/routes/auth.js#L1-L94)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [User.js:1-38](file://server/models/User.js#L1-L38)

### Matching Routes and Workflows
- Single Match: Upload one PDF, extract text, compute match, persist analysis
- Multi-Resume Comparison: Upload multiple PDFs, compute matches, sort by score, persist
- ATS Simulation: Same as single match but computes a weighted ATS score with breakdown

```mermaid
sequenceDiagram
participant Client as "Client"
participant Route as "Match Routes"
participant Parser as "PDF Parser"
participant Matcher as "Matcher Engine"
participant DB as "MongoDB"
Client->>Route : "POST /api/match/single"
Route->>Parser : "extractTextFromPDF"
Parser-->>Route : "text"
Route->>Matcher : "analyzeMatch(text, jobDescription)"
Matcher-->>Route : "result"
Route->>DB : "Create Analysis"
DB-->>Route : "saved"
Route-->>Client : "analysisId + result"
```

**Diagram sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)

**Section sources**
- [match.js:22-117](file://server/routes/match.js#L22-L117)
- [match.js:119-177](file://server/routes/match.js#L119-L177)

## Dependency Analysis
External libraries and their roles:
- pdf-parse: PDF text extraction
- multer: In-memory file upload with size and MIME-type filtering
- bcryptjs: Password hashing and verification
- mongoose: ODM for MongoDB models
- jsonwebtoken: JWT signing and verification
- express: Web framework
- cors: Cross-origin support
- dotenv: Environment configuration

```mermaid
graph LR
P["pdf-parse"] --> U["utils/pdfParser.js"]
M["multer"] --> R["routes/match.js"]
B["bcryptjs"] --> UM["models/User.js"]
MG["mongoose"] --> UM
MG --> AM["models/Analysis.js"]
J["jsonwebtoken"] --> RM["routes/match.js"]
J --> AU["routes/auth.js"]
J --> MW["middleware/auth.js"]
E["express"] --> S["server.js"]
C["cors"] --> S
D["dotenv"] --> S
```

**Diagram sources**
- [package.json:9-17](file://server/package.json#L9-L17)
- [pdfParser.js:1-1](file://server/utils/pdfParser.js#L1-L1)
- [match.js:1-6](file://server/routes/match.js#L1-L6)
- [User.js:1-2](file://server/models/User.js#L1-L2)
- [Analysis.js:1-1](file://server/models/Analysis.js#L1-L1)
- [auth.js:1-4](file://server/routes/auth.js#L1-L4)
- [auth.js:1-23](file://server/middleware/auth.js#L1-L23)
- [server.js:1-16](file://server/server.js#L1-L16)

**Section sources**
- [package.json:1-20](file://server/package.json#L1-L20)

## Performance Considerations
- Tokenization and N-gram generation:
  - Complexity: O(n) for tokenization and O(n^2) worst-case for N-grams; acceptable for typical resume lengths
  - Optimization: Precompute N-grams once per document; cache keyword sets for repeated jobs
- Keyword matching:
  - Current implementation checks each keyword against resume text and N-grams
  - Optimization: Use a trie or set-based lookup for predefined keywords; consider indexing frequent words
- PDF parsing:
  - Memory usage: Multer memory storage can increase with large files; consider streaming or disk buffering for very large PDFs
  - Validation: Early exit on empty text reduces downstream computation
- Database writes:
  - Batch writes: For multi-resume comparisons, consider bulk insert operations
  - Indexing: Add indexes on Analysis.user and createdAt for history queries
- Scoring and suggestions:
  - Heuristics are constant-time; keep as-is
  - Suggestions generation can be precomputed or cached for common patterns
- Concurrency:
  - Scale horizontally behind a load balancer; ensure MongoDB replica set for availability
  - Rate limiting at the route level to prevent abuse

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- PDF parsing errors:
  - Symptom: "Failed to parse PDF file"
  - Cause: Corrupted PDF or unsupported format
  - Resolution: Verify file MIME type and re-upload
- Empty text extraction:
  - Symptom: "Could not extract text from PDF"
  - Cause: Scanned image PDFs or unreadable content
  - Resolution: Convert to searchable PDF or OCR the document
- Authentication failures:
  - Symptom: "Authentication required" or "Invalid or expired token"
  - Cause: Missing/invalid Bearer token header
  - Resolution: Ensure Authorization header with valid JWT
- Password validation:
  - Symptom: Registration/login fails due to password constraints
  - Cause: Password shorter than 6 characters
  - Resolution: Enforce minimum length during client-side validation
- Database connectivity:
  - Symptom: MongoDB connection error
  - Cause: Incorrect MONGO_URI or service downtime
  - Resolution: Verify environment variables and service health

**Section sources**
- [pdfParser.js:7-10](file://server/utils/pdfParser.js#L7-L10)
- [match.js:33-35](file://server/routes/match.js#L33-L35)
- [auth.js:8-18](file://server/middleware/auth.js#L8-L18)
- [auth.js:17-19](file://server/routes/auth.js#L17-L19)
- [db.js:3-11](file://server/config/db.js#L3-L11)

## Conclusion
The resume matching engine combines robust text preprocessing, keyword extraction, and category-aware scoring to produce interpretable match results and actionable suggestions. The PDF processing pipeline is straightforward and resilient to common issues. The database models and authentication system provide a solid foundation for storing analysis history and securing user data. With targeted optimizations—trie-based lookups, caching, and batch writes—the system can scale effectively for large-scale processing while maintaining accuracy and responsiveness.