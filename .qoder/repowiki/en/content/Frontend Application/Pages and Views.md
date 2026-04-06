# Pages and Views

<cite>
**Referenced Files in This Document**
- [App.tsx](file://client/src/App.tsx)
- [Navbar.tsx](file://client/src/components/layout/Navbar.tsx)
- [ProtectedRoute.tsx](file://client/src/components/ProtectedRoute.tsx)
- [AuthContext.tsx](file://client/src/context/AuthContext.tsx)
- [api.ts](file://client/src/lib/api.ts)
- [Landing.tsx](file://client/src/pages/Landing.tsx)
- [Login.tsx](file://client/src/pages/Login.tsx)
- [Register.tsx](file://client/src/pages/Register.tsx)
- [Dashboard.tsx](file://client/src/pages/Dashboard.tsx)
- [SingleMatch.tsx](file://client/src/pages/SingleMatch.tsx)
- [MultiCompare.tsx](file://client/src/pages/MultiCompare.tsx)
- [ATSSimulator.tsx](file://client/src/pages/ATSSimulator.tsx)
- [FileUpload.tsx](file://client/src/components/FileUpload.tsx)
- [ScoreCircle.tsx](file://client/src/components/ScoreCircle.tsx)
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
This document provides comprehensive documentation for all application pages and views. It covers the Landing, Login, Register, Dashboard, SingleMatch, MultiCompare, and ATSSimulator pages. For each page, we explain functionality, data fetching patterns, form handling, user interactions, routing configuration, navigation, authentication integration, UI components, state management, API integration, transitions, loading states, error handling, and responsive design considerations.

## Project Structure
The application is a React client with TypeScript and Tailwind CSS. Routing is handled via React Router DOM. Authentication is centralized through a context provider with protected routes. API communication is abstracted via an Axios instance with interceptors for token injection and automatic logout on 401.

```mermaid
graph TB
subgraph "Routing Layer"
App["App.tsx"]
Routes["React Router Routes"]
Protected["ProtectedRoute.tsx"]
end
subgraph "Auth Layer"
AuthCtx["AuthContext.tsx"]
ApiIntc["api.ts (Axios Interceptors)"]
end
subgraph "UI Shell"
Navbar["Navbar.tsx"]
end
subgraph "Pages"
Landing["Landing.tsx"]
Login["Login.tsx"]
Register["Register.tsx"]
Dashboard["Dashboard.tsx"]
SingleMatch["SingleMatch.tsx"]
MultiCompare["MultiCompare.tsx"]
ATSSimulator["ATSSimulator.tsx"]
end
subgraph "Shared Components"
FileUpload["FileUpload.tsx"]
ScoreCircle["ScoreCircle.tsx"]
end
App --> Routes
Routes --> Protected
Protected --> Dashboard
Protected --> SingleMatch
Protected --> MultiCompare
Protected --> ATSSimulator
Routes --> Landing
Routes --> Login
Routes --> Register
App --> AuthCtx
AuthCtx --> ApiIntc
App --> Navbar
SingleMatch --> FileUpload
MultiCompare --> FileUpload
ATSSimulator --> FileUpload
SingleMatch --> ScoreCircle
MultiCompare --> ScoreCircle
ATSSimulator --> ScoreCircle
```

**Diagram sources**
- [App.tsx:13-60](file://client/src/App.tsx#L13-L60)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [api.ts:3-29](file://client/src/lib/api.ts#L3-L29)
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)
- [Landing.tsx:70-204](file://client/src/pages/Landing.tsx#L70-L204)
- [Login.tsx:10-95](file://client/src/pages/Login.tsx#L10-L95)
- [Register.tsx:10-112](file://client/src/pages/Register.tsx#L10-L112)
- [Dashboard.tsx:42-163](file://client/src/pages/Dashboard.tsx#L42-L163)
- [SingleMatch.tsx:29-253](file://client/src/pages/SingleMatch.tsx#L29-L253)
- [MultiCompare.tsx:29-247](file://client/src/pages/MultiCompare.tsx#L29-L247)
- [ATSSimulator.tsx:39-272](file://client/src/pages/ATSSimulator.tsx#L39-L272)
- [FileUpload.tsx:14-92](file://client/src/components/FileUpload.tsx#L14-L92)
- [ScoreCircle.tsx:11-72](file://client/src/components/ScoreCircle.tsx#L11-L72)

**Section sources**
- [App.tsx:13-60](file://client/src/App.tsx#L13-L60)
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [api.ts:3-29](file://client/src/lib/api.ts#L3-L29)

## Core Components
- Authentication Context: Centralizes user state, token persistence, login/register/logout, and initial token verification on app load.
- Protected Route Wrapper: Guards authenticated routes and shows a loader while verifying session state.
- API Client: Shared Axios instance with base URL and interceptors for Authorization header injection and 401 handling.
- Navigation Bar: Dynamic navigation bar that adapts to logged-in/logged-out states and highlights current route.
- Page-Specific Components: Each page encapsulates its own forms, state, and result rendering.

Key integration points:
- All authenticated pages are wrapped with ProtectedRoute.
- Authenticated state drives Navbar links and logout behavior.
- API client injects Authorization header automatically.

**Section sources**
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [api.ts:8-26](file://client/src/lib/api.ts#L8-L26)
- [Navbar.tsx:7-114](file://client/src/components/layout/Navbar.tsx#L7-L114)

## Architecture Overview
The routing layer defines public and protected routes. Protected routes render a page only when the user is authenticated. Authentication state is managed by the context provider and persisted in local storage. The API client injects tokens and handles unauthorized responses by clearing state and redirecting to login.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Router as "React Router"
participant Guard as "ProtectedRoute"
participant Auth as "AuthContext"
participant Page as "Page Component"
participant API as "api.ts"
Browser->>Router : Navigate to "/dashboard"
Router->>Guard : Render ProtectedRoute
Guard->>Auth : Check user and isLoading
alt Loading
Guard-->>Browser : Show spinner
else Logged in
Guard->>Page : Render page
Page->>API : Make authenticated request
API-->>Page : Return data
else Not logged in
Guard-->>Browser : Redirect to "/login"
end
```

**Diagram sources**
- [App.tsx:23-30](file://client/src/App.tsx#L23-L30)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [AuthContext.tsx:26-45](file://client/src/context/AuthContext.tsx#L26-L45)
- [api.ts:8-26](file://client/src/lib/api.ts#L8-L26)

## Detailed Component Analysis

### Landing Page
- Purpose: Marketing and conversion page introducing features, steps, and value proposition.
- Key UI: Hero banner, feature cards, steps, statistics, and call-to-action sections.
- Navigation: Links to Register and Login for conversion.
- Responsive Design: Grid layouts adapt to mobile and desktop; hero overlay and background image support responsiveness.

User interaction flow:
- Clicking “Start Matching Free” navigates to registration.
- Clicking “Sign In” navigates to login.

**Section sources**
- [Landing.tsx:70-204](file://client/src/pages/Landing.tsx#L70-L204)

### Login Page
- Purpose: Authenticate existing users.
- Form Handling:
  - Controlled inputs for email and password.
  - Validation runs before submission; prevents empty credentials.
  - Loading state disables submit button during network request.
- Error Handling: Displays server-side error messages inside an alert-like badge.
- Navigation: On success, redirects to dashboard; otherwise shows error.
- Integration: Uses AuthContext.login to authenticate and persist token/user.

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login.tsx"
participant A as "AuthContext"
participant R as "Router"
U->>L : Submit form
L->>L : Validate inputs
L->>A : login(email, password)
A-->>L : Resolve or reject
alt Success
L->>R : navigate("/dashboard")
else Error
L->>L : Set error message
end
```

**Diagram sources**
- [Login.tsx:18-31](file://client/src/pages/Login.tsx#L18-L31)
- [AuthContext.tsx:47-53](file://client/src/context/AuthContext.tsx#L47-L53)

**Section sources**
- [Login.tsx:10-95](file://client/src/pages/Login.tsx#L10-L95)
- [AuthContext.tsx:47-53](file://client/src/context/AuthContext.tsx#L47-L53)

### Register Page
- Purpose: Create new user accounts.
- Form Handling:
  - Controlled inputs for name, email, password.
  - Client-side password length check.
  - Loading state and error messaging.
- Navigation: On success, redirects to dashboard; otherwise shows error.
- Integration: Uses AuthContext.register to create account and persist token/user.

```mermaid
sequenceDiagram
participant U as "User"
participant R as "Register.tsx"
participant A as "AuthContext"
participant R2 as "Router"
U->>R : Submit form
R->>R : Validate inputs (incl. password length)
R->>A : register(name, email, password)
A-->>R : Resolve or reject
alt Success
R->>R2 : navigate("/dashboard")
else Error
R->>R : Set error message
end
```

**Diagram sources**
- [Register.tsx:19-36](file://client/src/pages/Register.tsx#L19-L36)
- [AuthContext.tsx:55-61](file://client/src/context/AuthContext.tsx#L55-L61)

**Section sources**
- [Register.tsx:10-112](file://client/src/pages/Register.tsx#L10-L112)
- [AuthContext.tsx:55-61](file://client/src/context/AuthContext.tsx#L55-L61)

### Dashboard Page
- Purpose: Central hub for authenticated users to select tools and review recent analyses.
- Data Fetching:
  - On mount, fetches analysis history from /match/history.
  - Loading state shows a spinner; empty state displays guidance.
- Tool Cards: Links to SingleMatch, MultiCompare, and ATSSimulator.
- History Rendering: Displays type, title/date, and per-resume scores with color-coded badges.

```mermaid
flowchart TD
Start(["Mount Dashboard"]) --> Fetch["Fetch /match/history"]
Fetch --> Loading["Show loading spinner"]
Loading --> Done{"Response received?"}
Done --> |Yes| SetData["Set history state"]
Done --> |No| Ignore["Ignore error"]
SetData --> Render["Render tool cards and history"]
Ignore --> Render
Render --> End(["Idle"])
```

**Diagram sources**
- [Dashboard.tsx:47-59](file://client/src/pages/Dashboard.tsx#L47-L59)

**Section sources**
- [Dashboard.tsx:42-163](file://client/src/pages/Dashboard.tsx#L42-L163)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)

### SingleMatch Page
- Purpose: Match a single resume against a job description and show detailed results.
- Inputs:
  - FileUpload for resume (PDF).
  - Text area for job description; optional job title.
- Submission:
  - Validates presence of resume and job description.
  - Builds FormData and posts to /match/single.
  - Handles loading, error, and result states.
- Results:
  - Overall score circle.
  - Category scores with progress bars.
  - Matched and missing keywords with badges.
  - Improvement suggestions list.
- Navigation: Back to dashboard via link.

```mermaid
sequenceDiagram
participant U as "User"
participant SM as "SingleMatch.tsx"
participant API as "api.ts"
participant FU as "FileUpload.tsx"
U->>FU : Select PDF
U->>SM : Enter job description (and optional title)
U->>SM : Click "Analyze Match"
SM->>SM : Validate inputs
SM->>API : POST /match/single (FormData)
API-->>SM : Return match result
SM->>SM : Render score circle, categories, keywords, suggestions
```

**Diagram sources**
- [SingleMatch.tsx:37-63](file://client/src/pages/SingleMatch.tsx#L37-L63)
- [FileUpload.tsx:21-38](file://client/src/components/FileUpload.tsx#L21-L38)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)

**Section sources**
- [SingleMatch.tsx:29-253](file://client/src/pages/SingleMatch.tsx#L29-L253)
- [FileUpload.tsx:14-92](file://client/src/components/FileUpload.tsx#L14-L92)
- [ScoreCircle.tsx:11-72](file://client/src/components/ScoreCircle.tsx#L11-L72)

### MultiCompare Page
- Purpose: Upload multiple resumes and compare them against a single job description.
- Inputs:
  - FileUpload supports multiple PDFs (up to 10).
  - Job description and optional job title.
- Submission:
  - Validates at least two resumes and a job description.
  - Posts FormData to /match/multi.
  - Sets loading and clears previous results.
- Results:
  - Rankings list with medals/trophies for top candidates.
  - Detailed score breakdown for the selected resume.
  - Matched and missing keywords for the selected resume.
- Interaction: Click a row to view details for that resume.

```mermaid
sequenceDiagram
participant U as "User"
participant MC as "MultiCompare.tsx"
participant API as "api.ts"
participant FU as "FileUpload.tsx"
U->>FU : Select 2+ PDFs
U->>MC : Enter job description (and optional title)
U->>MC : Click "Compare N Resumes"
MC->>MC : Validate inputs
MC->>API : POST /match/multi (FormData)
API-->>MC : Return results array
MC->>MC : Render rankings and selected detail
```

**Diagram sources**
- [MultiCompare.tsx:38-64](file://client/src/pages/MultiCompare.tsx#L38-L64)
- [FileUpload.tsx:21-38](file://client/src/components/FileUpload.tsx#L21-L38)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)

**Section sources**
- [MultiCompare.tsx:29-247](file://client/src/pages/MultiCompare.tsx#L29-L247)
- [FileUpload.tsx:14-92](file://client/src/components/FileUpload.tsx#L14-L92)
- [ScoreCircle.tsx:11-72](file://client/src/components/ScoreCircle.tsx#L11-L72)

### ATSSimulator Page
- Purpose: Simulate how an ATS would score a resume with a category-by-category breakdown.
- Inputs:
  - FileUpload for a single resume.
  - Job description and optional job title.
- Submission:
  - Validates resume and job description.
  - Posts FormData to /match/ats.
  - Handles loading and error states.
- Results:
  - ATS score circle with pass/fail indicator based on threshold.
  - Category breakdown with weights and progress bars.
  - Detected and missing keywords.
  - Recommendations to improve ATS score.

```mermaid
sequenceDiagram
participant U as "User"
participant ATS as "ATSSimulator.tsx"
participant API as "api.ts"
participant FU as "FileUpload.tsx"
U->>FU : Select PDF
U->>ATS : Enter job description (and optional title)
U->>ATS : Click "Run ATS Scan"
ATS->>ATS : Validate inputs
ATS->>API : POST /match/ats (FormData)
API-->>ATS : Return ATS result
ATS->>ATS : Render score circle, breakdown, keywords, suggestions
```

**Diagram sources**
- [ATSSimulator.tsx:47-72](file://client/src/pages/ATSSimulator.tsx#L47-L72)
- [FileUpload.tsx:21-38](file://client/src/components/FileUpload.tsx#L21-L38)
- [api.ts:3-6](file://client/src/lib/api.ts#L3-L6)

**Section sources**
- [ATSSimulator.tsx:39-272](file://client/src/pages/ATSSimulator.tsx#L39-L272)
- [FileUpload.tsx:14-92](file://client/src/components/FileUpload.tsx#L14-L92)
- [ScoreCircle.tsx:11-72](file://client/src/components/ScoreCircle.tsx#L11-L72)

## Dependency Analysis
- Routing depends on React Router and ProtectedRoute guards authenticated pages.
- ProtectedRoute depends on AuthContext for user state and loading status.
- Pages depend on shared UI components (FileUpload, ScoreCircle) and the API client.
- API client depends on local storage for token retrieval and sets Authorization header.

```mermaid
graph LR
App["App.tsx"] --> Routes["React Router Routes"]
Routes --> Protected["ProtectedRoute.tsx"]
Protected --> Dashboard["Dashboard.tsx"]
Protected --> SingleMatch["SingleMatch.tsx"]
Protected --> MultiCompare["MultiCompare.tsx"]
Protected --> ATSSimulator["ATSSimulator.tsx"]
Routes --> Landing["Landing.tsx"]
Routes --> Login["Login.tsx"]
Routes --> Register["Register.tsx"]
Protected --> Auth["AuthContext.tsx"]
Auth --> API["api.ts"]
SingleMatch --> FileU["FileUpload.tsx"]
MultiCompare --> FileU
ATSSimulator --> FileU
SingleMatch --> ScoreC["ScoreCircle.tsx"]
MultiCompare --> ScoreC
ATSSimulator --> ScoreC
```

**Diagram sources**
- [App.tsx:13-60](file://client/src/App.tsx#L13-L60)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [api.ts:3-29](file://client/src/lib/api.ts#L3-L29)
- [FileUpload.tsx:14-92](file://client/src/components/FileUpload.tsx#L14-L92)
- [ScoreCircle.tsx:11-72](file://client/src/components/ScoreCircle.tsx#L11-L72)

**Section sources**
- [App.tsx:13-60](file://client/src/App.tsx#L13-L60)
- [ProtectedRoute.tsx:4-20](file://client/src/components/ProtectedRoute.tsx#L4-L20)
- [AuthContext.tsx:21-75](file://client/src/context/AuthContext.tsx#L21-L75)
- [api.ts:3-29](file://client/src/lib/api.ts#L3-L29)

## Performance Considerations
- Network Requests:
  - Use minimal re-renders by lifting state where appropriate.
  - Debounce or throttle heavy inputs (e.g., long job descriptions) if extended in future iterations.
- File Handling:
  - Limit concurrent uploads and enforce reasonable file counts (already enforced by FileUpload).
  - Consider chunked uploads for very large files if scaling.
- UI Responsiveness:
  - Keep result rendering efficient; virtualize long lists if histories grow large.
  - Avoid unnecessary deep equality checks in memoization.
- Caching:
  - Consider caching recent analysis results locally to reduce repeated requests.

## Troubleshooting Guide
Common issues and resolutions:
- Authentication Failures:
  - Symptom: Redirect to login after navigating to a protected page.
  - Cause: Token invalid/expired or server returned 401.
  - Resolution: Auth interceptor removes token and user from storage and redirects to login.
- Form Submission Errors:
  - Symptom: Error message appears after submitting Login/Register/Analysis forms.
  - Cause: Backend validation errors or network failures.
  - Resolution: Ensure required fields are filled; check network connectivity; retry submission.
- Protected Route Loading:
  - Symptom: Spinner shown while verifying session.
  - Cause: Initial token verification in AuthContext.
  - Resolution: Wait for verification; if stuck, clear browser storage and log in again.
- File Upload Issues:
  - Symptom: Cannot select or drag PDFs.
  - Cause: Acceptance rules or max files exceeded.
  - Resolution: Ensure PDF only, respect max files limit.

**Section sources**
- [api.ts:16-26](file://client/src/lib/api.ts#L16-L26)
- [ProtectedRoute.tsx:7-13](file://client/src/components/ProtectedRoute.tsx#L7-L13)
- [AuthContext.tsx:32-42](file://client/src/context/AuthContext.tsx#L32-L42)
- [FileUpload.tsx:33-38](file://client/src/components/FileUpload.tsx#L33-L38)

## Conclusion
The application’s pages are structured around clear responsibilities: marketing (Landing), authentication (Login, Register), and core analysis (Dashboard, SingleMatch, MultiCompare, ATSSimulator). Authentication is robustly integrated via context and protected routes, with a centralized API client handling tokens and errors. UI components are reusable and focused, enabling consistent user experiences across pages. The documented flows, state management, and integration points provide a solid foundation for maintenance and extension.