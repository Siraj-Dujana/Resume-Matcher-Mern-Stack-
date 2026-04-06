import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import FileUpload from '@/components/FileUpload';
import ScoreCircle from '@/components/ScoreCircle';
import { FileSearch, Loader2, CheckCircle, XCircle, Lightbulb, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';

interface MatchResult {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  categoryScores: {
    skills: number;
    experience: number;
    education: number;
    formatting: number;
    relevance: number;
  };
  fileName: string;
}

export default function SingleMatch() {
  const [files, setFiles] = useState<File[]>([]);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<MatchResult | null>(null);

  const handleAnalyze = async () => {
    if (!files.length || !jobDescription.trim()) {
      setError('Please upload a resume and enter a job description.');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('resume', files[0]);
      formData.append('jobDescription', jobDescription);
      formData.append('jobTitle', jobTitle);

      const { data } = await api.post('/match/single', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Analysis failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const getScoreVariant = (score: number) => {
    if (score >= 75) return 'success' as const;
    if (score >= 50) return 'warning' as const;
    return 'destructive' as const;
  };

  const categories = result
    ? [
        { label: 'Technical Skills', score: result.categoryScores.skills },
        { label: 'Work Experience', score: result.categoryScores.experience },
        { label: 'Education', score: result.categoryScores.education },
        { label: 'Formatting', score: result.categoryScores.formatting },
        { label: 'Relevance', score: result.categoryScores.relevance },
      ]
    : [];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-fast">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
            <FileSearch className="h-7 w-7" /> Resume Match
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload your resume and paste a job description to get a detailed match analysis.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Resume</CardTitle>
              <CardDescription>Upload your resume as a PDF file</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUpload files={files} onFilesChange={setFiles} />
            </CardContent>
          </Card>

          {/* Job Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Job Description</CardTitle>
              <CardDescription>Paste the target job posting</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title (optional)</Label>
                <Input
                  id="jobTitle"
                  placeholder="e.g. Senior React Developer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jd">Description</Label>
                <textarea
                  id="jd"
                  rows={8}
                  className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-fast resize-none"
                  placeholder="Paste the full job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 mb-6 text-sm text-destructive">
            <XCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <Button
          size="lg"
          onClick={handleAnalyze}
          disabled={loading || !files.length || !jobDescription.trim()}
          className="w-full md:w-auto mb-10"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing...
            </>
          ) : (
            'Analyze Match'
          )}
        </Button>

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-fade-in">
            <Card className="shadow-elevated">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <ScoreCircle score={result.score} size={160} label="Overall Match" />
                  <div className="flex-1 w-full space-y-4">
                    <h2 className="text-xl font-bold text-foreground">Score Breakdown</h2>
                    {categories.map((cat) => (
                      <div key={cat.label}>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-foreground">{cat.label}</span>
                          <span className="text-sm font-semibold text-foreground">{cat.score}%</span>
                        </div>
                        <Progress value={cat.score} variant={getScoreVariant(cat.score)} />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Matched */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-success" /> Matched Keywords
                    <Badge variant="success" className="ml-auto">{result.matchedKeywords.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {result.matchedKeywords.length > 0 ? (
                      result.matchedKeywords.map((kw) => (
                        <Badge key={kw} variant="match">{kw}</Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No matching keywords found.</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Missing */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-destructive" /> Missing Keywords
                    <Badge variant="destructive" className="ml-auto">{result.missingKeywords.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {result.missingKeywords.length > 0 ? (
                      result.missingKeywords.map((kw) => (
                        <Badge key={kw} variant="missing">{kw}</Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">All keywords matched!</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Suggestions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-warning" /> Improvement Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {result.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-foreground">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold">
                        {i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
