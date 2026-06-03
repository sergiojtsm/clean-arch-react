import type { AdrStatus } from '@domain/adr/AdrStatus';

/**
 * Presentation-only mapping: ADR status -> terminal-themed badge classes.
 * Single source for the status colour accents so List and Detail stay in sync.
 * Each accent is backed by a semantic token (--color-status-*) and kept at
 * a WCAG AA-legible foreground on the dark surface.
 */
const STATUS_BADGE: Record<AdrStatus, string> = {
  proposed: 'border-status-proposed/50 bg-status-proposed/10 text-status-proposed',
  accepted: 'border-status-accepted/50 bg-status-accepted/10 text-status-accepted',
  rejected: 'border-status-rejected/50 bg-status-rejected/10 text-status-rejected',
  // superseded uses the dim accent for border/bg but a lighter grey for text
  // so the label itself still meets AA contrast.
  superseded: 'border-status-superseded/60 bg-status-superseded/15 text-dim-fg',
};

const BADGE_BASE =
  'inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium lowercase tracking-wide';

export function statusBadgeClass(status: AdrStatus): string {
  return `${BADGE_BASE} ${STATUS_BADGE[status]}`;
}
