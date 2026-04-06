// ---- Keyword & Category Definitions ----

const SKILL_KEYWORDS = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'swift',
  'react', 'angular', 'vue', 'next.js', 'node.js', 'express', 'django', 'flask', 'spring',
  'html', 'css', 'sass', 'tailwind', 'bootstrap', 'jquery',
  'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'firebase',
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'ci/cd',
  'git', 'github', 'gitlab', 'bitbucket', 'jira', 'agile', 'scrum',
  'rest', 'graphql', 'api', 'microservices', 'serverless',
  'machine learning', 'deep learning', 'ai', 'nlp', 'tensorflow', 'pytorch',
  'data analysis', 'data science', 'tableau', 'power bi', 'excel',
  'figma', 'sketch', 'photoshop', 'illustrator', 'ui/ux',
  'linux', 'unix', 'bash', 'powershell',
  'blockchain', 'solidity', 'web3',
  'testing', 'jest', 'mocha', 'cypress', 'selenium', 'unit testing',
  'devops', 'sre', 'monitoring', 'logging',
  'communication', 'leadership', 'teamwork', 'problem solving', 'project management',
];

const EDUCATION_KEYWORDS = [
  'bachelor', 'master', 'phd', 'doctorate', 'degree', 'diploma', 'certification',
  'university', 'college', 'institute', 'school',
  'computer science', 'engineering', 'information technology', 'mathematics',
  'mba', 'bsc', 'msc', 'b.tech', 'm.tech', 'b.e', 'm.e',
  'gpa', 'honors', 'cum laude', 'dean\'s list',
  'certified', 'aws certified', 'pmp', 'cpa', 'cfa',
];

const EXPERIENCE_KEYWORDS = [
  'years of experience', 'experience', 'worked', 'managed', 'developed', 'built',
  'led', 'designed', 'implemented', 'created', 'delivered', 'maintained',
  'senior', 'junior', 'mid-level', 'lead', 'principal', 'staff',
  'intern', 'internship', 'co-op', 'freelance', 'contractor',
  'full-time', 'part-time', 'remote',
  'startup', 'enterprise', 'fortune 500',
  'team', 'cross-functional', 'stakeholders', 'clients',
];

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s/+#.-]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1);
}

function extractNgrams(text, maxN = 3) {
  const lower = text.toLowerCase();
  const words = tokenize(lower);
  const ngrams = new Set(words);

  for (let n = 2; n <= maxN; n++) {
    for (let i = 0; i <= words.length - n; i++) {
      ngrams.add(words.slice(i, i + n).join(' '));
    }
  }
  return ngrams;
}

function extractKeywordsFromJD(jobDescription) {
  const jdLower = jobDescription.toLowerCase();
  const jdNgrams = extractNgrams(jobDescription);
  const found = [];

  const allKeywords = [...SKILL_KEYWORDS, ...EDUCATION_KEYWORDS, ...EXPERIENCE_KEYWORDS];

  for (const kw of allKeywords) {
    if (jdLower.includes(kw) || jdNgrams.has(kw)) {
      found.push(kw);
    }
  }

  // Also extract custom words that appear frequently
  const wordFreq = {};
  const tokens = tokenize(jobDescription);
  const stopWords = new Set([
    'the', 'and', 'for', 'are', 'with', 'you', 'our', 'will', 'this', 'that',
    'have', 'from', 'not', 'but', 'they', 'has', 'been', 'more', 'can', 'its',
    'was', 'were', 'also', 'who', 'what', 'when', 'which', 'their', 'about',
    'would', 'make', 'like', 'into', 'could', 'than', 'other', 'how', 'your',
    'all', 'each', 'she', 'her', 'him', 'his', 'should', 'these', 'may',
    'such', 'able', 'well', 'new', 'one', 'two', 'role', 'work', 'job',
    'must', 'including', 'strong', 'working', 'looking', 'join', 'team',
    'position', 'company', 'opportunity', 'responsibilities', 'requirements',
    'qualifications', 'preferred', 'required', 'plus', 'bonus', 'ideal',
  ]);

  for (const token of tokens) {
    if (!stopWords.has(token) && token.length > 2) {
      wordFreq[token] = (wordFreq[token] || 0) + 1;
    }
  }

  const frequentWords = Object.entries(wordFreq)
    .filter(([, count]) => count >= 2)
    .map(([word]) => word);

  const combined = [...new Set([...found, ...frequentWords])];
  return combined;
}

