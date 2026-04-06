import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import FileUpload from '@/components/FileUpload';
import ScoreCircle from '@/components/ScoreCircle';
import {
  Shield,
  Loader2,
  XCircle,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  ArrowLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';

interface BreakdownItem {
  score: number;
  weight: number;
  label: string;
}

interface ATSResult {
  atsScore: number;
  score: number;
  passThreshold: number;
  breakdown: Record<string, BreakdownItem>;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  fileName: string;
}

export default function ATSSimulator() {
  const [files, setFiles] = useState<File[]>([]);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ATSResult | null>(null);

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

      const { data } = await api.post('/match/ats', formData, {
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

  const passed = result ? result.atsScore >= result.passThreshold : false;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-fast">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
            <Shield className="h-7 w-7" /> ATS Simulator
          </h1>
          <p className="text-muted-foreground mt-1">
            Simulate how an Applicant Tracking System would score your resume with detailed category breakdown.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Resume</CardTitle>
              <CardDescription>Upload your resume as a PDF file</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUpload files={files} onFilesChange={setFiles} />
            </CardContent>
          </Card>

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
                  placeholder="e.g. Data Scientist"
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
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Scanning...</>
          ) : (
            'Run ATS Scan'
          )}
        </Button>

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-fade-in">
            {/* ATS Score Card */}
            <Card className={`shadow-elevated border-2 ${passed ? 'border-success/30' : 'border-destructive/30'}`}>
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <div className="text-center">
                    <ScoreCircle score={result.atsScore} size={180} />
                    <div className="mt-4">
                      {passed ? (
                        <Badge variant="success" className="text-sm px-4 py-1">
                          <CheckCircle className="h-3.5 w-3.5 mr-1" /> Likely to Pass ATS
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="text-sm px-4 py-1">
                          <AlertTriangle className="h-3.5 w-3.5 mr-1" /> May Not Pass ATS
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Pass threshold: {result.passThreshold}%
                    </p>
                  </div>

                  <div className="flex-1 w-full">
                    <h2 className="text-xl font-bold text-foreground mb-4">Category Breakdown</h2>
                    <div className="space-y-4">
                      {Object.entries(result.breakdown).map(([key, item]) => (
                        <div key={key}>
                          <div className="flex justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-foreground">{item.label}</span>
                              <span className="text-xs text-muted-foreground">({item.weight}% weight)</span>
                            </div>
                            <span className="text-sm font-bold text-foreground">{item.score}%</span>
                          </div>
                          <Progress value={item.score} variant={getScoreVariant(item.score)} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Keywords */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-success" /> Detected Keywords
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
                      <p className="text-sm text-muted-foreground">No keywords detected.</p>
                    )}
                  </div>
                </CardContent>
              </Card>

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
                      <p className="text-sm text-muted-foreground">All keywords present!</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Suggestions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-warning" /> Recommendations to Improve ATS Score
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
