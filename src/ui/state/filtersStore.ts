import { create } from 'zustand';
import type { AdrFilter } from '@application/ports/AdrRepository';
import type { AdrStatus } from '@domain/adr/AdrStatus';

/**
 * Client-only UI state: the active list filters (status + scope). Kept in
 * Zustand so the filter controls and the list can share it without prop
 * drilling. Server state (the decisions themselves) stays in React Query.
 */
interface FiltersState {
  readonly status: AdrStatus | null;
  readonly scope: string;
  readonly setStatus: (status: AdrStatus | null) => void;
  readonly setScope: (scope: string) => void;
  readonly clear: () => void;
}

export const useFiltersStore = create<FiltersState>((set) => ({
  status: null,
  scope: '',
  setStatus: (status) => set({ status }),
  setScope: (scope) => set({ scope }),
  clear: () => set({ status: null, scope: '' }),
}));

/** Derives the `AdrFilter` the use case expects (undefined fields = no filter). */
export function toAdrFilter(state: Pick<FiltersState, 'status' | 'scope'>): AdrFilter | undefined {
  const scope = state.scope.trim();
  if (state.status === null && scope === '') return undefined;
  return {
    ...(state.status !== null ? { status: state.status } : {}),
    ...(scope !== '' ? { scope } : {}),
  };
}
