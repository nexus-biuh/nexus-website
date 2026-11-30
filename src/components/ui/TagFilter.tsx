import clsx from 'clsx';

interface TagFilterProps<T extends string> {
  label?: string;
  options: readonly T[];
  selected: T;
  onChange: (value: T) => void;
}

export function TagFilter<T extends string>({
  label,
  options,
  selected,
  onChange,
}: TagFilterProps<T>) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {label && (
        <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          {label}:
        </span>
      )}
      {options.map((option) => {
        const active = selected === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={clsx(
              'rounded-md border px-2.5 py-1 text-xs font-medium transition',
              active
                ? 'border-blue-600 bg-blue-600 text-white shadow-xs dark:border-blue-500 dark:bg-blue-500 dark:text-slate-950'
                : 'border-rule bg-paper-elevated text-ink-muted hover:border-rule-strong hover:text-ink',
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

