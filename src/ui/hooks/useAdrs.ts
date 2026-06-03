import { useQuery } from '@tanstack/react-query';
import type { Adr } from '@domain/adr/Adr';
import type { AdrFilter } from '@application/ports/AdrRepository';
import { useUseCases } from '@ui/composition/useUseCases';

/** Query the list of decisions (optionally filtered). */
export function useAdrList(filter?: AdrFilter) {
  const { listAdrs } = useUseCases();
  return useQuery<Adr[]>({
    queryKey: ['adrs', filter ?? null],
    queryFn: () => listAdrs.execute(filter),
  });
}

/** Query a single decision by id; disabled when no id is selected. */
export function useAdr(id: string | null) {
  const { getAdr } = useUseCases();
  return useQuery<Adr | null>({
    queryKey: ['adr', id],
    queryFn: () => (id !== null ? getAdr.execute(id) : Promise.resolve(null)),
    enabled: id !== null,
  });
}
