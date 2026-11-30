import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowUpRight, FlaskConical, Users } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { ApiContractDrawer } from '../components/ui/ApiContractDrawer';
import { TrackBadge } from '../components/ui/StatusBadge';
import { LAB_APPS } from '../data/labApps';
import type { EndpointMode, LabAppRegistryItem } from '../types';
import { HsClassifierWorkspace } from './lab/HsClassifierWorkspace';
import { NetworkShockWorkspace } from './lab/NetworkShockWorkspace';
import { TradeExplorerWorkspace } from './lab/TradeExplorerWorkspace';

export function Laboratory() {
  const { appSlug } = useParams<{ appSlug?: string }>();
  const navigate = useNavigate();

  const validSlug: LabAppRegistryItem['slug'] =
    appSlug === 'network-shock' || appSlug === 'hs-classifier' || appSlug === 'trade-explorer'
      ? appSlug
      : 'trade-explorer';

  const [modesByApp, setModesByApp] = useState<Record<LabAppRegistryItem['slug'], EndpointMode>>({
    'trade-explorer': 'live',
    'network-shock': 'live',
    'hs-classifier': 'cached',
  });

  const handleSetAppMode = (slug: LabAppRegistryItem['slug'], nextMode: EndpointMode) => {
    setModesByApp((prev) => ({ ...prev, [slug]: nextMode }));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Explore, Test & Experiment"
        title="Nexus Interactive Laboratory"
        description="Explore our interactive apps to visualize data, test models, and experience Nexus Data Lab research right from your browser."
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6 lg:px-8">
        {/* Unified Endpoint App Registry */}
        <section aria-labelledby="endpoint-registry-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="endpoint-registry-heading"
                className="font-serif text-xl font-bold text-ink"
              >
                Registered Endpoint App Registry
              </h2>
              <p className="text-xs text-ink-muted">
                Toggle any module between Live API probing and Demo Snapshot mode, inspect its JSON
                contract, or jump straight into its interactive D3 workbench below.
              </p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {LAB_APPS.map((app) => {
              const isSelected = validSlug === app.slug;
              const currentMode = modesByApp[app.slug];

              return (
                <div
                  key={app.id}
                  className={clsx(
                    'flex flex-col justify-between rounded-xl border bg-paper-elevated p-5 transition',
                    isSelected
                      ? 'border-blue-600 ring-1 ring-blue-600/30 dark:border-blue-400'
                      : 'border-rule hover:border-rule-strong',
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <TrackBadge track={app.category} />
                      <span
                        className={clsx(
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold',
                          currentMode === 'live'
                            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300',
                        )}
                      >
                        <span
                          className={clsx(
                            'h-1.5 w-1.5 rounded-full',
                            currentMode === 'live' ? 'bg-emerald-500' : 'bg-amber-500',
                          )}
                        />
                        {currentMode === 'live' ? 'LIVE ENDPOINT' : 'CACHED SNAPSHOT'}
                      </span>
                    </div>

                    <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-ink">
                      <Link to={`/laboratory/${app.slug}`} className="hover:text-accent">
                        {app.title}
                      </Link>
                    </h3>

                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-faint">
                      <Users className="h-3.5 w-3.5" />
                      {app.authors.join(', ')}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rule bg-paper-subtle/70 px-2.5 py-2">
                      <code className="font-mono text-[11px] font-medium text-ink">
                        {app.contract.method} {app.contract.endpointPath}
                      </code>

                      <div
                        className="inline-flex rounded bg-paper-elevated p-0.5"
                        role="group"
                        aria-label={`Toggle mode for ${app.shortTitle}`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSetAppMode(app.slug, 'live')}
                          className={clsx(
                            'rounded px-2 py-0.5 font-mono text-[10px] font-medium transition',
                            currentMode === 'live'
                              ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-slate-950'
                              : 'text-ink-muted hover:text-ink',
                          )}
                        >
                          Live API
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetAppMode(app.slug, 'cached')}
                          className={clsx(
                            'rounded px-2 py-0.5 font-mono text-[10px] font-medium transition',
                            currentMode === 'cached'
                              ? 'bg-amber-500 text-slate-950'
                              : 'text-ink-muted hover:text-ink',
                          )}
                        >
                          Snapshot
                        </button>
                      </div>
                    </div>

                    <div className="mt-3">
                      <ApiContractDrawer contract={app.contract} />
                    </div>
                  </div>

                  <div className="mt-4 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigate(`/laboratory/${app.slug}`);
                        document
                          .getElementById('active-workbench-anchor')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={clsx(
                        'inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition',
                        isSelected
                          ? 'bg-blue-600 text-white shadow-2xs hover:bg-blue-700'
                          : 'border border-rule bg-paper-subtle text-ink hover:border-rule-strong',
                      )}
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      <span>
                        {isSelected ? 'Active Workbench Below' : 'Open Interactive Workbench'}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Active Interactive D3 Workbench Switcher & Canvas */}
        <section id="active-workbench-anchor" className="scroll-mt-20 pt-2">
          <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-rule pb-3">
            <span className="mr-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Active Workspace:
            </span>
            {LAB_APPS.map((item, idx) => {
              const active = item.slug === validSlug;
              return (
                <Link
                  key={item.slug}
                  to={`/laboratory/${item.slug}`}
                  className={clsx(
                    'inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition',
                    active
                      ? 'border-blue-600 bg-blue-600 text-white shadow-xs dark:border-blue-500 dark:bg-blue-500 dark:text-slate-950'
                      : 'border-rule bg-paper-elevated text-ink-muted hover:border-rule-strong hover:text-ink',
                  )}
                >
                  <span className="font-mono text-[11px] opacity-75">0{idx + 1}</span>
                  <span>{item.shortTitle}</span>
                </Link>
              );
            })}
          </div>

          {validSlug === 'trade-explorer' && (
            <TradeExplorerWorkspace
              externalMode={modesByApp['trade-explorer']}
              onExternalModeChange={(m) => handleSetAppMode('trade-explorer', m)}
            />
          )}

          {validSlug === 'network-shock' && (
            <NetworkShockWorkspace
              externalMode={modesByApp['network-shock']}
              onExternalModeChange={(m) => handleSetAppMode('network-shock', m)}
            />
          )}

          {validSlug === 'hs-classifier' && (
            <HsClassifierWorkspace
              externalMode={modesByApp['hs-classifier']}
              onExternalModeChange={(m) => handleSetAppMode('hs-classifier', m)}
            />
          )}
        </section>
      </div>
    </div>
  );
}

