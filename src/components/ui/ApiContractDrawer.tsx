import { useState } from 'react';
import { ChevronDown, ChevronUp, Code2, ShieldCheck } from 'lucide-react';
import type { EndpointContractSchema } from '../../types';
import { CodeBlock } from './CodeBlock';

interface ApiContractDrawerProps {
  contract: EndpointContractSchema;
  defaultOpen?: boolean;
}

export function ApiContractDrawer({ contract, defaultOpen = false }: ApiContractDrawerProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-lg border border-rule bg-paper-subtle/60">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-ink transition hover:bg-paper-subtle"
        aria-expanded={open}
      >
        <span className="inline-flex items-center gap-2">
          <Code2 className="h-3.5 w-3.5 text-accent" />
          <span>Inspect API Contract</span>
          <span className="hidden rounded bg-paper-elevated px-1.5 py-0.5 font-mono text-[11px] text-ink-muted sm:inline">
            {contract.method} {contract.endpointPath}
          </span>
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
          {open ? 'Hide Schema' : 'JSON Schema & cURL'}
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open && (
        <div className="border-t border-rule bg-paper-elevated p-4 text-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-rule bg-paper-subtle/70 px-3 py-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                <strong className="text-ink">Upstream Compute:</strong>{' '}
                <span className="text-ink-muted">{contract.upstreamService}</span>
              </span>
              <span>
                <strong className="text-ink">Health Probe:</strong>{' '}
                <code className="font-mono text-ink-muted">GET {contract.healthPath}</code>
              </span>
              <span>
                <strong className="text-ink">Snapshot Fallback:</strong>{' '}
                <code className="font-mono text-ink-muted">{contract.fallbackJsonPath}</code>
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Zod Runtime Verified
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Request Payload Example ({contract.method})
              </p>
              <CodeBlock
                compact
                language="json"
                title={`${contract.method} ${contract.endpointPath}`}
                code={JSON.stringify(contract.requestExample, null, 2)}
              />
            </div>

            <div>
              <p className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Validated Response Contract (Zod)
              </p>
              <CodeBlock
                compact
                language="json"
                title="200 OK — JSON Contract"
                code={JSON.stringify(contract.responseSchemaSummary, null, 2)}
              />
            </div>
          </div>

          <div className="mt-1">
            <p className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Reproducible Cloudflare Tunnel Request
            </p>
            <CodeBlock compact language="bash" title="cURL via Tunnel" code={contract.curlSnippet} />
          </div>
        </div>
      )}
    </div>
  );
}

