# Resume Matching Engine

<cite>
**Referenced Files in This Document**
- [matcher.js](file://server/utils/matcher.js)
- [match.js](file://server/routes/match.js)
- [pdfParser.js](file://server/utils/pdfParser.js)
- [Analysis.js](file://server/models/Analysis.js)
- [server.js](file://server/server.js)
- [SingleMatch.tsx](file://client/src/pages/SingleMatch.tsx)
- [MultiCompare.tsx](file://client/src/pages/MultiCompare.tsx)
- [api.ts](file://client/src/lib/api.ts)
- [package.json](file://package.json)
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
This document describes the resume matching engine that compares job descriptions against resume content to compute match scores and provide actionable suggestions. The algorithm performs keyword extraction using N-gram analysis with configurable sizes up to 3, categorizes keywords into skills, education, and experience, and computes both overall and category-specific match percentages. It also evaluates resume formatting quality and generates improvement recommendations based on missing keywords and category scores.

## Project Structure
The system consists of:
- A Node.js/Express backend with MongoDB persistence
- A React/TypeScript frontend for user interaction
- A matching engine implemented in JavaScript utilities
- PDF parsing for resume ingestion

```mermaid
graph TB
subgraph "Client"
FE_Single["SingleMatch.tsx"]
FE_Multi["MultiCompare.tsx"]
FE_API["api.ts"]
end
subgraph "Server"
SRV["server.js"]
ROUTE_MATCH["routes/match.js"]
UTIL_PDF["utils/pdfParser.js"]
UTIL_MATCHER["utils/matcher.js"]
MODEL_ANALYSIS["models/Analysis.js"]
end
subgraph "External"
PDF_PARSE["pdf-parse"]
MONGO_DB["MongoDB"]
end
FE_Single --> FE_API
FE_Multi --> FE_API
FE_API --> SRV
SRV --> ROUTE_MATCH
ROUTE_MATCH --> UTIL_PDF
ROUTE_MATCH --> UTIL_MATCHER
ROUTE_MATCH --> MODEL_ANALYSIS
MODEL_ANALYSIS --> MONGO_DB
UTIL_PDF --> PDF_PARSE
```

**Diagram sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [SingleMatch.tsx:1-254](file://client/src/pages/SingleMatch.tsx#L1-L254)
- [MultiCompare.tsx:1-248](file://client/src/pages/MultiCompare.tsx#L1-L248)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

**Section sources**
- [server.js:1-45](file://server/server.js#L1-L45)
- [match.js:1-195](file://server/routes/match.js#L1-L195)
- [matcher.js:1-216](file://server/utils/matcher.js#L1-L216)
- [pdfParser.js:1-12](file://server/utils/pdfParser.js#L1-L12)
- [Analysis.js:1-40](file://server/models/Analysis.js#L1-L40)
- [SingleMatch.tsx:1-254](file://client/src/pages/SingleMatch.tsx#L1-L254)
- [MultiCompare.tsx:1-248](file://client/src/pages/MultiCompare.tsx#L1-L248)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [package.json:1-16](file://package.json#L1-L16)

## Core Components
- Keyword and category lexicons define skill, education, and experience terms.
- Tokenization and N-gram extraction normalize and expand candidate text.
- Job description keyword extraction combines direct matches and frequent term mining.
- Matching compares extracted keywords against resume content using string inclusion and N-gram overlap.
- Scoring aggregates overall match percentage, category-specific scores, and formatting evaluation.
- Suggestion generation provides tailored recommendations based on missing keywords and category thresholds.

**Section sources**
- [matcher.js:3-38](file://server/utils/matcher.js#L3-L38)
- [matcher.js:40-59](file://server/utils/matcher.js#L40-L59)
- [matcher.js:61-101](file://server/utils/matcher.js#L61-L101)
- [matcher.js:103-157](file://server/utils/matcher.js#L103-L157)
- [matcher.js:159-178](file://server/utils/matcher.js#L159-L178)
- [matcher.js:180-215](file://server/utils/matcher.js#L180-L215)

## Architecture Overview
The matching pipeline integrates frontend uploads, backend route handlers, PDF parsing, and the matching engine. Results are persisted to MongoDB and returned to the client.

```mermaid
sequenceDiagram
participant U as "User"
participant FE as "SingleMatch.tsx"
participant API as "api.ts"
participant SRV as "server.js"
participant RT as "routes/match.js"
participant PDF as "utils/pdfParser.js"
participant MCH as "utils/matcher.js"
participant DB as "models/Analysis.js"
U->>FE : "Upload PDF + Paste JD"
FE->>API : "POST /api/match/single"
API->>SRV : "Forward request"
SRV->>RT : "Dispatch to route handler"
RT->>PDF : "extractTextFromPDF(buffer)"
PDF-->>RT : "resumeText"
RT->>MCH : "analyzeMatch(resumeText, jobDescription)"
MCH-->>RT : "match result"
RT->>DB : "Persist analysis"
DB-->>RT : "analysisId"
RT-->>API : "{analysisId, fileName, ...result}"
API-->>FE : "JSON response"
FE-->>U : "Display scores, keywords, suggestions"
```

**Diagram sources**
- [SingleMatch.tsx:37-63](file://client/src/pages/SingleMatch.tsx#L37-L63)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)
- [server.js:19-25](file://server/server.js#L19-L25)
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:39-39](file://server/models/Analysis.js#L39-L39)

## Detailed Component Analysis

### Keyword Extraction and N-gram Analysis
- Tokenization converts text to lowercase, removes punctuation, splits on whitespace, and filters short tokens.
- N-gram extraction builds a set of unigrams and bigrams through trigrams, enabling flexible matching across phrases.
- Job description keyword extraction:
  - Builds N-grams from the job description.
  - Matches against predefined skill/education/experience lexicons using substring or N-gram inclusion.
  - Identifies frequent non-stopwords as additional keywords when appearing two or more times.

```mermaid
flowchart TD
Start(["Start"]) --> Tok["Tokenize jobDescription"]
Tok --> Ngrams["Generate N-grams up to 3"]
Ngrams --> LexMatch["Match against lexicons<br/>substring or N-gram"]
LexMatch --> Freq["Compute token frequencies<br/>exclude stop words"]
Freq --> Filter["Filter tokens with frequency >= 2"]
Filter --> Combine["Combine matched lexicon keywords<br/>with frequent tokens"]
Combine --> End(["Return jdKeywords"])
```

**Diagram sources**
- [matcher.js:40-59](file://server/utils/matcher.js#L40-L59)
- [matcher.js:61-101](file://server/utils/matcher.js#L61-L101)

**Section sources**
- [matcher.js:40-59](file://server/utils/matcher.js#L40-L59)
- [matcher.js:61-101](file://server/utils/matcher.js#L61-L101)

### Three-Category Classification System
- Categories: skills, education, experience.
- Categorization checks containment in predefined lists; fallback to skills if no category matches.
- Category totals and matched counts are computed from the job description keywords.

```mermaid
flowchart TD
K["Keyword"] --> CheckE["Is keyword in education list?"]
CheckE --> |Yes| CatE["Category = education"]
CheckE --> |No| CheckX["Is keyword in experience list?"]
CheckX --> |Yes| CatX["Category = experience"]
CheckX --> |No| CatS["Category = skills"]
```

**Diagram sources**
- [matcher.js:103-108](file://server/utils/matcher.js#L103-L108)

**Section sources**
- [matcher.js:103-108](file://server/utils/matcher.js#L103-L108)

### Matching Algorithm: Direct and N-gram Overlap Detection
- For each job description keyword, the algorithm checks:
  - Exact substring match in the resume text.
  - Presence of the keyword as an N-gram in the resume’s N-gram set.
- Maintains matched and missing keyword sets, deduplicated.

```mermaid
flowchart TD
Start(["For each jdKeyword"]) --> CheckSub["Check substring in resume"]
CheckSub --> SubFound{"Substring found?"}
SubFound --> |Yes| AddMatch["Add to matched"]
SubFound --> |No| CheckNgram["Check N-gram in resumeNgrams"]
CheckNgram --> NgramFound{"N-gram found?"}
NgramFound --> |Yes| AddMatch
NgramFound --> |No| AddMiss["Add to missing"]
AddMatch --> Next["Next keyword"]
AddMiss --> Next
Next --> End(["Done"])
```

**Diagram sources**
- [matcher.js:110-124](file://server/utils/matcher.js#L110-L124)

**Section sources**
- [matcher.js:110-124](file://server/utils/matcher.js#L110-L124)

### Scoring Mechanism
- Overall match percentage: rounded ratio of matched keywords to total job description keywords.
- Category-specific scores: rounded ratios of matched per category total; defaults applied when category totals are zero.
- Formatting score: derived from presence of section headers, word count range, and bullet/numbered line indicators.
- ATS mode: weighted composite score combining category scores and relevance with a pass threshold.

```mermaid
flowchart TD
Start(["Inputs: matched[], missing[], jdKeywords[]"]) --> Count["totalKeywords = jdKeywords.length || 1"]
Count --> Overall["overallScore = round(matched.length/totalKeywords*100)"]
Overall --> InitCats["Initialize category totals and matched counts"]
InitCats --> Loop["For each jdKeyword"]
Loop --> Cat["Categorize keyword"]
Cat --> IncTot["Increment category.total"]
IncTot --> IsMatch{"Is keyword matched?"}
IsMatch --> |Yes| IncMatch["Increment category.matched"]
IsMatch --> |No| Next["Next"]
IncMatch --> Next
Next --> DoneCats["Compute categoryScores (rounded)"]
DoneCats --> Format["evaluateFormatting(resumeText)"]
Format --> Output["Return {score, matched, missing, suggestions, categoryScores}"]
```

**Diagram sources**
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [matcher.js:159-178](file://server/utils/matcher.js#L159-L178)

**Section sources**
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [matcher.js:159-178](file://server/utils/matcher.js#L159-L178)

### Suggestion Generation System
- Generates recommendations based on:
  - High-priority missing keywords (top 5).
  - Low category scores (skills, experience, education).
  - Formatting score below threshold.
  - Low absolute number of matched keywords.
  - Fallback suggestion when no issues are detected.

```mermaid
flowchart TD
Start(["Inputs: missing[], categoryScores, matched[]"]) --> MissLen["missing.length > 5?"]
MissLen --> |Yes| AddTop["Add top 5 missing keywords"]
MissLen --> |No| MissMore{"missing.length > 0?"}
MissMore --> |Yes| AddAll["Add all missing keywords"]
MissMore --> |No| SkipMiss["Skip"]
AddTop --> CatSkills{"skills < 50?"}
AddAll --> CatSkills
SkipMiss --> CatSkills
CatSkills --> |Yes| AddSkill["Add skills suggestion"]
CatSkills --> |No| CatExp{"experience < 50?"}
AddSkill --> CatExp
CatExp --> |Yes| AddExp["Add experience suggestion"]
CatExp --> |No| CatEdu{"education < 50?"}
AddExp --> CatEdu
CatEdu --> |Yes| AddEdu["Add education suggestion"]
CatEdu --> |No| CatFmt{"formatting < 60?"}
AddEdu --> CatFmt
CatFmt --> |Yes| AddFmt["Add formatting suggestion"]
CatFmt --> |No| LowMatch{"matched.length < 10?"}
AddFmt --> LowMatch
LowMatch --> |Yes| AddLow["Add low-match suggestion"]
LowMatch --> |No| Fallback{"No suggestions?"}
AddLow --> Fallback
Fallback --> |Yes| AddFallback["Add fallback suggestion"]
Fallback --> |No| End(["Return suggestions"])
AddFallback --> End
```

**Diagram sources**
- [matcher.js:180-215](file://server/utils/matcher.js#L180-L215)

**Section sources**
- [matcher.js:180-215](file://server/utils/matcher.js#L180-L215)

### Backend Route Handlers and Data Persistence
- Single match endpoint: validates PDF and job description, extracts text, runs matching, persists analysis, and returns results.
- Multi-resume comparison endpoint: processes multiple PDFs, sorts by score, persists batch results.
- ATS simulation endpoint: computes weighted ATS score and pass threshold.
- History endpoint: retrieves recent analysis records for the authenticated user.

```mermaid
sequenceDiagram
participant C as "Client"
participant R as "routes/match.js"
participant P as "utils/pdfParser.js"
participant M as "utils/matcher.js"
participant D as "models/Analysis.js"
C->>R : "POST /api/match/single"
R->>P : "extractTextFromPDF(buffer)"
P-->>R : "resumeText"
R->>M : "analyzeMatch(resumeText, jobDescription)"
M-->>R : "result"
R->>D : "create(analysis)"
D-->>R : "analysisId"
R-->>C : "{analysisId, fileName, ...result}"
```

**Diagram sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [pdfParser.js:3-11](file://server/utils/pdfParser.js#L3-L11)
- [matcher.js:110-157](file://server/utils/matcher.js#L110-L157)
- [Analysis.js:39-39](file://server/models/Analysis.js#L39-L39)

**Section sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [match.js:66-117](file://server/routes/match.js#L66-L117)
- [match.js:119-177](file://server/routes/match.js#L119-L177)
- [match.js:179-192](file://server/routes/match.js#L179-L192)
- [Analysis.js:3-37](file://server/models/Analysis.js#L3-L37)

### Frontend Integration
- SingleMatch page: handles file upload, job title/description input, sends multipart form data, displays scores, matched/missing keywords, and suggestions.
- MultiCompare page: supports multiple resume uploads, ranks results, and shows detailed analysis for a selected resume.
- API client: attaches JWT token to requests and redirects to login on 401.

```mermaid
sequenceDiagram
participant FE as "SingleMatch.tsx"
participant API as "api.ts"
participant SRV as "server.js"
participant RT as "routes/match.js"
FE->>API : "POST /api/match/single"
API->>SRV : "Forward with Authorization header"
SRV->>RT : "Dispatch"
RT-->>API : "JSON result"
API-->>FE : "Render results"
```

**Diagram sources**
- [SingleMatch.tsx:37-63](file://client/src/pages/SingleMatch.tsx#L37-L63)
- [api.ts:8-14](file://client/src/lib/api.ts#L8-L14)
- [server.js:19-25](file://server/server.js#L19-L25)
- [match.js:22-64](file://server/routes/match.js#L22-L64)

**Section sources**
- [SingleMatch.tsx:1-254](file://client/src/pages/SingleMatch.tsx#L1-L254)
- [MultiCompare.tsx:1-248](file://client/src/pages/MultiCompare.tsx#L1-L248)
- [api.ts:1-29](file://client/src/lib/api.ts#L1-L29)

## Dependency Analysis
- Internal dependencies:
  - Routes depend on PDF parser and matcher utilities.
  - Matcher depends on category lexicons and helper functions.
  - Analysis model stores results for persistence.
- External dependencies:
  - pdf-parse for PDF text extraction.
  - Express, CORS, Multer, Mongoose, bcrypt, jsonwebtoken for server infrastructure.

```mermaid
graph LR
MATCHER["utils/matcher.js"] --> SKILLS["Skill lexicon"]
MATCHER --> EDU["Education lexicon"]
MATCHER --> EXP["Experience lexicon"]
ROUTES["routes/match.js"] --> PDF["utils/pdfParser.js"]
ROUTES --> MATCHER
ROUTES --> ANALYSIS["models/Analysis.js"]
SERVER["server/server.js"] --> ROUTES
CLIENT["client/*"] --> API["client/lib/api.ts"]
API --> SERVER
```

**Diagram sources**
- [matcher.js:3-38](file://server/utils/matcher.js#L3-L38)
- [match.js:4-5](file://server/routes/match.js#L4-L5)
- [pdfParser.js:1-1](file://server/utils/pdfParser.js#L1-L1)
- [Analysis.js:1-3](file://server/models/Analysis.js#L1-L3)
- [server.js:1-11](file://server/server.js#L1-L11)
- [api.ts:1-6](file://client/src/lib/api.ts#L1-L6)

**Section sources**
- [package.json:6-13](file://package.json#L6-L13)
- [match.js:4-5](file://server/routes/match.js#L4-L5)
- [matcher.js:3-38](file://server/utils/matcher.js#L3-L38)
- [Analysis.js:1-3](file://server/models/Analysis.js#L1-L3)
- [server.js:1-11](file://server/server.js#L1-L11)
- [api.ts:1-6](file://client/src/lib/api.ts#L1-L6)

## Performance Considerations
- Tokenization and N-gram generation operate on normalized lowercase text; ensure job descriptions and resumes are preprocessed consistently.
- Using a Set for N-grams enables O(1) average-time membership checks.
- Stopword filtering reduces noise in frequent-word extraction.
- Category scoring applies defaults when category totals are zero to avoid division by zero.
- Formatting evaluation uses simple heuristics; consider caching or memoization for repeated evaluations on identical resumes.
- For large batches, consider parallelizing PDF parsing and matching per resume.

## Troubleshooting Guide
- PDF parsing failures: Verify the uploaded file is a valid PDF and not an image-scanned document. The parser throws on parse errors.
- Missing text from PDF: Ensure the PDF is text-based; scanned images will yield empty text.
- Route validation errors: The single and multi endpoints require both a PDF and a job description; otherwise they return 400.
- Server errors: Unhandled exceptions are caught centrally and return 500; check server logs for stack traces.
- Authentication: Requests require a valid JWT token; unauthorized responses redirect to login.

**Section sources**
- [match.js:27-35](file://server/routes/match.js#L27-L35)
- [pdfParser.js:7-10](file://server/utils/pdfParser.js#L7-L10)
- [server.js:28-34](file://server/server.js#L28-L34)
- [api.ts:16-26](file://client/src/lib/api.ts#L16-L26)

## Conclusion
The resume matching engine provides a practical, configurable solution for ATS-like keyword matching. By combining N-gram analysis, category-aware scoring, and formatting evaluation, it delivers actionable insights and improvement suggestions. The modular design separates concerns across utilities, routes, and models, while the frontend offers intuitive single and multi-resume comparison experiences.

## Appendices

### Example Operation Walkthrough
- Inputs:
  - Job description: “We seek a Senior React Developer with AWS experience, 3+ years, and strong communication skills.”
  - Resume: “Frontend engineer with React, Node.js, and AWS. Led teams and delivered projects.”
- Steps:
  - Tokenize and build N-grams for the job description.
  - Extract keywords: “senior”, “react”, “developer”, “aws”, “experience”, “years”, “communication”.
  - Categorize: “senior” -> skills, “react” -> skills, “developer” -> skills, “aws” -> skills, “experience” -> experience, “years” -> experience, “communication” -> skills.
  - Match against resume: “react” and “aws” match via substring/N-gram; “senior”, “experience”, “years”, “communication” do not match.
  - Compute scores: overall ~57%, category scores reflect partial coverage; formatting evaluated based on presence of sections and bullet points.
  - Suggestions: add missing keywords, strengthen skills and experience sections, improve formatting.

### API Endpoints Summary
- POST /api/match/single
  - Form fields: resume (PDF), jobDescription (string), jobTitle (optional)
  - Response: analysisId, fileName, score, matchedKeywords, missingKeywords, suggestions, categoryScores
- POST /api/match/multi
  - Form fields: resumes (2–10 PDFs), jobDescription (string), jobTitle (optional)
  - Response: analysisId, results (sorted by score descending)
- POST /api/match/ats
  - Form fields: resume (PDF), jobDescription (string), jobTitle (optional)
  - Response: atsScore, breakdown (weighted components), passThreshold, plus standard fields
- GET /api/match/history
  - Response: recent analysis records for the user

**Section sources**
- [match.js:22-64](file://server/routes/match.js#L22-L64)
- [match.js:66-117](file://server/routes/match.js#L66-L117)
- [match.js:119-177](file://server/routes/match.js#L119-L177)
- [match.js:179-192](file://server/routes/match.js#L179-L192)