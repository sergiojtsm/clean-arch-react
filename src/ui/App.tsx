import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RepositoryProvider } from '@ui/composition/RepositoryContext';
import { buildRepository } from '@ui/composition/buildRepository';
import { useAdr } from '@ui/hooks/useAdrs';
import { AdrForm } from '@ui/components/AdrForm';
import { AdrList } from '@ui/components/AdrList';
import { AdrDetail } from '@ui/components/AdrDetail';

/** The ADR management screen (US1): create, list, and view decisions. */
function AdrManagementPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: selected } = useAdr(selectedId);

  return (
    <main>
      <h1>ADR Tracker</h1>

      <section>
        <h2>New decision</h2>
        <AdrForm />
      </section>

      <section>
        <h2>Decisions</h2>
        <AdrList selectedId={selectedId} onSelect={setSelectedId} />
      </section>

      {selected != null && (
        <section>
          <AdrDetail adr={selected} />
        </section>
      )}
    </main>
  );
}

/**
 * App shell / composition root. Wires React Query (server state) and the
 * injected AdrRepository around the screen.
 */
export function App() {
  const [queryClient] = useState(() => new QueryClient());
  const [repository] = useState(buildRepository);

  return (
    <QueryClientProvider client={queryClient}>
      <RepositoryProvider repository={repository}>
        <AdrManagementPage />
      </RepositoryProvider>
    </QueryClientProvider>
  );
}
