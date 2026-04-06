import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import FileUpload from '@/components/FileUpload';
import ScoreCircle from '@/components/ScoreCircle';
import { Users, Loader2, XCircle, Trophy, Medal, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';

interface ResumeResult {
  fileName: string;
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
}

export default function MultiCompare() {
  const [files, setFiles] = useState<File[]>([]);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<ResumeResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleAnalyze = async () => {
    if (files.length < 2 || !jobDescription.trim()) {
      setError('Upload at least 2 resumes and enter a job description.');
      return;
    }
    setError('');
    setLoading(true);
    setResults([]);

    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('resumes', f));
      formData.append('jobDescription', jobDescription);
      formData.append('jobTitle', jobTitle);

      const { data } = await api.post('/match/multi', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResults(data.results);
      setSelectedIndex(0);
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

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-5 w-5 text-warning" />;
    if (index === 1) return <Medal className="h-5 w-5 text-muted-foreground" />;
    return <span className="flex h-5 w-5 items-center justify-center text-xs font-bold text-muted-foreground">#{index + 1}</span>;
  };

  const selected = results[selectedIndex];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-fast">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
            <Users className="h-7 w-7" /> Multi-Resume Compare
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload multiple resumes to rank them against a single job description.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Resumes</CardTitle>
              <CardDescription>Upload 2 to 10 PDF resumes to compare</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUpload files={files} onFilesChange={setFiles} multiple maxFiles={10} />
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
                  placeholder="e.g. Frontend Engineer"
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
          disabled={loading || files.length < 2 || !jobDescription.trim()}
          className="w-full md:w-auto mb-10"
        >
          {loading ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Comparing...</>
          ) : (
            `Compare ${files.length} Resume${files.length !== 1 ? 's' : ''}`
          )}
        </Button>

        {/* Results */}
        {results.length > 0 && (
          <div className="space-y-6 animate-fade-in">
            {/* Rankings */}
            <Card className="shadow-elevated">
              <CardHeader>
                <CardTitle className="text-lg">Rankings</CardTitle>
                <CardDescription>Resumes ranked by match score (highest first)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.map((r, i) => (
                    <button
                      key={r.fileName}
                      onClick={() => setSelectedIndex(i)}
                      className={`w-full flex items-center gap-4 rounded-lg border p-4 text-left transition-smooth ${
                        selectedIndex === i
                          ? 'border-primary bg-accent/50 shadow-elegant'
                          : 'hover:bg-accent/30'
                      }`}
                    >
                      {getRankIcon(i)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{r.fileName}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.matchedKeywords.length} keywords matched
                        </p>
                      </div>
                      <Badge variant={getScoreVariant(r.score)} className="text-sm px-3">
                        {r.score}%
                      </Badge>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Selected detail */}
            {selected && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{selected.fileName}</CardTitle>
                  <CardDescription>Detailed analysis for the selected resume</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row items-center gap-8 mb-6">
                    <ScoreCircle score={selected.score} size={120} />
                    <div className="flex-1 w-full space-y-3">
                      {[
                        { label: 'Skills', score: selected.categoryScores.skills },
                        { label: 'Experience', score: selected.categoryScores.experience },
                        { label: 'Education', score: selected.categoryScores.education },
                        { label: 'Formatting', score: selected.categoryScores.formatting },
                        { label: 'Relevance', score: selected.categoryScores.relevance },
                      ].map((cat) => (
                        <div key={cat.label}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm text-foreground">{cat.label}</span>
                            <span className="text-sm font-semibold text-foreground">{cat.score}%</span>
                          </div>
                          <Progress value={cat.score} variant={getScoreVariant(cat.score)} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">Matched Keywords</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selected.matchedKeywords.map((kw) => (
                          <Badge key={kw} variant="match" className="text-xs">{kw}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">Missing Keywords</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selected.missingKeywords.map((kw) => (
                          <Badge key={kw} variant="missing" className="text-xs">{kw}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
