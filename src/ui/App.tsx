import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RepositoryProvider } from '@ui/composition/RepositoryContext';
import { buildRepository } from '@ui/composition/buildRepository';
import { useAdr } from '@ui/hooks/useAdrs';
import { AdrForm, type SupersedeTarget } from '@ui/components/AdrForm';
import { AdrList } from '@ui/components/AdrList';
import { AdrDetail } from '@ui/components/AdrDetail';

/** The ADR management screen (US1 + US2): create, list, view, and run lifecycle actions. */
function AdrManagementPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [superseding, setSuperseding] = useState<SupersedeTarget | null>(null);
  const { data: selected } = useAdr(selectedId);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-10">
        <p className="text-sm text-comment">~/adr-tracker</p>
        <h1 className="mt-1 flex items-baseline gap-2 text-2xl font-bold tracking-tight text-fg">
          <span className="text-green" aria-hidden="true">
            $
          </span>
          ADR Tracker
        </h1>
        <p className="mt-2 text-sm text-fg-dark">
          Architecture Decision Records — propose, record, and review decisions.
        </p>
      </header>

      <section className="mb-10 rounded-lg border border-border bg-bg-dark p-5 sm:p-6">
        <h2 className="mb-5 text-sm font-medium uppercase tracking-widest text-cyan">
          New decision
        </h2>
        <AdrForm supersedeTarget={superseding} onClearSupersede={() => setSuperseding(null)} />
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-widest text-cyan">Decisions</h2>
        <AdrList selectedId={selectedId} onSelect={setSelectedId} />
      </section>

      {selected != null && (
        <section>
          <AdrDetail
            adr={selected}
            onSupersede={setSuperseding}
            onDeleted={() => setSelectedId(null)}
          />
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
