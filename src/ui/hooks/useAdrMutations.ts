import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Adr } from '@domain/adr/Adr';
import { type CreateAdrInput } from '@application/use-cases/CreateAdr';
import { useUseCases } from '@ui/composition/useUseCases';

/** Invalidate every ADR query (list + any detail) after a write. */
function useInvalidateAdrs() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['adrs'] });
    void queryClient.invalidateQueries({ queryKey: ['adr'] });
  };
}

/** Mutation to create a new decision; invalidates the list on success. */
export function useCreateAdr() {
  const { createAdr } = useUseCases();
  const invalidate = useInvalidateAdrs();
  return useMutation<Adr, Error, CreateAdrInput>({
    mutationFn: (input) => createAdr.execute(input),
    onSuccess: invalidate,
  });
}

/** Mutation to accept a proposed decision (and supersede its target, if any). */
export function useAcceptAdr() {
  const { acceptDecision } = useUseCases();
  const invalidate = useInvalidateAdrs();
  return useMutation<Adr, Error, string>({
    mutationFn: (id) => acceptDecision.execute(id),
    onSuccess: invalidate,
  });
}

/** Mutation to reject a proposed decision. */
export function useRejectAdr() {
  const { rejectDecision } = useUseCases();
  const invalidate = useInvalidateAdrs();
  return useMutation<Adr, Error, string>({
    mutationFn: (id) => rejectDecision.execute(id),
    onSuccess: invalidate,
  });
}
