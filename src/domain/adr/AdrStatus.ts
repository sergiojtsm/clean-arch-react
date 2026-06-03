/**
 * The closed set of lifecycle states an ADR can occupy, and the transitions
 * allowed between them. Pure domain — no dependencies on any other layer.
 */
export const ADR_STATUSES = ['proposed', 'accepted', 'rejected', 'superseded'] as const;

export type AdrStatus = (typeof ADR_STATUSES)[number];

export const AdrStatusValue = {
  PROPOSED: 'proposed',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  SUPERSEDED: 'superseded',
} as const satisfies Record<string, AdrStatus>;

/**
 * Allowed state transitions (origin → permitted destinations).
 *
 *   proposed ──accept──▶ accepted ──supersede──▶ superseded
 *      │
 *      └──reject──▶ rejected
 *
 * `rejected` and `superseded` are terminal.
 */
export const ALLOWED_TRANSITIONS: Record<AdrStatus, readonly AdrStatus[]> = {
  proposed: ['accepted', 'rejected'],
  accepted: ['superseded'],
  rejected: [],
  superseded: [],
};

export function canTransition(from: AdrStatus, to: AdrStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}
