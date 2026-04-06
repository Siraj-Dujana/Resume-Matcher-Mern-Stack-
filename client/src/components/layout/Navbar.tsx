import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { FileSearch, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLanding = location.pathname === '/';

  return (
    <header className={`sticky top-0 z-50 border-b backdrop-blur-md ${isLanding ? 'bg-card/80' : 'bg-card/95'}`}>
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary">
            <FileSearch className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">
            Resume<span className="text-gradient-accent">AI</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {user ? (
            <>
              <Link to="/dashboard">
                <Button variant={location.pathname === '/dashboard' ? 'secondary' : 'ghost'} size="sm">
                  Dashboard
                </Button>
              </Link>
              <Link to="/match">
                <Button variant={location.pathname === '/match' ? 'secondary' : 'ghost'} size="sm">
                  Match
                </Button>
              </Link>
              <Link to="/compare">
                <Button variant={location.pathname === '/compare' ? 'secondary' : 'ghost'} size="sm">
                  Compare
                </Button>
              </Link>
              <Link to="/ats">
                <Button variant={location.pathname === '/ats' ? 'secondary' : 'ghost'} size="sm">
                  ATS Scan
                </Button>
              </Link>
              <div className="ml-3 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full gradient-primary text-primary-foreground text-sm font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <Button variant="ghost" size="icon" onClick={logout} title="Logout">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </nav>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-card px-4 py-4 animate-fade-in">
          <nav className="flex flex-col gap-2">
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">Dashboard</Button>
                </Link>
                <Link to="/match" onClick={() => setMobileOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">Match</Button>
                </Link>
                <Link to="/compare" onClick={() => setMobileOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">Compare</Button>
                </Link>
                <Link to="/ats" onClick={() => setMobileOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">ATS Scan</Button>
                </Link>
                <Button variant="outline" className="mt-2" onClick={() => { logout(); setMobileOpen(false); }}>
                  <LogOut className="h-4 w-4 mr-2" /> Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="ghost" className="w-full">Sign In</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Get Started</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
