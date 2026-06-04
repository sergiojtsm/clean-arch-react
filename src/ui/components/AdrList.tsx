import { useAdrList } from '@ui/hooks/useAdrs';
import { statusBadgeClass } from '@ui/components/statusStyles';
import { useFiltersStore, toAdrFilter } from '@ui/state/filtersStore';
import { ADR_STATUSES } from '@domain/adr/AdrStatus';

interface AdrListProps {
  readonly selectedId: string | null;
  readonly onSelect: (id: string) => void;
}

/** Lists decisions (optionally filtered by status/scope) and lets the user pick one. */
export function AdrList({ selectedId, onSelect }: AdrListProps) {
  const status = useFiltersStore((s) => s.status);
  const scope = useFiltersStore((s) => s.scope);
  const setStatus = useFiltersStore((s) => s.setStatus);
  const setScope = useFiltersStore((s) => s.setScope);
  const clear = useFiltersStore((s) => s.clear);
  const hasFilters = status !== null || scope.trim() !== '';

  const { data, isLoading, isError } = useAdrList(toAdrFilter({ status, scope }));
  const adrs = data ?? [];

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="filter-status" className="mb-1.5 block text-xs text-fg-dark">
            Status
          </label>
          <select
            id="filter-status"
            value={status ?? ''}
            onChange={(e) => setStatus(e.target.value === '' ? null : (e.target.value as never))}
            className="rounded-md border border-border bg-bg px-3 py-1.5 text-sm text-fg focus:border-blue focus:outline-none"
          >
            <option value="">all</option>
            {ADR_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-scope" className="mb-1.5 block text-xs text-fg-dark">
            Scope
          </label>
          <input
            id="filter-scope"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            placeholder="filter by scope"
            className="rounded-md border border-border bg-bg px-3 py-1.5 text-sm text-fg placeholder:text-comment focus:border-blue focus:outline-none"
          />
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={clear}
            className="py-1.5 text-sm text-comment underline transition-colors hover:text-fg"
          >
            Clear
          </button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-comment">Loading decisions…</p>
      ) : isError ? (
        <p role="alert" className="text-sm text-red">
          Failed to load decisions.
        </p>
      ) : adrs.length === 0 ? (
        <p className="text-sm text-comment">
          {hasFilters ? 'No decisions match the filter.' : 'No decisions yet.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {adrs.map((adr) => (
            <li key={adr.id}>
              <button
                type="button"
                aria-current={adr.id === selectedId}
                onClick={() => onSelect(adr.id)}
                className="group flex w-full items-center justify-between gap-3 rounded-md border border-border bg-bg-dark px-4 py-3 text-left transition-colors hover:border-comment hover:bg-bg-highlight aria-[current=true]:border-blue aria-[current=true]:bg-bg-highlight"
              >
                <span className="min-w-0">
                  <strong className="block truncate font-medium text-fg">{adr.title}</strong>
                  <em className="text-xs not-italic text-comment">({adr.scope})</em>
                </span>
                <span className={statusBadgeClass(adr.status)}>{adr.status}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
