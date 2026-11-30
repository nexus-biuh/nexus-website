import clsx from 'clsx';
import type { ConnectionState, ResearchTrack } from '../../types';

interface EndpointStatusBadgeProps {
  state: ConnectionState;
  latencyMs?: number | null;
}

export function EndpointStatusBadge({ state, latencyMs }: EndpointStatusBadgeProps) {
  if (state === 'checking') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-blue-700 dark:text-blue-300">
        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-blue-500" />
        PROBING TUNNEL
      </span>
    );
  }

  if (state === 'live') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        LIVE ENDPOINT
        {latencyMs != null && <span className="opacity-75">· {latencyMs}ms</span>}
      </span>
    );
  }

  if (state === 'error') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-red-700 dark:text-red-300">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        ENDPOINT ERROR
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-800 dark:text-amber-300">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      CACHED SNAPSHOT
      {state === 'cached-fallback' && <span className="opacity-75">· AUTO</span>}
    </span>
  );
}

export function TrackBadge({ track }: { track: ResearchTrack }) {
  const styles: Record<ResearchTrack, string> = {
    'Econometrics & Economics':
      'border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300',
    'Supply Chains & Comex':
      'border-teal-500/25 bg-teal-500/10 text-teal-700 dark:text-teal-300',
    'ML, Neural Nets & AI':
      'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300',
    'Data Science & Engineering':
      'border-slate-500/25 bg-slate-500/10 text-slate-700 dark:text-slate-300',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium tracking-tight',
        styles[track],
      )}
    >
      {track}
    </span>
  );
}

