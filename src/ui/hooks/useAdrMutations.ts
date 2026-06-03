import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Adr } from '@domain/adr/Adr';
import { type CreateAdrInput } from '@application/use-cases/CreateAdr';
import { useUseCases } from '@ui/composition/useUseCases';

/** Mutation to create a new decision; invalidates the list on success. */
export function useCreateAdr() {
  const { createAdr } = useUseCases();
  const queryClient = useQueryClient();
  return useMutation<Adr, Error, CreateAdrInput>({
    mutationFn: (input) => createAdr.execute(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['adrs'] });
    },
  });
}
