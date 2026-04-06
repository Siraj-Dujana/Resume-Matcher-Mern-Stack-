import express from 'express';
import multer from 'multer';
import auth from '../middleware/auth.js';
import { extractTextFromPDF } from '../utils/pdfParser.js';
import { analyzeMatch } from '../utils/matcher.js';
import Analysis from '../models/Analysis.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

// POST /api/match/single - Single resume match
router.post('/single', auth, upload.single('resume'), async (req, res) => {
  try {
    const { jobDescription, jobTitle } = req.body;

    if (!req.file || !jobDescription) {
      return res.status(400).json({ message: 'Resume PDF and job description are required' });
    }

    const resumeText = await extractTextFromPDF(req.file.buffer);

    if (!resumeText.trim()) {
      return res.status(400).json({ message: 'Could not extract text from PDF. Ensure it is not scanned/image-based.' });
    }

    const result = analyzeMatch(resumeText, jobDescription);

    const analysis = await Analysis.create({
      user: req.userId,
      type: 'single',
      jobTitle: jobTitle || '',
      jobDescription,
      resumes: [{
        fileName: req.file.originalname,
        text: resumeText.substring(0, 5000),
        score: result.score,
        matchedKeywords: result.matchedKeywords,
        missingKeywords: result.missingKeywords,
        suggestions: result.suggestions,
        categoryScores: result.categoryScores,
      }],
    });

    res.json({
      analysisId: analysis._id,
      fileName: req.file.originalname,
      ...result,
    });
  } catch (error) {
    console.error('Single match error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// POST /api/match/multi - Multi resume comparison
router.post('/multi', auth, upload.array('resumes', 10), async (req, res) => {
  try {
    const { jobDescription, jobTitle } = req.body;

    if (!req.files || req.files.length < 2 || !jobDescription) {
      return res.status(400).json({ message: 'At least 2 resume PDFs and a job description are required' });
    }

    const results = [];

    for (const file of req.files) {
      const resumeText = await extractTextFromPDF(file.buffer);
      const result = analyzeMatch(resumeText, jobDescription);

      results.push({
        fileName: file.originalname,
        text: resumeText.substring(0, 5000),
        score: result.score,
        matchedKeywords: result.matchedKeywords,
        missingKeywords: result.missingKeywords,
        suggestions: result.suggestions,
        categoryScores: result.categoryScores,
      });
    }

    results.sort((a, b) => b.score - a.score);

    const analysis = await Analysis.create({
      user: req.userId,
      type: 'multi',
      jobTitle: jobTitle || '',
      jobDescription,
      resumes: results,
    });

    res.json({
      analysisId: analysis._id,
      results: results.map(r => ({
        fileName: r.fileName,
        score: r.score,
        matchedKeywords: r.matchedKeywords,
        missingKeywords: r.missingKeywords,
        suggestions: r.suggestions,
        categoryScores: r.categoryScores,
      })),
    });
  } catch (error) {
    console.error('Multi match error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// POST /api/match/ats - ATS simulation
router.post('/ats', auth, upload.single('resume'), async (req, res) => {
  try {
    const { jobDescription, jobTitle } = req.body;

    if (!req.file || !jobDescription) {
      return res.status(400).json({ message: 'Resume PDF and job description are required' });
    }

    const resumeText = await extractTextFromPDF(req.file.buffer);

    if (!resumeText.trim()) {
      return res.status(400).json({ message: 'Could not extract text from PDF.' });
    }

    const result = analyzeMatch(resumeText, jobDescription);

    // Enhance for ATS-specific analysis
    const atsResult = {
      ...result,
      atsScore: Math.round(
        result.categoryScores.skills * 0.30 +
        result.categoryScores.experience * 0.25 +
        result.categoryScores.education * 0.15 +
        result.categoryScores.formatting * 0.15 +
        result.categoryScores.relevance * 0.15
      ),
      breakdown: {
        skills: { score: result.categoryScores.skills, weight: 30, label: 'Technical Skills' },
        experience: { score: result.categoryScores.experience, weight: 25, label: 'Work Experience' },
        education: { score: result.categoryScores.education, weight: 15, label: 'Education & Certifications' },
        formatting: { score: result.categoryScores.formatting, weight: 15, label: 'Resume Formatting' },
        relevance: { score: result.categoryScores.relevance, weight: 15, label: 'Overall Relevance' },
      },
      passThreshold: 75,
    };

    const analysis = await Analysis.create({
      user: req.userId,
      type: 'ats',
      jobTitle: jobTitle || '',
      jobDescription,
      resumes: [{
        fileName: req.file.originalname,
        text: resumeText.substring(0, 5000),
        score: atsResult.atsScore,
        matchedKeywords: result.matchedKeywords,
        missingKeywords: result.missingKeywords,
        suggestions: result.suggestions,
        categoryScores: result.categoryScores,
      }],
    });

    res.json({ analysisId: analysis._id, fileName: req.file.originalname, ...atsResult });
  } catch (error) {
    console.error('ATS error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// GET /api/match/history
router.get('/history', auth, async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('type jobTitle resumes.fileName resumes.score createdAt');

    res.json(analyses);
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
