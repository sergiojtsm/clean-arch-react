import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Adr } from '@domain/adr/Adr';
import { type CreateAdrInput } from '@application/use-cases/CreateAdr';
import { type EditAdrInput } from '@application/use-cases/EditAdr';
import { useUseCases } from '@ui/composition/useUseCases';

function useInvalidateAdrs() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['adrs'] });
    void queryClient.invalidateQueries({ queryKey: ['adr'] });
  };
}

export function useCreateAdr() {
  const { createAdr } = useUseCases();
  const invalidate = useInvalidateAdrs();
  return useMutation<Adr, Error, CreateAdrInput>({
    mutationFn: (input) => createAdr(input),
    onSuccess: invalidate,
  });
}

export function useAcceptAdr() {
  const { acceptDecision } = useUseCases();
  const invalidate = useInvalidateAdrs();
  return useMutation<Adr, Error, string>({
    mutationFn: (id) => acceptDecision(id),
    onSuccess: invalidate,
  });
}

export function useRejectAdr() {
  const { rejectDecision } = useUseCases();
  const invalidate = useInvalidateAdrs();
  return useMutation<Adr, Error, string>({
    mutationFn: (id) => rejectDecision(id),
    onSuccess: invalidate,
  });
}

export function useEditAdr() {
  const { editAdr } = useUseCases();
  const invalidate = useInvalidateAdrs();
  return useMutation<Adr, Error, EditAdrInput>({
    mutationFn: (input) => editAdr(input),
    onSuccess: invalidate,
  });
}

export function useDeleteAdr() {
  const { deleteAdr } = useUseCases();
  const invalidate = useInvalidateAdrs();
  return useMutation<void, Error, string>({
    mutationFn: (id) => deleteAdr(id),
    onSuccess: invalidate,
  });
}
