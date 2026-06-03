import { describe, it, expect } from 'vitest';
import {
  type Adr,
  type CreateAdrProps,
  createAdr,
  accept,
  reject,
  markSuperseded,
  editContent,
} from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import {
  ValidationError,
  InvalidTransitionError,
  SelfReferenceError,
  FrozenContentError,
} from '@domain/adr/errors';

const T0 = '2026-06-01T10:00:00.000Z';
const T1 = '2026-06-01T11:00:00.000Z';

function baseProps(overrides: Partial<CreateAdrProps> = {}): CreateAdrProps {
  return {
    id: adrId('adr-1'),
    title: 'Use Vite instead of Next.js',
    scope: 'build',
    context: 'We need a fast dev server for an SPA.',
    decision: 'Adopt Vite.',
    createdAt: T0,
    ...overrides,
  };
}

describe('createAdr', () => {
  it('creates a decision in the "proposed" state', () => {
    const adr = createAdr(baseProps());
    expect(adr.status).toBe('proposed');
    expect(adr.id).toBe('adr-1');
    expect(adr.title).toBe('Use Vite instead of Next.js');
    expect(adr.scope).toBe('build');
    // A proposed decision structurally has no `supersededBy` (union variant).
    expect('supersededBy' in adr).toBe(false);
    expect(adr.createdAt).toBe(T0);
    expect(adr.updatedAt).toBe(T0);
  });

  it('rejects an empty title', () => {
    expect(() => createAdr(baseProps({ title: '   ' }))).toThrow(ValidationError);
  });

  it('rejects an empty scope', () => {
    expect(() => createAdr(baseProps({ scope: '' }))).toThrow(ValidationError);
  });

  it('rejects a decision that supersedes itself', () => {
    expect(() => createAdr(baseProps({ supersedes: adrId('adr-1') }))).toThrow(SelfReferenceError);
  });

  it('keeps a reference to the decision it supersedes', () => {
    const adr = createAdr(baseProps({ supersedes: adrId('adr-0') }));
    expect(adr.supersedes).toBe('adr-0');
  });
});

describe('Adr lifecycle transitions', () => {
  it('accepts a proposed decision', () => {
    const adr = accept(createAdr(baseProps()), T1);
    expect(adr.status).toBe('accepted');
    expect(adr.updatedAt).toBe(T1);
  });

  it('rejects a proposed decision', () => {
    const adr = reject(createAdr(baseProps()), T1);
    expect(adr.status).toBe('rejected');
  });

  it('throws when accepting a non-proposed decision', () => {
    const accepted = accept(createAdr(baseProps()), T1);
    expect(() => accept(accepted, T1)).toThrow(InvalidTransitionError);
  });

  it('throws when rejecting a non-proposed decision', () => {
    const rejected = reject(createAdr(baseProps()), T1);
    expect(() => reject(rejected, T1)).toThrow(InvalidTransitionError);
  });

  it('marks an accepted decision as superseded with a reference', () => {
    const accepted = accept(createAdr(baseProps()), T1);
    const superseded = markSuperseded(accepted, adrId('adr-2'), T1);
    expect(superseded.status).toBe('superseded');
    expect(superseded.supersededBy).toBe('adr-2');
  });

  it('throws when superseding a non-accepted decision', () => {
    const proposed = createAdr(baseProps());
    expect(() => markSuperseded(proposed, adrId('adr-2'), T1)).toThrow(InvalidTransitionError);
  });

  it('throws when a decision is superseded by itself', () => {
    const accepted = accept(createAdr(baseProps()), T1);
    expect(() => markSuperseded(accepted, adrId('adr-1'), T1)).toThrow(SelfReferenceError);
  });
});

describe('editContent', () => {
  it('edits a proposed decision and bumps updatedAt', () => {
    const edited = editContent(createAdr(baseProps()), { title: 'Adopt Vite (revised)' }, T1);
    expect(edited.title).toBe('Adopt Vite (revised)');
    expect(edited.updatedAt).toBe(T1);
  });

  it('throws when editing a non-proposed (frozen) decision', () => {
    const accepted = accept(createAdr(baseProps()), T1);
    expect(() => editContent(accepted, { title: 'nope' }, T1)).toThrow(FrozenContentError);
  });

  it('rejects an edit that blanks a required field', () => {
    const proposed = createAdr(baseProps());
    expect(() => editContent(proposed, { title: '  ' }, T1)).toThrow(ValidationError);
  });
});

describe('Adr immutability', () => {
  it('does not mutate the original value on transition', () => {
    const proposed = createAdr(baseProps());
    accept(proposed, T1);
    expect(proposed.status).toBe('proposed');
  });
});

describe('Adr accessors and serialization', () => {
  it('exposes all content fields', () => {
    const adr = createAdr(baseProps());
    expect(adr.context).toBe('We need a fast dev server for an SPA.');
    expect(adr.decision).toBe('Adopt Vite.');
    expect(adr.supersedes).toBeNull();
  });

  it('defaults optional content to empty strings', () => {
    const adr = createAdr({
      id: adrId('adr-9'),
      title: 'Minimal',
      scope: 'misc',
      createdAt: T0,
    });
    expect(adr.context).toBe('');
    expect(adr.decision).toBe('');
  });

  it('round-trips through a structural clone (plain serializable data)', () => {
    const original = accept(createAdr(baseProps()), T1);
    const rehydrated: Adr = structuredClone(original);
    expect(rehydrated).toEqual(original);
    expect(rehydrated.status).toBe('accepted');
  });
});
