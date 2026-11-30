import clsx from 'clsx';
import { RefreshCw, Users } from 'lucide-react';
import type { ConnectionState, EndpointMode, LabAppRegistryItem } from '../../types';
import { ApiContractDrawer } from '../../components/ui/ApiContractDrawer';
import { EndpointStatusBadge, TrackBadge } from '../../components/ui/StatusBadge';

interface WorkbenchHeaderBarProps {
  app: LabAppRegistryItem;
  mode: EndpointMode;
  onModeChange: (next: EndpointMode) => void;
  connectionState: ConnectionState;
  latencyMs: number | null;
  statusNote: string;
  onRefresh: () => void;
}

export function WorkbenchHeaderBar({
  app,
  mode,
  onModeChange,
  connectionState,
  latencyMs,
  statusNote,
  onRefresh,
}: WorkbenchHeaderBarProps) {
  return (
    <div className="rounded-xl border border-rule bg-paper-elevated p-5 shadow-editorial">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <TrackBadge track={app.category} />
            <code className="rounded border border-rule bg-paper-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-ink">
              {app.contract.method} {app.contract.endpointPath}
            </code>
            <EndpointStatusBadge state={connectionState} latencyMs={latencyMs} />
          </div>

          <h2 className="font-serif text-2xl font-bold tracking-tight text-ink">{app.title}</h2>
          <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">{app.summary}</p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-ink-faint">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {app.authors.join(' · ')}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">{statusNote}</span>
          </div>
        </div>

        {/* Live API vs Demo Snapshot Toggle Switch + Re-ping */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 self-start rounded-lg border border-rule bg-paper-subtle p-1.5">
          <div
            className="inline-flex rounded-md bg-paper-elevated p-0.5 shadow-2xs"
            role="group"
            aria-label="Data source mode toggle"
          >
            <button
              type="button"
              onClick={() => onModeChange('live')}
              className={clsx(
                'rounded px-2.5 py-1 font-mono text-[11px] font-medium transition',
                mode === 'live'
                  ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-slate-950'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              Live API
            </button>
            <button
              type="button"
              onClick={() => onModeChange('cached')}
              className={clsx(
                'rounded px-2.5 py-1 font-mono text-[11px] font-medium transition',
                mode === 'cached'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              Demo Snapshot
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1 rounded-md border border-rule bg-paper-elevated px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-rule-strong hover:text-ink"
            title="Re-probe Cloudflare Tunnel health endpoint"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Ping</span>
          </button>
        </div>
      </div>

      <div className="mt-4">
        <ApiContractDrawer contract={app.contract} />
      </div>
    </div>
  );
}

