import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { Menu, Search, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface NavRouteItem {
  label: string;
  to: string;
  exact?: boolean;
}

const NAV_ITEMS: NavRouteItem[] = [
  { label: 'Home', to: '/', exact: true },
  { label: 'Laboratory', to: '/laboratory' },
  { label: 'Publications', to: '/publications' },
  { label: 'Methods', to: '/methods' },
  { label: 'Datasets', to: '/datasets' },
  { label: 'Blog', to: '/blog' },
  { label: 'Members', to: '/members' },
  { label: 'About', to: '/about' },
];

export function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isRouteActive = (item: NavRouteItem) => {
    if (item.exact) {
      return location.pathname === '/';
    }
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur-md">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Primary Navigation"
      >
        {/* 1. Home / Geometric Node-Network Logo + Wordmark */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Nexus Data Lab — Return to Home"
        >
          <svg
            className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-105"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
          >
            <rect
              width="36"
              height="36"
              rx="8"
              className="fill-slate-900 dark:fill-slate-800"
            />
            <path
              d="M9.5 24.5L14.8 11.5L22.2 23.5L26.5 11"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9.5 24.5L22.2 23.5M14.8 11.5L26.5 11"
              stroke="#818CF8"
              strokeWidth="1.4"
              strokeOpacity="0.8"
              strokeLinecap="round"
            />
            <circle cx="9.5" cy="24.5" r="2.8" fill="#38BDF8" />
            <circle cx="14.8" cy="11.5" r="2.8" fill="#818CF8" />
            <circle cx="22.2" cy="23.5" r="2.8" fill="#34D399" />
            <circle cx="26.5" cy="11" r="2.8" fill="#F8FAFC" />
          </svg>
          <span className="font-serif text-[18px] font-bold leading-none tracking-tight text-ink">
            Nexus Data Lab
          </span>
        </Link>

        {/* Desktop 8-Item Navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={clsx(
                  'relative rounded-md px-3 py-1.5 text-[13.5px] font-medium transition-colors',
                  active
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-muted hover:bg-paper-subtle hover:text-ink',
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-2.5 -bottom-[13px] h-[2px] rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Controls: Search item right beside (left side of) ThemeToggle */}
        <div className="flex items-center gap-2">
          <Link
            to="/search"
            className={clsx(
              'inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium transition',
              location.pathname.startsWith('/search')
                ? 'border-accent/40 bg-accent-soft text-accent'
                : 'border-rule bg-paper-elevated text-ink-muted hover:border-rule-strong hover:text-ink',
            )}
            aria-label="Search Nexus Data Lab"
            title="Search publications, methods, datasets & terms"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-paper-elevated text-ink-muted transition hover:text-ink lg:hidden"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation drawer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-rule bg-paper-elevated px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <div className="grid gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={clsx(
                    'flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    active
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink-muted hover:bg-paper-subtle hover:text-ink',
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="font-mono text-[10px] uppercase tracking-wider">Active</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

