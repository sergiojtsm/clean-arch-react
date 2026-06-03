import { useAdrList } from '@ui/hooks/useAdrs';
import { statusBadgeClass } from '@ui/components/statusStyles';

interface AdrListProps {
  readonly selectedId: string | null;
  readonly onSelect: (id: string) => void;
}

/** Lists all decisions and lets the user pick one to view in detail. */
export function AdrList({ selectedId, onSelect }: AdrListProps) {
  const { data, isLoading, isError } = useAdrList();

  if (isLoading) return <p className="text-sm text-comment">Loading decisions…</p>;
  if (isError)
    return (
      <p role="alert" className="text-sm text-red">
        Failed to load decisions.
      </p>
    );

  const adrs = data ?? [];
  if (adrs.length === 0) return <p className="text-sm text-comment">No decisions yet.</p>;

  return (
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
  );
}
