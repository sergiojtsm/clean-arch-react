import type { AdrStatus } from './AdrStatus';

/**
 * Base class for all domain errors. Carries a human-readable message that the
 * UI can surface directly (Success Criterion SC-002).
 */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** A required field is missing or invalid. */
export class ValidationError extends DomainError {}

/** A state transition outside ALLOWED_TRANSITIONS was attempted. */
export class InvalidTransitionError extends DomainError {
  constructor(from: AdrStatus, to: AdrStatus) {
    super(`Invalid transition from "${from}" to "${to}".`);
  }
}

/** A decision attempted to supersede (or be superseded by) itself. */
export class SelfReferenceError extends DomainError {
  constructor() {
    super('A decision cannot supersede itself.');
  }
}

/** Content edit attempted on a decision that is not in the "proposed" state. */
export class FrozenContentError extends DomainError {
  constructor() {
    super('Only proposed decisions can be edited; this decision is frozen history.');
  }
}

/** Supersede attempted while the target decision is not "accepted". */
export class SupersedeTargetNotAcceptedError extends DomainError {
  constructor() {
    super('The decision being superseded must be in the "accepted" state.');
  }
}

/** Deletion attempted on a decision that is not "proposed" or "rejected". */
export class NotDeletableError extends DomainError {
  constructor() {
    super('Only proposed or rejected decisions can be deleted; accepted/superseded are history.');
  }
}
