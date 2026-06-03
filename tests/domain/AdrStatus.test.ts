import { describe, it, expect } from 'vitest';
import {
  ADR_STATUSES,
  ALLOWED_TRANSITIONS,
  canTransition,
  type AdrStatus,
} from '@domain/adr/AdrStatus';

describe('AdrStatus', () => {
  it('declares the four canonical lifecycle states', () => {
    expect([...ADR_STATUSES].sort()).toEqual(
      ['accepted', 'proposed', 'rejected', 'superseded'].sort(),
    );
  });

  describe('ALLOWED_TRANSITIONS', () => {
    it('allows proposed → accepted and proposed → rejected', () => {
      expect(ALLOWED_TRANSITIONS.proposed).toContain('accepted');
      expect(ALLOWED_TRANSITIONS.proposed).toContain('rejected');
    });

    it('allows accepted → superseded only', () => {
      expect(ALLOWED_TRANSITIONS.accepted).toEqual(['superseded']);
    });

    it('treats rejected and superseded as terminal states', () => {
      expect(ALLOWED_TRANSITIONS.rejected).toEqual([]);
      expect(ALLOWED_TRANSITIONS.superseded).toEqual([]);
    });
  });

  describe('canTransition', () => {
    const valid: ReadonlyArray<[AdrStatus, AdrStatus]> = [
      ['proposed', 'accepted'],
      ['proposed', 'rejected'],
      ['accepted', 'superseded'],
    ];

    const invalid: ReadonlyArray<[AdrStatus, AdrStatus]> = [
      ['proposed', 'superseded'],
      ['accepted', 'rejected'],
      ['accepted', 'proposed'],
      ['rejected', 'accepted'],
      ['rejected', 'superseded'],
      ['superseded', 'accepted'],
    ];

    it.each(valid)('permits %s → %s', (from, to) => {
      expect(canTransition(from, to)).toBe(true);
    });

    it.each(invalid)('rejects %s → %s', (from, to) => {
      expect(canTransition(from, to)).toBe(false);
    });
  });
});
