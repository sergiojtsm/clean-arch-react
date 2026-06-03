import { useAdrList } from '@ui/hooks/useAdrs';

interface AdrListProps {
  readonly selectedId: string | null;
  readonly onSelect: (id: string) => void;
}

/** Lists all decisions and lets the user pick one to view in detail. */
export function AdrList({ selectedId, onSelect }: AdrListProps) {
  const { data, isLoading, isError } = useAdrList();

  if (isLoading) return <p>Loading decisions…</p>;
  if (isError) return <p role="alert">Failed to load decisions.</p>;

  const adrs = data ?? [];
  if (adrs.length === 0) return <p>No decisions yet.</p>;

  return (
    <ul>
      {adrs.map((adr) => (
        <li key={adr.id}>
          <button
            type="button"
            aria-current={adr.id === selectedId}
            onClick={() => onSelect(adr.id)}
          >
            <strong>{adr.title}</strong> — {adr.status} <em>({adr.scope})</em>
          </button>
        </li>
      ))}
    </ul>
  );
}
