import { useMemo } from 'react';
import { useRepository } from './RepositoryContext';
import { buildUseCases, type UseCases } from './buildUseCases';

/**
 * Builds the use cases from the injected repository. This is the seam through
 * which hooks reach the application layer — components never touch the
 * repository or adapters directly.
 */
export function useUseCases(): UseCases {
  const repository = useRepository();
  return useMemo(() => buildUseCases(repository), [repository]);
}
