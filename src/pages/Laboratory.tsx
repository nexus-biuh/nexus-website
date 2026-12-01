import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowLeft, ArrowUpRight, FlaskConical, Users } from 'lucide-react';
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

  const validSlug: LabAppRegistryItem['slug'] | null =
    appSlug === 'network-shock' || appSlug === 'hs-classifier' || appSlug === 'trade-explorer'
      ? appSlug
      : null;

  const activeApp = validSlug ? LAB_APPS.find((a) => a.slug === validSlug) : null;

  const [modesByApp, setModesByApp] = useState<Record<LabAppRegistryItem['slug'], EndpointMode>>({
    'trade-explorer': 'live',
    'network-shock': 'live',
    'hs-classifier': 'cached',
  });

  const handleSetAppMode = (slug: LabAppRegistryItem['slug'], nextMode: EndpointMode) => {
    setModesByApp((prev) => ({ ...prev, [slug]: nextMode }));
  };

  if (!validSlug || !activeApp) {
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
                  Interactive Lab Applications
                </h2>
                <p className="text-xs text-ink-muted">
                  Choose an interactive application below to open its workbench, or toggle between
                  Live API probing and Demo Snapshot mode.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {LAB_APPS.map((app) => {
                const currentMode = modesByApp[app.slug];

                return (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-5 transition hover:border-rule-strong"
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

                    <div className="mt-5 pt-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/laboratory/${app.slug}`)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                      >
                        <FlaskConical className="h-4 w-4" />
                        <span>Open Interactive Workbench</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
          <Link
            to="/laboratory"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Laboratory Apps</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {LAB_APPS.map((item, idx) => {
              const active = item.slug === validSlug;
              return (
                <Link
                  key={item.slug}
                  to={`/laboratory/${item.slug}`}
                  className={clsx(
                    'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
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
        </div>

        {/* Active Interactive D3 Workbench */}
        <section id="active-workbench-anchor" className="scroll-mt-20">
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

