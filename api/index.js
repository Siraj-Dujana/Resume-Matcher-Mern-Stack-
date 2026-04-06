import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import pdf from 'pdf-parse/lib/pdf-parse.js';

// ─── Config ────────────────────────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET || 'resume-matcher-jwt-secret-key-dev';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/resume-matcher';

// ─── MongoDB Connection (cached for serverless) ───────────────────────
let cachedDb = null;
async function connectDB() {
  if (cachedDb && mongoose.connection.readyState === 1) return cachedDb;
  const conn = await mongoose.connect(MONGO_URI);
  cachedDb = conn;
  return conn;
}

// ─── Models ────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.models.User || mongoose.model('User', userSchema);

const analysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['single', 'multi', 'ats'], required: true },
  jobTitle: { type: String, default: '' },
  jobDescription: { type: String, required: true },
  resumes: [{
    fileName: String,
    text: String,
    score: Number,
    matchedKeywords: [String],
    missingKeywords: [String],
    suggestions: [String],
    categoryScores: {
      skills: { type: Number, default: 0 },
      experience: { type: Number, default: 0 },
      education: { type: Number, default: 0 },
      formatting: { type: Number, default: 0 },
      relevance: { type: Number, default: 0 },
    },
  }],
}, { timestamps: true });

const Analysis = mongoose.models.Analysis || mongoose.model('Analysis', analysisSchema);

