import type { AdrId } from './AdrId';
import { type AdrStatus, canTransition } from './AdrStatus';
import {
  ValidationError,
  InvalidTransitionError,
  SelfReferenceError,
  FrozenContentError,
} from './errors';

/** Fields shared by every ADR variant, regardless of lifecycle state. */
interface AdrBase {
  readonly id: AdrId;
  readonly title: string;
  readonly scope: string;
  readonly context: string;
  readonly decision: string;
  readonly supersedes: AdrId | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ProposedAdr extends AdrBase {
  readonly status: 'proposed';
}

export interface AcceptedAdr extends AdrBase {
  readonly status: 'accepted';
}

export interface RejectedAdr extends AdrBase {
  readonly status: 'rejected';
}

export interface SupersededAdr extends AdrBase {
  readonly status: 'superseded';
  readonly supersededBy: AdrId;
}

/**
 * The ADR entity, modeled as a discriminated union over `status` (a sum type).
 * `supersededBy` exists only on the `superseded` variant, which makes illegal
 * states unrepresentable: a `proposed` decision cannot structurally carry a
 * `supersededBy`, and the compiler rejects it.
 *
 * Functional core: the entity is plain immutable data; all behavior lives in
 * the pure functions below (smart constructor + transitions), which never
 * mutate and always return a new value.
 */
export type Adr = ProposedAdr | AcceptedAdr | RejectedAdr | SupersededAdr;

/** Input accepted by `createAdr`. Timestamps/id come from the caller (outer layer). */
export interface CreateAdrProps {
  readonly id: AdrId;
  readonly title: string;
  readonly scope: string;
  readonly context?: string;
  readonly decision?: string;
  readonly supersedes?: AdrId | null;
  readonly createdAt: string;
  readonly updatedAt?: string;
}

/** Fields that may be edited while a decision is still "proposed". */
export interface EditAdrPatch {
  readonly title?: string;
  readonly scope?: string;
  readonly context?: string;
  readonly decision?: string;
}

function requireNonEmpty(value: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError(`"${field}" is required and must not be empty.`);
  }
  return value;
}

/** Extracts the lifecycle-agnostic fields shared by every variant. */
function baseOf(adr: Adr): AdrBase {
  return {
    id: adr.id,
    title: adr.title,
    scope: adr.scope,
    context: adr.context,
    decision: adr.decision,
    supersedes: adr.supersedes,
    createdAt: adr.createdAt,
    updatedAt: adr.updatedAt,
  };
}

function assertTransition(from: AdrStatus, to: AdrStatus): void {
  if (!canTransition(from, to)) {
    throw new InvalidTransitionError(from, to);
  }
}

/**
 * Smart constructor: the single way to build a valid ADR. Enforces value rules
 * (non-empty title/scope, no self-supersede) and starts in the "proposed" state.
 */
export function createAdr(input: CreateAdrProps): ProposedAdr {
  const title = requireNonEmpty(input.title, 'title');
  const scope = requireNonEmpty(input.scope, 'scope');
  const supersedes = input.supersedes ?? null;

  if (supersedes !== null && supersedes === input.id) {
    throw new SelfReferenceError();
  }

  return {
    id: input.id,
    title,
    scope,
    context: input.context ?? '',
    decision: input.decision ?? '',
    supersedes,
    status: 'proposed',
    createdAt: input.createdAt,
    updatedAt: input.updatedAt ?? input.createdAt,
  };
}

/** proposed → accepted. Pure: returns a new value, never mutates. */
export function accept(adr: Adr, now: string): AcceptedAdr {
  assertTransition(adr.status, 'accepted');
  return { ...baseOf(adr), status: 'accepted', updatedAt: now };
}

/** proposed → rejected. Pure: returns a new value, never mutates. */
export function reject(adr: Adr, now: string): RejectedAdr {
  assertTransition(adr.status, 'rejected');
  return { ...baseOf(adr), status: 'rejected', updatedAt: now };
}

/** accepted → superseded, recording the replacing decision. Pure. */
export function markSuperseded(adr: Adr, by: AdrId, now: string): SupersededAdr {
  if (by === adr.id) {
    throw new SelfReferenceError();
  }
  assertTransition(adr.status, 'superseded');
  return { ...baseOf(adr), status: 'superseded', supersededBy: by, updatedAt: now };
}

/** Edits content while "proposed"; throws on any other (frozen) state. Pure. */
export function editContent(adr: Adr, patch: EditAdrPatch, now: string): ProposedAdr {
  if (adr.status !== 'proposed') {
    throw new FrozenContentError();
  }
  const title = requireNonEmpty(patch.title ?? adr.title, 'title');
  const scope = requireNonEmpty(patch.scope ?? adr.scope, 'scope');

  return {
    ...baseOf(adr),
    status: 'proposed',
    title,
    scope,
    context: patch.context ?? adr.context,
    decision: patch.decision ?? adr.decision,
    updatedAt: now,
  };
}
