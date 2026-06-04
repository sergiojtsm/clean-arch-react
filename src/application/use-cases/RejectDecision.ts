import { type Adr, reject } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import type { AdrRepository } from '@application/ports/AdrRepository';
import type { Clock } from '@application/ports/Clock';
import { NotFoundError } from '@application/errors';

export interface RejectDecisionDeps {
  readonly repository: AdrRepository;
  readonly clock: Clock;
}

export type RejectDecisionFn = (id: string) => Promise<Adr>;

export function makeRejectDecision(deps: RejectDecisionDeps): RejectDecisionFn {
  return async (id) => {
    const existing = await deps.repository.getById(adrId(id));
    if (existing === null) {
      throw new NotFoundError(id);
    }
    const rejected = reject(existing, deps.clock());
    await deps.repository.save(rejected);
    return rejected;
  };
}