// ─── Auth Middleware ───────────────────────────────────────────────────
function auth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const decoded = jwt.verify(header.split(' ')[1], JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// ─── PDF Parser ───────────────────────────────────────────────────────
async function extractTextFromPDF(buffer) {
  const data = await pdf(buffer);
  return data.text || '';
}

// ─── Matcher Engine ───────────────────────────────────────────────────
const SKILL_KEYWORDS = [
  'javascript','typescript','python','java','c++','c#','ruby','go','rust','swift',
  'react','angular','vue','next.js','node.js','express','django','flask','spring',
  'html','css','sass','tailwind','bootstrap','jquery',
  'sql','mysql','postgresql','mongodb','redis','elasticsearch','firebase',
  'aws','azure','gcp','docker','kubernetes','terraform','jenkins','ci/cd',
  'git','github','gitlab','bitbucket','jira','agile','scrum',
  'rest','graphql','api','microservices','serverless',
  'machine learning','deep learning','ai','nlp','tensorflow','pytorch',
  'data analysis','data science','tableau','power bi','excel',
  'figma','sketch','photoshop','illustrator','ui/ux',
  'linux','unix','bash','powershell',
  'blockchain','solidity','web3',
  'testing','jest','mocha','cypress','selenium','unit testing',
  'devops','sre','monitoring','logging',
  'communication','leadership','teamwork','problem solving','project management',
];
const EDUCATION_KEYWORDS = [
  'bachelor','master','phd','doctorate','degree','diploma','certification',
  'university','college','institute','school',
  'computer science','engineering','information technology','mathematics',
  'mba','bsc','msc','b.tech','m.tech','b.e','m.e',
  'gpa','honors','cum laude','dean\'s list',
  'certified','aws certified','pmp','cpa','cfa',
];
const EXPERIENCE_KEYWORDS = [
  'years of experience','experience','worked','managed','developed','built',
  'led','designed','implemented','created','delivered','maintained',
  'senior','junior','mid-level','lead','principal','staff',
  'intern','internship','co-op','freelance','contractor',
  'full-time','part-time','remote',
  'startup','enterprise','fortune 500',
  'team','cross-functional','stakeholders','clients',
];

function tokenize(text) {
  return text.toLowerCase().replace(/[^\w\s/+#.-]/g, ' ').split(/\s+/).filter(w => w.length > 1);
}

function extractNgrams(text, maxN = 3) {
  const words = tokenize(text.toLowerCase());
  const ngrams = new Set(words);
  for (let n = 2; n <= maxN; n++) {
    for (let i = 0; i <= words.length - n; i++) {
      ngrams.add(words.slice(i, i + n).join(' '));
    }
  }
  return ngrams;
}

function extractKeywordsFromJD(jd) {
  const jdLower = jd.toLowerCase();
  const jdNgrams = extractNgrams(jd);
  const found = [];
  const allKw = [...SKILL_KEYWORDS, ...EDUCATION_KEYWORDS, ...EXPERIENCE_KEYWORDS];
  for (const kw of allKw) {
    if (jdLower.includes(kw) || jdNgrams.has(kw)) found.push(kw);
  }
  const wordFreq = {};
  const stopWords = new Set([
    'the','and','for','are','with','you','our','will','this','that','have','from',
    'not','but','they','has','been','more','can','its','was','were','also','who',
    'what','when','which','their','about','would','make','like','into','could',
    'than','other','how','your','all','each','she','her','him','his','should',
    'these','may','such','able','well','new','one','two','role','work','job',
    'must','including','strong','working','looking','join','team','position',
    'company','opportunity','responsibilities','requirements','qualifications',
    'preferred','required','plus','bonus','ideal',
  ]);
  for (const token of tokenize(jd)) {
    if (!stopWords.has(token) && token.length > 2) wordFreq[token] = (wordFreq[token] || 0) + 1;
  }
  const freq = Object.entries(wordFreq).filter(([, c]) => c >= 2).map(([w]) => w);
  return [...new Set([...found, ...freq])];
}

function categorizeKeyword(kw) {
  const k = kw.toLowerCase();
  if (EDUCATION_KEYWORDS.some(e => k.includes(e) || e.includes(k))) return 'education';
  if (EXPERIENCE_KEYWORDS.some(e => k.includes(e) || e.includes(k))) return 'experience';
  return 'skills';
}

function evaluateFormatting(text) {
  let score = 50;
  const headers = ['experience','education','skills','summary','objective','projects','certifications'];
  score += headers.filter(h => text.toLowerCase().includes(h)).length * 8;
  const wc = text.split(/\s+/).length;
  if (wc > 150 && wc < 1200) score += 10; else if (wc >= 1200) score += 5;
  const bullets = text.split('\n').filter(l => l.trim().match(/^[-*]|^\d+\./));
  if (bullets.length > 3) score += 10;
  return Math.min(100, score);
}

function generateSuggestions(missing, catScores, matched) {
  const s = [];
  if (missing.length > 5) s.push(`Add these high-priority keywords to your resume: ${missing.slice(0, 5).join(', ')}`);
  else if (missing.length > 0) s.push(`Consider including these keywords: ${missing.join(', ')}`);
  if (catScores.skills < 50) s.push('Your skills section needs strengthening. List relevant technical skills prominently near the top.');
  if (catScores.experience < 50) s.push('Use more action verbs from the job description in your experience section.');
  if (catScores.education < 50) s.push('Ensure your education and certifications align with requirements.');
  if (catScores.formatting < 60) s.push('Improve your resume structure with clear section headers and bullet points.');
  if (matched.length > 0 && matched.length < 10) s.push('Try to naturally incorporate more job-specific terminology throughout.');
  if (s.length === 0) s.push('Your resume is well-aligned with this job description. Consider tailoring your summary to match company culture.');
  return s;
}

function analyzeMatch(resumeText, jd) {
  const jdKeywords = extractKeywordsFromJD(jd);
  const rLower = resumeText.toLowerCase();
  const rNgrams = extractNgrams(resumeText);
  const matched = [], missing = [];
  for (const kw of jdKeywords) {
    (rLower.includes(kw) || rNgrams.has(kw) ? matched : missing).push(kw);
  }
  const total = jdKeywords.length || 1;
  const score = Math.round((matched.length / total) * 100);
  const cats = { skills: { m: 0, t: 0 }, experience: { m: 0, t: 0 }, education: { m: 0, t: 0 } };
  for (const kw of jdKeywords) {
    const c = categorizeKeyword(kw);
    cats[c].t++;
    if (matched.includes(kw)) cats[c].m++;
  }
  const categoryScores = {
    skills: cats.skills.t ? Math.round((cats.skills.m / cats.skills.t) * 100) : 70,
    experience: cats.experience.t ? Math.round((cats.experience.m / cats.experience.t) * 100) : 60,
    education: cats.education.t ? Math.round((cats.education.m / cats.education.t) * 100) : 65,
    formatting: evaluateFormatting(resumeText),
    relevance: score,
  };
  return {
    score,
    matchedKeywords: [...new Set(matched)],
    missingKeywords: [...new Set(missing)],
    suggestions: generateSuggestions(missing, categoryScores, matched),
    categoryScores,
  };
}

// ─── Multer ───────────────────────────────────────────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    cb(file.mimetype === 'application/pdf' ? null : new Error('Only PDF files are allowed'), file.mimetype === 'application/pdf');
  },
});

