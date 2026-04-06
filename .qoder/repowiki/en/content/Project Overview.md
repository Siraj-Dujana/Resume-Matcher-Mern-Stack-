# Project Overview

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [client/package.json](file://client/package.json)
- [server/package.json](file://server/package.json)
- [server/server.js](file://server/server.js)
- [client/src/App.tsx](file://client/src/App.tsx)
- [client/src/context/AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [client/src/components/ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [client/src/pages/Dashboard.tsx](file://client/src/pages/Dashboard.tsx)
- [client/src/pages/SingleMatch.tsx](file://client/src/pages/SingleMatch.tsx)
- [client/src/pages/MultiCompare.tsx](file://client/src/pages/MultiCompare.tsx)
- [client/src/pages/ATSSimulator.tsx](file://client/src/pages/ATSSimulator.tsx)
- [server/routes/auth.js](file://server/routes/auth.js)
- [server/routes/match.js](file://server/routes/match.js)
- [server/models/User.js](file://server/models/User.js)
- [server/models/Analysis.js](file://server/models/Analysis.js)
- [server/utils/matcher.js](file://server/utils/matcher.js)
- [server/utils/pdfParser.js](file://server/utils/pdfParser.js)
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
Resume Matcher is an AI-powered platform designed to help job seekers optimize their resumes for specific job descriptions. It performs intelligent keyword matching between a resume and a job posting, simulates how an Applicant Tracking System (ATS) might evaluate a resume, and supports both single-resume matching and multi-resume comparison. The platform also maintains an analysis history so users can track past evaluations.

Key capabilities:
- User authentication (registration, login, protected routes)
- Single resume match against a job description
- Multi-resume comparison ranking
- ATS simulation with weighted category breakdown
- PDF processing via text extraction
- Persistent analysis history per user

Target audience:
- Job seekers who want tailored feedback and suggestions to improve their chances of passing ATS filters and landing interviews
- Recruiters and hiring managers who may use the ATS simulator to understand candidate fit and identify gaps

## Project Structure
The project follows a classic MERN stack architecture with a separate client and server:
- Client (React + TypeScript): Handles routing, UI, authentication state, and API interactions
- Server (Express.js): Exposes REST endpoints for authentication and matching, manages uploads, and persists analysis records
- Database (MongoDB): Stores user accounts and analysis history
- Utilities: PDF parsing and keyword-based matching logic

```mermaid
graph TB
subgraph "Client (React + TypeScript)"
C_App["App.tsx"]
C_Dash["Dashboard.tsx"]
C_Single["SingleMatch.tsx"]
C_Multi["MultiCompare.tsx"]
C_ATS["ATSSimulator.tsx"]
C_Auth["AuthContext.tsx"]
C_Protected["ProtectedRoute.tsx"]
end
subgraph "Server (Express.js)"
S_Server["server.js"]
S_Routes_Auth["routes/auth.js"]
S_Routes_Match["routes/match.js"]
S_Model_User["models/User.js"]
S_Model_Analysis["models/Analysis.js"]
S_Utils_Matcher["utils/matcher.js"]
S_Utils_PDF["utils/pdfParser.js"]
end
subgraph "Database"
DB[(MongoDB)]
end
C_App --> C_Auth
C_App --> C_Protected
C_Dash --> C_Single
C_Dash --> C_Multi
C_Dash --> C_ATS
C_Single --> S_Server
C_Multi --> S_Server
C_ATS --> S_Server
S_Server --> S_Routes_Auth
S_Server --> S_Routes_Match
S_Routes_Auth --> S_Model_User
S_Routes_Match --> S_Model_Analysis
S_Routes_Match --> S_Utils_Matcher
S_Routes_Match --> S_Utils_PDF
S_Model_User --> DB
S_Model_Analysis --> DB
```

**Diagram sources**
- [client/src/App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [client/src/pages/Dashboard.tsx:42-163](file://client/src/pages/Dashboard.tsx#L42-L163)
- [client/src/pages/SingleMatch.tsx:29-254](file://client/src/pages/SingleMatch.tsx#L29-L254)
- [client/src/pages/MultiCompare.tsx:29-248](file://client/src/pages/MultiCompare.tsx#L29-L248)
- [client/src/pages/ATSSimulator.tsx:39-273](file://client/src/pages/ATSSimulator.tsx#L39-L273)
- [client/src/context/AuthContext.tsx:21-82](file://client/src/context/AuthContext.tsx#L21-L82)
- [client/src/components/ProtectedRoute.tsx:4-21](file://client/src/components/ProtectedRoute.tsx#L4-L21)
- [server/server.js:10-45](file://server/server.js#L10-L45)
- [server/routes/auth.js:8-94](file://server/routes/auth.js#L8-L94)
- [server/routes/match.js:22-195](file://server/routes/match.js#L22-L195)
- [server/models/User.js:4-38](file://server/models/User.js#L4-L38)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)
- [server/utils/matcher.js:110-216](file://server/utils/matcher.js#L110-L216)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)

**Section sources**
- [client/src/App.tsx:1-63](file://client/src/App.tsx#L1-L63)
- [server/server.js:10-45](file://server/server.js#L10-L45)

## Core Components
- Authentication and routing
  - Client-side routing with protected routes ensures only logged-in users can access analysis tools
  - Authentication context stores user session and handles login/logout
- Analysis tools
  - Single Match: Upload one resume and a job description to receive an overall match score, category breakdown, matched/missing keywords, and improvement suggestions
  - Multi-Compare: Upload two or more resumes to rank them against a single job description
  - ATS Simulator: Run an ATS-focused scan with weighted categories and pass/fail threshold
- Backend services
  - Authentication endpoints for registration, login, and profile retrieval
  - Matching endpoints for single, multi, and ATS modes with PDF upload handling
  - Persistence of analysis results per user
- Utilities
  - PDF parsing to extract textual content
  - Keyword extraction and matching logic with category scoring and suggestions

**Section sources**
- [client/src/context/AuthContext.tsx:21-82](file://client/src/context/AuthContext.tsx#L21-L82)
- [client/src/components/ProtectedRoute.tsx:4-21](file://client/src/components/ProtectedRoute.tsx#L4-L21)
- [client/src/pages/SingleMatch.tsx:29-254](file://client/src/pages/SingleMatch.tsx#L29-L254)
- [client/src/pages/MultiCompare.tsx:29-248](file://client/src/pages/MultiCompare.tsx#L29-L248)
- [client/src/pages/ATSSimulator.tsx:39-273](file://client/src/pages/ATSSimulator.tsx#L39-L273)
- [server/routes/auth.js:8-94](file://server/routes/auth.js#L8-L94)
- [server/routes/match.js:22-195](file://server/routes/match.js#L22-L195)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)
- [server/utils/matcher.js:110-216](file://server/utils/matcher.js#L110-L216)

## Architecture Overview
High-level client-server architecture:
- Client (React + TypeScript) renders UI, manages authentication state, and sends requests to the backend
- Server (Express.js) validates requests, processes PDFs, runs matching logic, and persists results
- MongoDB stores user profiles and analysis history
- Cross-Origin Resource Sharing (CORS) is enabled for development

```mermaid
graph TB
Browser["Browser (React App)"] --> Express["Express Server"]
Express --> AuthRoutes["Auth Routes (/api/auth/*)"]
Express --> MatchRoutes["Match Routes (/api/match/*)"]
MatchRoutes --> PDFUtil["PDF Parser Utility"]
MatchRoutes --> MatcherUtil["Matcher Utility"]
AuthRoutes --> UserModel["User Model"]
MatchRoutes --> AnalysisModel["Analysis Model"]
UserModel --> MongoDB[(MongoDB)]
AnalysisModel --> MongoDB
```

**Diagram sources**
- [server/server.js:10-45](file://server/server.js#L10-L45)
- [server/routes/auth.js:8-94](file://server/routes/auth.js#L8-L94)
- [server/routes/match.js:22-195](file://server/routes/match.js#L22-L195)
- [server/models/User.js:4-38](file://server/models/User.js#L4-L38)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)
- [server/utils/matcher.js:110-216](file://server/utils/matcher.js#L110-L216)

## Detailed Component Analysis

### Authentication Flow
The authentication flow covers registration, login, and protected route enforcement.

```mermaid
sequenceDiagram
participant U as "User"
participant C as "Client App"
participant A as "AuthContext"
participant S as "Auth Routes"
U->>C : "Open app"
C->>A : "Initialize AuthProvider"
A->>S : "GET /auth/me (on load)"
S-->>A : "User info or 401"
A-->>C : "Set user/token or clear"
U->>C : "Login"
C->>S : "POST /auth/login"
S-->>C : "{ token, user }"
C->>A : "Persist token/user"
A-->>C : "Provide auth state"
U->>C : "Navigate to protected page"
C->>A : "Check user/token"
A-->>C : "Allow or redirect to login"
```

**Diagram sources**
- [client/src/context/AuthContext.tsx:26-68](file://client/src/context/AuthContext.tsx#L26-L68)
- [client/src/components/ProtectedRoute.tsx:4-21](file://client/src/components/ProtectedRoute.tsx#L4-L21)
- [server/routes/auth.js:40-91](file://server/routes/auth.js#L40-L91)

**Section sources**
- [client/src/context/AuthContext.tsx:21-82](file://client/src/context/AuthContext.tsx#L21-L82)
- [client/src/components/ProtectedRoute.tsx:4-21](file://client/src/components/ProtectedRoute.tsx#L4-L21)
- [server/routes/auth.js:8-94](file://server/routes/auth.js#L8-L94)

### Single Resume Match Workflow
End-to-end flow for analyzing a single resume against a job description.

```mermaid
sequenceDiagram
participant U as "User"
participant D as "Dashboard"
participant SM as "SingleMatch Page"
participant S as "Match Routes"
participant P as "PDF Parser"
participant M as "Matcher"
participant DB as "Analysis Model"
U->>D : "Select Single Match"
D->>SM : "Render form"
U->>SM : "Upload PDF + Paste JD"
SM->>S : "POST /match/single (multipart/form-data)"
S->>P : "extractTextFromPDF()"
P-->>S : "resumeText"
S->>M : "analyzeMatch(resumeText, jobDescription)"
M-->>S : "{ score, keywords, suggestions, categoryScores }"
S->>DB : "Create Analysis record"
DB-->>S : "Saved analysis"
S-->>SM : "{ analysisId, fileName, ...result }"
SM-->>U : "Display results"
```

**Diagram sources**
- [client/src/pages/SingleMatch.tsx:37-63](file://client/src/pages/SingleMatch.tsx#L37-L63)
- [server/routes/match.js:22-64](file://server/routes/match.js#L22-L64)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)

**Section sources**
- [client/src/pages/SingleMatch.tsx:29-254](file://client/src/pages/SingleMatch.tsx#L29-L254)
- [server/routes/match.js:22-64](file://server/routes/match.js#L22-L64)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)

### Multi-Resume Comparison Workflow
Comparison of multiple resumes against a single job description with ranking.

```mermaid
sequenceDiagram
participant U as "User"
participant MC as "MultiCompare Page"
participant S as "Match Routes"
participant P as "PDF Parser"
participant M as "Matcher"
participant DB as "Analysis Model"
U->>MC : "Upload 2+ PDFs + Paste JD"
MC->>S : "POST /match/multi (multipart/form-data)"
loop For each resume
S->>P : "extractTextFromPDF()"
P-->>S : "resumeText"
S->>M : "analyzeMatch(resumeText, jobDescription)"
M-->>S : "{ score, keywords, suggestions, categoryScores }"
end
S->>DB : "Create Analysis (sorted results)"
DB-->>S : "Saved analysis"
S-->>MC : "{ analysisId, results }"
MC-->>U : "Rankings + selected detail"
```

**Diagram sources**
- [client/src/pages/MultiCompare.tsx:38-64](file://client/src/pages/MultiCompare.tsx#L38-L64)
- [server/routes/match.js:66-117](file://server/routes/match.js#L66-L117)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)

**Section sources**
- [client/src/pages/MultiCompare.tsx:29-248](file://client/src/pages/MultiCompare.tsx#L29-L248)
- [server/routes/match.js:66-117](file://server/routes/match.js#L66-L117)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)

### ATS Simulation Workflow
Simulating an ATS scan with weighted categories and pass/fail threshold.

```mermaid
sequenceDiagram
participant U as "User"
participant ATS as "ATSSimulator Page"
participant S as "Match Routes"
participant P as "PDF Parser"
participant M as "Matcher"
participant DB as "Analysis Model"
U->>ATS : "Upload PDF + Paste JD"
ATS->>S : "POST /match/ats (multipart/form-data)"
S->>P : "extractTextFromPDF()"
P-->>S : "resumeText"
S->>M : "analyzeMatch(resumeText, jobDescription)"
M-->>S : "{ score, keywords, suggestions, categoryScores }"
S->>S : "Compute ATS score + breakdown + passThreshold"
S->>DB : "Create Analysis record"
DB-->>S : "Saved analysis"
S-->>ATS : "{ analysisId, fileName, atsScore, breakdown, ... }"
ATS-->>U : "ATS score + category breakdown + recommendations"
```

**Diagram sources**
- [client/src/pages/ATSSimulator.tsx:47-72](file://client/src/pages/ATSSimulator.tsx#L47-L72)
- [server/routes/match.js:119-177](file://server/routes/match.js#L119-L177)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)

**Section sources**
- [client/src/pages/ATSSimulator.tsx:39-273](file://client/src/pages/ATSSimulator.tsx#L39-L273)
- [server/routes/match.js:119-177](file://server/routes/match.js#L119-L177)
- [server/utils/pdfParser.js:3-12](file://server/utils/pdfParser.js#L3-L12)
- [server/utils/matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)

### Data Models
The system uses two primary models: User and Analysis.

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
jsonb resumes
timestamp createdAt
timestamp updatedAt
}
USER ||--o{ ANALYSIS : "has many"
```

**Diagram sources**
- [server/models/User.js:4-38](file://server/models/User.js#L4-L38)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)

**Section sources**
- [server/models/User.js:4-38](file://server/models/User.js#L4-L38)
- [server/models/Analysis.js:3-40](file://server/models/Analysis.js#L3-L40)

### Keyword Matching and Scoring Logic
The matching algorithm extracts keywords from the job description, tokenizes and normalizes text, computes matches, and generates category scores and suggestions.

```mermaid
flowchart TD
Start(["Start"]) --> TokenizeJD["Tokenize and normalize job description"]
TokenizeJD --> ExtractNgramsJD["Extract n-grams up to 3"]
ExtractNgramsJD --> BuildKeywords["Build keyword set from predefined lists + frequent terms"]
BuildKeywords --> TokenizeResume["Tokenize and normalize resume"]
TokenizeResume --> ExtractNgramsRes["Extract n-grams up to 3"]
ExtractNgramsRes --> FindMatches["Find matched vs missing keywords"]
FindMatches --> ComputeOverall["Compute overall match percentage"]
ComputeOverall --> ComputeCategories["Compute category scores (skills/experience/education)"]
ComputeCategories --> EvaluateFormatting["Evaluate formatting score"]
EvaluateFormatting --> ComputeRelevance["Set relevance to overall score"]
ComputeRelevance --> GenerateSuggestions["Generate improvement suggestions"]
GenerateSuggestions --> ReturnResult(["Return {score, matched, missing, suggestions, categoryScores}"])
```

**Diagram sources**
- [server/utils/matcher.js:40-216](file://server/utils/matcher.js#L40-L216)

**Section sources**
- [server/utils/matcher.js:110-216](file://server/utils/matcher.js#L110-L216)

## Dependency Analysis
Technology stack summary:
- Client: React, React Router, Axios, TailwindCSS, TypeScript, Vite
- Server: Express.js, CORS, dotenv, bcryptjs, jsonwebtoken, multer, pdf-parse
- Database: MongoDB via Mongoose
- Shared: Node.js runtime

```mermaid
graph LR
subgraph "Client Dependencies"
R["react"]
RR["react-router-dom"]
AX["axios"]
TS["typescript"]
TW["tailwindcss"]
end
subgraph "Server Dependencies"
E["express"]
CO["cors"]
DOT["dotenv"]
BC["bcryptjs"]
JT["jsonwebtoken"]
MU["multer"]
PP["pdf-parse"]
MG["mongoose"]
end
subgraph "Shared Runtime"
NJ["Node.js"]
end
R --> NJ
RR --> NJ
AX --> NJ
TS --> NJ
TW --> NJ
E --> NJ
CO --> NJ
DOT --> NJ
BC --> NJ
JT --> NJ
MU --> NJ
PP --> NJ
MG --> NJ
```

**Diagram sources**
- [client/package.json:11-33](file://client/package.json#L11-L33)
- [server/package.json:9-18](file://server/package.json#L9-L18)
- [package.json:6-14](file://package.json#L6-L14)

**Section sources**
- [client/package.json:11-33](file://client/package.json#L11-L33)
- [server/package.json:9-18](file://server/package.json#L9-L18)
- [package.json:6-14](file://package.json#L6-L14)

## Performance Considerations
- PDF parsing: Ensure resumes are not image-based scans; otherwise text extraction may fail
- File size limits: Multer is configured to accept up to 5 MB per file; large PDFs may be rejected
- Network bandwidth: The client sends multipart/form-data; consider chunking for very large files if needed
- Database writes: Analysis records include sampled resume text; consider indexing and capped collections for history if scale grows
- Tokenization and matching: N-gram extraction and keyword matching are CPU-bound; caching repeated results could reduce load

## Troubleshooting Guide
Common issues and resolutions:
- PDF parsing errors: Verify the uploaded file is a valid PDF and not a scanned image
- Authentication failures: Confirm the token exists in local storage and is not expired
- Protected route redirects: Ensure the user is logged in and the session is verified before accessing tools
- Server errors: Check the server logs for unhandled exceptions and malformed requests

**Section sources**
- [server/server.js:27-34](file://server/server.js#L27-L34)
- [client/src/context/AuthContext.tsx:26-45](file://client/src/context/AuthContext.tsx#L26-L45)
- [client/src/components/ProtectedRoute.tsx:4-21](file://client/src/components/ProtectedRoute.tsx#L4-L21)
- [server/routes/match.js:10-20](file://server/routes/match.js#L10-L20)

## Conclusion
Resume Matcher provides a practical solution for job seekers to tailor their resumes to specific roles, backed by robust keyword matching, category scoring, and ATS simulation. Its modular MERN architecture cleanly separates concerns between the React client, Express server, and MongoDB persistence, while reusable utilities encapsulate PDF parsing and matching logic. The platform’s dashboard-driven navigation and protected routes ensure a secure and user-friendly experience, enabling users to track historical analyses and iterate toward stronger ATS alignment.