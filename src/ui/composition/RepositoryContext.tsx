import { createContext, useContext, type ReactNode } from 'react';
import type { AdrRepository } from '@application/ports/AdrRepository';

/**
 * React context carrying the injected AdrRepository. This is the seam where the
 * UI receives an adapter chosen by the composition root, so components/hooks
 * depend on the port, never on a concrete adapter.
 */
const RepositoryContext = createContext<AdrRepository | null>(null);

interface RepositoryProviderProps {
  readonly repository: AdrRepository;
  readonly children: ReactNode;
}

export function RepositoryProvider({ repository, children }: RepositoryProviderProps) {
  return <RepositoryContext.Provider value={repository}>{children}</RepositoryContext.Provider>;
}

export function useRepository(): AdrRepository {
  const repository = useContext(RepositoryContext);
  if (repository === null) {
    throw new Error('useRepository must be used within a RepositoryProvider.');
  }
  return repository;
}