// ─── Express App ──────────────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Ensure DB connected on every request
app.use(async (_, __, next) => {
  await connectDB();
  next();
});

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authenticated' });
    const decoded = jwt.verify(header.split(' ')[1], JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch { res.status(401).json({ message: 'Invalid token' }); }
});

// --- Match Routes ---
app.post('/api/match/single', auth, upload.single('resume'), async (req, res) => {
  try {
    const { jobDescription, jobTitle } = req.body;
    if (!req.file || !jobDescription) return res.status(400).json({ message: 'Resume PDF and job description are required' });
    const resumeText = await extractTextFromPDF(req.file.buffer);
    if (!resumeText.trim()) return res.status(400).json({ message: 'Could not extract text from PDF.' });
    const result = analyzeMatch(resumeText, jobDescription);
    const analysis = await Analysis.create({
      user: req.userId, type: 'single', jobTitle: jobTitle || '', jobDescription,
      resumes: [{ fileName: req.file.originalname, text: resumeText.substring(0, 5000), ...result }],
    });
    res.json({ analysisId: analysis._id, fileName: req.file.originalname, ...result });
  } catch (e) { console.error(e); res.status(500).json({ message: e.message || 'Server error' }); }
});

app.post('/api/match/multi', auth, upload.array('resumes', 10), async (req, res) => {
  try {
    const { jobDescription, jobTitle } = req.body;
    if (!req.files || req.files.length < 2 || !jobDescription) return res.status(400).json({ message: 'At least 2 resumes and a job description are required' });
    const results = [];
    for (const file of req.files) {
      const text = await extractTextFromPDF(file.buffer);
      const r = analyzeMatch(text, jobDescription);
      results.push({ fileName: file.originalname, text: text.substring(0, 5000), ...r });
    }
    results.sort((a, b) => b.score - a.score);
    const analysis = await Analysis.create({ user: req.userId, type: 'multi', jobTitle: jobTitle || '', jobDescription, resumes: results });
    res.json({ analysisId: analysis._id, results: results.map(({ text, ...r }) => r) });
  } catch (e) { console.error(e); res.status(500).json({ message: e.message || 'Server error' }); }
});

app.post('/api/match/ats', auth, upload.single('resume'), async (req, res) => {
  try {
    const { jobDescription, jobTitle } = req.body;
    if (!req.file || !jobDescription) return res.status(400).json({ message: 'Resume PDF and job description are required' });
    const resumeText = await extractTextFromPDF(req.file.buffer);
    if (!resumeText.trim()) return res.status(400).json({ message: 'Could not extract text from PDF.' });
    const result = analyzeMatch(resumeText, jobDescription);
    const atsScore = Math.round(
      result.categoryScores.skills * 0.30 + result.categoryScores.experience * 0.25 +
      result.categoryScores.education * 0.15 + result.categoryScores.formatting * 0.15 +
      result.categoryScores.relevance * 0.15
    );
    const atsResult = {
      ...result, atsScore,
      breakdown: {
        skills: { score: result.categoryScores.skills, weight: 30, label: 'Technical Skills' },
        experience: { score: result.categoryScores.experience, weight: 25, label: 'Work Experience' },
        education: { score: result.categoryScores.education, weight: 15, label: 'Education & Certifications' },
        formatting: { score: result.categoryScores.formatting, weight: 15, label: 'Resume Formatting' },
        relevance: { score: result.categoryScores.relevance, weight: 15, label: 'Overall Relevance' },
      },
      passThreshold: 75,
    };
    await Analysis.create({
      user: req.userId, type: 'ats', jobTitle: jobTitle || '', jobDescription,
      resumes: [{ fileName: req.file.originalname, text: resumeText.substring(0, 5000), score: atsScore, ...result }],
    });
    res.json({ fileName: req.file.originalname, ...atsResult });
  } catch (e) { console.error(e); res.status(500).json({ message: e.message || 'Server error' }); }
});

app.get('/api/match/history', auth, async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.userId })
      .sort({ createdAt: -1 }).limit(20)
      .select('type jobTitle resumes.fileName resumes.score createdAt');
    res.json(analyses);
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, _req, res, _next) => {
  if (err.message === 'Only PDF files are allowed') return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
