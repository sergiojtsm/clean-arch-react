import { type Adr, accept, markSuperseded } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import { AdrStatusValue } from '@domain/adr/AdrStatus';
import type { AdrRepository } from '@application/ports/AdrRepository';
import type { Clock } from '@application/ports/Clock';
import { NotFoundError } from '@application/errors';
import { SupersedeTargetNotAcceptedError } from '@domain/adr/errors';

export interface AcceptDecisionDeps {
  readonly repository: AdrRepository;
  readonly clock: Clock;
}

/**
 * Accepts a proposed decision (proposed → accepted). If the decision was
 * created to replace another (`supersedes`), this is step 2 of the two-step
 * supersede: the target must already be `accepted`, it is moved to `superseded`
 * pointing back at the accepting decision, and BOTH are persisted atomically
 * via `saveMany` (contract C-4). State-machine rules live in the domain.
 */
export class AcceptDecision {
  constructor(private readonly deps: AcceptDecisionDeps) {}

  async execute(id: string): Promise<Adr> {
    const existing = await this.deps.repository.getById(adrId(id));
    if (existing === null) {
      throw new NotFoundError(id);
    }

    const now = this.deps.clock();
    const accepted = accept(existing, now); // throws InvalidTransitionError if not proposed

    if (existing.supersedes === null) {
      await this.deps.repository.save(accepted);
      return accepted;
    }

    const target = await this.deps.repository.getById(existing.supersedes);
    if (target === null) {
      throw new NotFoundError(existing.supersedes);
    }
    if (target.status !== AdrStatusValue.ACCEPTED) {
      throw new SupersedeTargetNotAcceptedError();
    }

    const superseded = markSuperseded(target, accepted.id, now);
    await this.deps.repository.saveMany([accepted, superseded]);
    return accepted;
  }
}
