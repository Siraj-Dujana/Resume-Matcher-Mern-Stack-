import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  FileSearch,
  BarChart3,
  Users,
  Shield,
  ArrowRight,
  CheckCircle,
  Zap,
  Target,
} from 'lucide-react';

const features = [
  {
    icon: FileSearch,
    title: 'Smart Resume Match',
    description:
      'Upload your resume and a job description to get an instant match score with detailed keyword analysis.',
  },
  {
    icon: BarChart3,
    title: 'ATS Simulator',
    description:
      'See exactly how ATS software would score your resume with category-by-category breakdown.',
  },
  {
    icon: Users,
    title: 'Multi-Resume Compare',
    description:
      'Upload multiple resumes and rank them against a single job description to find the best candidate.',
  },
  {
    icon: Shield,
    title: 'Actionable Insights',
    description:
      'Get specific improvement suggestions including missing keywords and formatting recommendations.',
  },
];

const stats = [
  { value: '95%', label: 'Keyword Accuracy' },
  { value: '500+', label: 'Skills Tracked' },
  { value: '5 sec', label: 'Analysis Time' },
  { value: '85%', label: 'Interview Rate Boost' },
];

const steps = [
  {
    number: '01',
    icon: Zap,
    title: 'Upload Your Resume',
    description: 'Upload your resume as a PDF. Our parser extracts all the key information.',
  },
  {
    number: '02',
    icon: Target,
    title: 'Paste Job Description',
    description: 'Copy and paste the target job description to analyze against.',
  },
  {
    number: '03',
    icon: CheckCircle,
    title: 'Get Your Score',
    description: 'Receive a detailed match score with keyword analysis and improvement tips.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-[0.97]" />
        <div
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'url(/images/hero-banner.png)', backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
        <div className="relative container mx-auto px-4 py-24 md:py-36">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-1.5 mb-8">
              <Zap className="h-3.5 w-3.5 text-primary-foreground" />
              <span className="text-xs font-medium text-primary-foreground/90">
                AI-powered resume analysis
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-primary-foreground leading-[1.1] mb-6">
              Land Your Dream Job with a{' '}
              <span className="text-gradient-accent">Perfect Resume</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/75 max-w-2xl mx-auto mb-10 leading-relaxed">
              Match your resume against any job description, simulate ATS scans,
              and get actionable suggestions to improve your chances of getting hired.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register">
                <Button size="xl" className="bg-success text-success-foreground hover:bg-success/90 shadow-success">
                  Start Matching Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="xl" variant="outline" className="border-primary-foreground/25 text-primary-foreground bg-primary-foreground/5 hover:bg-primary-foreground/15">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary-foreground">{stat.value}</div>
                <div className="text-sm text-primary-foreground/60 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
            Everything You Need to Stand Out
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our comprehensive suite of tools helps you optimize every aspect of your resume
            for modern hiring processes.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {features.map((feature) => (
            <Card key={feature.title} className="hover:shadow-elevated group">
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent mb-4 group-hover:gradient-primary group-hover:text-primary-foreground transition-smooth">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-accent/40 py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Three simple steps to a better resume.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="relative inline-flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary mb-6">
                  <step.icon className="h-7 w-7 text-primary-foreground" />
                  <span className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-success text-success-foreground text-xs font-bold">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-24">
        <div className="relative rounded-2xl gradient-hero overflow-hidden p-12 md:p-16 text-center">
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to Optimize Your Resume?
            </h2>
            <p className="text-primary-foreground/75 max-w-xl mx-auto mb-8">
              Join thousands of job seekers who have improved their interview rates with our AI-powered analysis.
            </p>
            <Link to="/register">
              <Button size="xl" className="bg-success text-success-foreground hover:bg-success/90">
                Get Started Now <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          ResumeAI &mdash; Smart Resume Matching & ATS Analysis
        </div>
      </footer>
    </div>
  );
}