function categorizeKeyword(keyword) {
  const kw = keyword.toLowerCase();
  if (EDUCATION_KEYWORDS.some(ek => kw.includes(ek) || ek.includes(kw))) return 'education';
  if (EXPERIENCE_KEYWORDS.some(ek => kw.includes(ek) || ek.includes(kw))) return 'experience';
  return 'skills';
}

export function analyzeMatch(resumeText, jobDescription) {
  const jdKeywords = extractKeywordsFromJD(jobDescription);
  const resumeLower = resumeText.toLowerCase();
  const resumeNgrams = extractNgrams(resumeText);

  const matched = [];
  const missing = [];

  for (const kw of jdKeywords) {
    if (resumeLower.includes(kw) || resumeNgrams.has(kw)) {
      matched.push(kw);
    } else {
      missing.push(kw);
    }
  }

  const totalKeywords = jdKeywords.length || 1;
  const overallScore = Math.round((matched.length / totalKeywords) * 100);

  // Category scores
  const categories = { skills: { matched: 0, total: 0 }, experience: { matched: 0, total: 0 }, education: { matched: 0, total: 0 } };

  for (const kw of jdKeywords) {
    const cat = categorizeKeyword(kw);
    categories[cat].total++;
    if (matched.includes(kw)) {
      categories[cat].matched++;
    }
  }

  const categoryScores = {
    skills: categories.skills.total ? Math.round((categories.skills.matched / categories.skills.total) * 100) : 70,
    experience: categories.experience.total ? Math.round((categories.experience.matched / categories.experience.total) * 100) : 60,
    education: categories.education.total ? Math.round((categories.education.matched / categories.education.total) * 100) : 65,
    formatting: evaluateFormatting(resumeText),
    relevance: overallScore,
  };

  const suggestions = generateSuggestions(missing, categoryScores, matched);

  return {
    score: overallScore,
    matchedKeywords: [...new Set(matched)],
    missingKeywords: [...new Set(missing)],
    suggestions,
    categoryScores,
  };
}

function evaluateFormatting(resumeText) {
  let score = 50;
  const lines = resumeText.split('\n');

  // Check for sections
  const sectionHeaders = ['experience', 'education', 'skills', 'summary', 'objective', 'projects', 'certifications'];
  const foundSections = sectionHeaders.filter(h => resumeText.toLowerCase().includes(h));
  score += foundSections.length * 8;

  // Check for reasonable length
  const wordCount = resumeText.split(/\s+/).length;
  if (wordCount > 150 && wordCount < 1200) score += 10;
  else if (wordCount >= 1200) score += 5;

  // Check for bullet points or structured content
  const bulletLines = lines.filter(l => l.trim().startsWith('-') || l.trim().startsWith('*') || l.trim().match(/^\d+\./));
  if (bulletLines.length > 3) score += 10;

  return Math.min(100, score);
}

function generateSuggestions(missingKeywords, categoryScores, matchedKeywords) {
  const suggestions = [];

  if (missingKeywords.length > 5) {
    const topMissing = missingKeywords.slice(0, 5).join(', ');
    suggestions.push(`Add these high-priority keywords to your resume: ${topMissing}`);
  } else if (missingKeywords.length > 0) {
    suggestions.push(`Consider including these keywords: ${missingKeywords.join(', ')}`);
  }

  if (categoryScores.skills < 50) {
    suggestions.push('Your skills section needs strengthening. List relevant technical skills prominently near the top of your resume.');
  }

  if (categoryScores.experience < 50) {
    suggestions.push('Use more action verbs from the job description in your experience section (e.g., "led", "developed", "managed").');
  }

  if (categoryScores.education < 50) {
    suggestions.push('Ensure your education and certifications align with the requirements. Include relevant coursework if applicable.');
  }

  if (categoryScores.formatting < 60) {
    suggestions.push('Improve your resume structure with clear section headers (Experience, Education, Skills) and bullet points.');
  }

  if (matchedKeywords.length > 0 && matchedKeywords.length < 10) {
    suggestions.push('Try to naturally incorporate more job-specific terminology throughout your experience descriptions.');
  }

  if (suggestions.length === 0) {
    suggestions.push('Your resume is well-aligned with this job description. Consider tailoring your summary/objective to match the company culture.');
  }

  return suggestions;
}
