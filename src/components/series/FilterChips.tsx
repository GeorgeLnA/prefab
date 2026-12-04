import { cn } from '../../lib/utils';

interface FilterChipsProps<T extends string> {
  /** Accessible name for the group, e.g. "Фільтр за серією". */
  label: string;
  /** Optional visible label in front of the chips. */
  prefix?: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

// A single-choice row of filter buttons. The active one is filled charcoal.
function FilterChips<T extends string>({ label, prefix, options, value, onChange, className }: FilterChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap items-center gap-2', className)}>
      {prefix && <span className="mr-1 text-sm font-medium text-gray-600">{prefix}</span>}
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex min-h-[2.75rem] items-center justify-center rounded border px-4 text-sm font-medium transition-colors duration-200',
              active
                ? 'border-gray-900 bg-gray-900 text-white'
                : 'border-gray-300 bg-white text-gray-800 md:hover:border-gray-900 md:hover:text-gray-900',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default FilterChips;
