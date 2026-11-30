import { Link } from 'react-router-dom';
import { ExternalLink, GitBranch, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-rule bg-paper-subtle/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="font-serif text-lg font-bold text-ink">Nexus Data Lab</span>
              <span className="rounded border border-rule bg-paper-elevated px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                BiUH Study Group
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
              Undergraduate research study group at{' '}
              <a
                href="https://www.hainan-biuh.edu.cn/en/homepage/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-ink underline decoration-rule-strong underline-offset-4 hover:text-accent"
              >
                Hainan Bielefeld University of Applied Sciences (BiUH)
              </a>{' '}
              in Hainan, China—led by Guilherme Viegas and focused on UN Comtrade (Comex),
              Econometrics, Data Science, Machine Learning, Neural Networks, AI, and Supply Chains.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-faint">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                Yangpu, Danzhou · Hainan Free Trade Port
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5 text-emerald-500" />
                Git-Backed Portal
              </span>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
              Research &amp; Workbench
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link to="/laboratory" className="hover:text-ink">
                  Interactive Laboratory
                </Link>
              </li>
              <li>
                <Link to="/publications" className="hover:text-ink">
                  Ongoing Research (WIP)
                </Link>
              </li>
              <li>
                <Link to="/methods" className="hover:text-ink">
                  Reproducible Methods
                </Link>
              </li>
              <li>
                <Link to="/datasets" className="hover:text-ink">
                  UN Comex &amp; Datasets
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
              Study Group &amp; BiUH
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link to="/members" className="hover:text-ink">
                  Lab Lead &amp; BiUH Students
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-ink">
                  Study Group Blog
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-ink">
                  About Nexus &amp; BiUH
                </Link>
              </li>
              <li>
                <a
                  href="https://www.hainan-biuh.edu.cn/en/homepage/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink"
                >
                  BiUH Official Website
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-rule pt-6 text-xs text-ink-faint sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Nexus Data Lab Study Group · Hainan Bielefeld University of
            Applied Sciences (BiUH), Hainan, China.
          </p>
          <p className="font-mono">
          </p>
        </div>
      </div>
    </footer>
  );
}
