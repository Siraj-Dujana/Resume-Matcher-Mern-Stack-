# ResumeAI Matcher

**ResumeAI Matcher** is a full-featured MERN stack web application that helps users analyze, compare, and optimize resumes against job descriptions. It also includes an ATS (Applicant Tracking System) simulator to check resume formatting and keyword relevance.

---

## 🌟 Features

### Authentication
- JWT-based signup/login
- Secure password hashing with bcrypt

### Resume Matching
- **Single Match**: Upload 1 resume + job description, get match score, missing keywords, and improvement suggestions.
- **Multi-Compare**: Upload multiple resumes (2-10) and rank them against a single job description.
- **ATS Simulator**: Upload a resume to evaluate formatting, structure, skill keywords, education, and work experience.

### Dashboard
- View analysis history
- Quick-access to all tools

### PDF Parsing
- Server-side extraction of text from PDF resumes using `pdf-parse`

### Scoring Breakdown
- Skills: 25%
- Work Experience: 25%
- Education: 15%
- Formatting: 20%
- Contact Info: 15%
- Pass threshold: 65%

---

## 🏗 Tech Stack

**Frontend**
- React + Vite + TypeScript
- TailwindCSS for styling
- Custom components (Button, Card, File Upload, Score Circle, etc.)

**Backend**
- Node.js + Express
- MongoDB with Mongoose
- JWT authentication
- PDF parsing & keyword matching

**Deployment**
- Frontend deployed on [Vercel](https://resume-matcher-ai-ivory.vercel.app)
- Backend uses Vercel serverless functions
- Database hosted on MongoDB Atlas

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local or Atlas)
- NPM / Yarn

### Local Setup

1. **Clone the repo**
```bash
git clone https://vercel.com/siraj-dujanas-projects/resume-matcher-ai
cd resume-matcher
````

2. **Install dependencies**

```bash
cd client
npm install

cd ../server
npm install
```

3. **Setup environment variables**
   Create a `.env` file in `server/` (or root if using serverless API) with:

```env
MONGO_URI=your-mongodb-atlas-connection-string
JWT_SECRET=your-secret-key
```

4. **Start the backend**

```bash
cd server
npm run dev
```

5. **Start the frontend**

```bash
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the app.

---

## 📦 Project Structure

```
resume matcher/
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # UI components & layouts
│   │   ├── context/       # AuthContext
│   │   ├── pages/         # Landing, Login, Dashboard, SingleMatch, MultiCompare, ATSSimulator
│   │   └── lib/           # API utils
│   └── public/images/     # Hero banner and images
└── server/                # Express backend
    ├── server.js          # Entry point
    ├── config/db.js       # MongoDB connection
    ├── models/            # User + Analysis schemas
    ├── middleware/        # JWT auth
    ├── routes/            # /api/auth + /api/match endpoints
    └── utils/             # PDF parser + keyword matching
```

---

## 🔗 Live Demo

Check the live application: [ResumeAI Matcher](https://resume-matcher-ai-ivory.vercel.app)

---

## 📄 License

This project is licensed under the MIT License.

```
