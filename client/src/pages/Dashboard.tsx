import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileSearch, BarChart3, Users, Shield, ArrowRight, Clock } from 'lucide-react';
import api from '@/lib/api';

interface HistoryItem {
  _id: string;
  type: string;
  jobTitle: string;
  resumes: { fileName: string; score: number }[];
  createdAt: string;
}

const tools = [
  {
    icon: FileSearch,
    title: 'Single Match',
    description: 'Match one resume against a job description',
    href: '/match',
    color: 'bg-accent',
  },
  {
    icon: Users,
    title: 'Multi Compare',
    description: 'Rank multiple resumes against one job',
    href: '/compare',
    color: 'bg-accent',
  },
  {
    icon: Shield,
    title: 'ATS Simulator',
    description: 'Simulate an ATS scan with detailed breakdown',
    href: '/ats',
    color: 'bg-accent',
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get('/match/history');
        setHistory(data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const typeLabels: Record<string, string> = {
    single: 'Match',
    multi: 'Compare',
    ats: 'ATS Scan',
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-muted-foreground mt-1">
            Choose a tool to analyze your resume or review past analyses.
          </p>
        </div>

        {/* Tool cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {tools.map((tool) => (
            <Link to={tool.href} key={tool.title}>
              <Card className="hover:shadow-elevated cursor-pointer group h-full">
                <CardContent className="p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent mb-4 group-hover:gradient-primary group-hover:text-primary-foreground transition-smooth">
                    <tool.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">{tool.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{tool.description}</p>
                  <div className="flex items-center gap-1 text-sm font-medium text-primary group-hover:text-navy-light transition-smooth">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* History */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Recent Analyses
            </CardTitle>
            <CardDescription>Your recent resume analysis history</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p className="font-medium">No analyses yet</p>
                <p className="text-sm mt-1">Start by matching a resume against a job description.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between rounded-lg border p-4 hover:bg-accent/30 transition-fast"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Badge variant={item.type === 'ats' ? 'default' : 'secondary'}>
                        {typeLabels[item.type] || item.type}
                      </Badge>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.jobTitle || item.resumes?.[0]?.fileName || 'Analysis'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(item.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {item.resumes?.map((r, i) => (
                        <Badge
                          key={i}
                          variant={r.score >= 75 ? 'success' : r.score >= 50 ? 'warning' : 'destructive'}
                        >
                          {r.score}%
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
