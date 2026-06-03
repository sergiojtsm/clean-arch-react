import { describe, it, expect } from 'vitest';
import { adrId } from '@domain/adr/AdrId';
import {
  DomainError,
  ValidationError,
  InvalidTransitionError,
  SelfReferenceError,
  FrozenContentError,
  SupersedeTargetNotAcceptedError,
  NotDeletableError,
} from '@domain/adr/errors';

describe('adrId', () => {
  it('accepts a non-empty string', () => {
    expect(adrId('adr-42')).toBe('adr-42');
  });

  it('rejects an empty / whitespace id', () => {
    expect(() => adrId('')).toThrow(ValidationError);
    expect(() => adrId('   ')).toThrow(ValidationError);
  });
});

describe('domain errors', () => {
  it('all extend DomainError and carry their class name', () => {
    const errors = [
      new ValidationError('x'),
      new InvalidTransitionError('proposed', 'superseded'),
      new SelfReferenceError(),
      new FrozenContentError(),
      new SupersedeTargetNotAcceptedError(),
      new NotDeletableError(),
    ];
    for (const err of errors) {
      expect(err).toBeInstanceOf(DomainError);
      expect(err.name).toBe(err.constructor.name);
      expect(err.message.length).toBeGreaterThan(0);
    }
  });

  it('InvalidTransitionError names both states in its message', () => {
    expect(new InvalidTransitionError('rejected', 'superseded').message).toContain('rejected');
    expect(new InvalidTransitionError('rejected', 'superseded').message).toContain('superseded');
  });
});
