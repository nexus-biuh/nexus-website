import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowLeft, ArrowUpRight, Database, HardDrive, Layers, Scale, Table2 } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { CodeBlock } from '../components/ui/CodeBlock';
import { TrackBadge } from '../components/ui/StatusBadge';
import { TagFilter } from '../components/ui/TagFilter';
import { DATASETS } from '../data/datasets';
import type { DatasetEntry, DatasetFormat } from '../types';

const FORMAT_OPTIONS: readonly ('All Formats' | DatasetFormat)[] = [
  'All Formats',
  'Parquet',
  'CSV',
];

export function Datasets() {
  const { datasetId } = useParams<{ datasetId?: string }>();
  const navigate = useNavigate();
  const [formatFilter, setFormatFilter] = useState<'All Formats' | DatasetFormat>('All Formats');

  const activeDataset: DatasetEntry | undefined = datasetId
    ? DATASETS.find((ds) => ds.id === datasetId)
    : undefined;

  const filteredDatasets = useMemo(() => {
    return DATASETS.filter((ds) => {
      if (formatFilter !== 'All Formats' && ds.format !== formatFilter) return false;
      return true;
    });
  }, [formatFilter]);

  if (!activeDataset) {
    return (
      <div>
        <PageHeader
          eyebrow="Curated Multi-Domain Data"
          title="Datasets Catalog"
          description="A growing catalog of standardized datasets for reproducible research at BiUH."
        />

        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-paper-elevated p-4 shadow-editorial">
            <TagFilter
              label="Storage Format"
              options={FORMAT_OPTIONS}
              selected={formatFilter}
              onChange={setFormatFilter}
            />
            <span className="font-mono text-xs text-ink-muted">
              Select a dataset to inspect its schema, metadata &amp; API queries
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4">
            {filteredDatasets.map((ds) => {
              const isCore = ds.stageBadge === 'Core Study Group Dataset';
              return (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => navigate(`/datasets/${ds.id}`)}
                  className="w-full rounded-xl border border-rule bg-paper-elevated p-5 text-left shadow-editorial transition hover:border-rule-strong"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={clsx(
                          'rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold',
                          isCore
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
                        )}
                      >
                        {ds.stageBadge}
                      </span>
                      <span className="font-mono text-[11px] text-accent">{ds.shortCode}</span>
                    </div>
                    <span className="rounded border border-rule bg-paper-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                      {ds.format}
                    </span>
                  </div>

                  <h2 className="mt-2 font-serif text-lg font-bold leading-snug text-ink">
                    {ds.title}
                  </h2>

                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{ds.summary}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3 font-mono text-[11px] text-ink-faint">
                    <div className="flex flex-wrap items-center gap-3">
                      <TrackBadge track={ds.track} />
                      <span>{ds.rowCount}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-blue-600 dark:text-blue-400">
                      Inspect Dataset
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
          <Link
            to="/datasets"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Datasets</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-rule bg-paper-elevated p-6 shadow-editorial">
          <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-blue-600/10 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700 dark:text-blue-300">
                  {activeDataset.shortCode}
                </span>
                <span className="rounded-full border border-rule bg-paper-subtle px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
                  {activeDataset.stageBadge}
                </span>
                <TrackBadge track={activeDataset.track} />
              </div>
              <h1 className="mt-2 font-serif text-2xl font-bold text-ink">
                {activeDataset.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{activeDataset.summary}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-rule bg-paper-subtle/60 p-3">
              <span className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
                <Database className="h-3 w-3 text-accent" />
                Source Organization
              </span>
              <p className="mt-1 text-xs font-medium text-ink">
                {activeDataset.sourceOrganization}
              </p>
            </div>

            <div className="rounded-lg border border-rule bg-paper-subtle/60 p-3">
              <span className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
                <Layers className="h-3 w-3 text-accent" />
                Temporal &amp; Product Granularity
              </span>
              <p className="mt-1 text-xs font-medium text-ink">
                {activeDataset.temporalCoverage}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-muted">{activeDataset.granularity}</p>
            </div>

            <div className="rounded-lg border border-rule bg-paper-subtle/60 p-3">
              <span className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
                <HardDrive className="h-3 w-3 text-accent" />
                Format, Size &amp; Cadence
              </span>
              <p className="mt-1 text-xs font-medium text-ink">
                {activeDataset.format} · {activeDataset.compressedSize}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Updated: {activeDataset.updateFrequency}
              </p>
            </div>

            <div className="rounded-lg border border-rule bg-paper-subtle/60 p-3">
              <span className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
                <Scale className="h-3 w-3 text-accent" />
                Licensing &amp; Group Contributors
              </span>
              <p className="mt-1 text-xs font-medium text-ink">{activeDataset.license}</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Researchers: {activeDataset.maintainers.join(', ')}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-rule bg-paper-subtle/40 p-3.5 text-xs leading-relaxed text-ink-muted">
            <strong className="text-ink">Harmonization Pipeline:</strong>{' '}
            {activeDataset.harmonizationNotes}
          </div>

          <div className="mt-6">
            <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
              <Table2 className="h-4 w-4 text-accent" />
              <span>Schema Preview ({activeDataset.schema.length} Core Fields)</span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-rule">
              <table className="min-w-full divide-y divide-rule text-left text-xs">
                <thead className="bg-paper-subtle font-mono text-[11px] uppercase text-ink-muted">
                  <tr>
                    <th className="px-3 py-2">Column</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Null</th>
                    <th className="px-3 py-2">Description</th>
                    <th className="px-3 py-2">Example</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule bg-paper-elevated">
                  {activeDataset.schema.map((col) => (
                    <tr key={col.name}>
                      <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-ink">
                        {col.name}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-blue-600 dark:text-blue-400">
                        {col.type}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-ink-faint">
                        {col.nullable ? 'YES' : 'NO'}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">{col.description}</td>
                      <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-ink">
                        {col.example}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <CodeBlock
              compact
              language="sql"
              title="Reproducible DuckDB Query Snippet"
              code={activeDataset.duckdbSnippet}
            />
            <CodeBlock
              compact
              language="bash"
              title="Nexus API Endpoint Snippet"
              code={activeDataset.apiCurlSnippet}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
