import { type Adr, reject } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import type { AdrRepository } from '@application/ports/AdrRepository';
import type { Clock } from '@application/ports/Clock';
import { NotFoundError } from '@application/errors';

export interface RejectDecisionDeps {
  readonly repository: AdrRepository;
  readonly clock: Clock;
}

/**
 * Rejects a proposed decision (proposed → rejected) and persists it. The
 * transition rule itself lives in the domain (`reject`), which throws
 * `InvalidTransitionError` from any non-proposed state.
 */
export class RejectDecision {
  constructor(private readonly deps: RejectDecisionDeps) {}

  async execute(id: string): Promise<Adr> {
    const existing = await this.deps.repository.getById(adrId(id));
    if (existing === null) {
      throw new NotFoundError(id);
    }
    const rejected = reject(existing, this.deps.clock());
    await this.deps.repository.save(rejected);
    return rejected;
  }
}
