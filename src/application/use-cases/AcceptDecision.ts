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

export type AcceptDecisionFn = (id: string) => Promise<Adr>;

export function makeAcceptDecision(deps: AcceptDecisionDeps): AcceptDecisionFn {
  return async (id) => {
    const existing = await deps.repository.getById(adrId(id));
    if (existing === null) {
      throw new NotFoundError(id);
    }

    const now = deps.clock();
    const accepted = accept(existing, now);

    if (existing.supersedes === null) {
      await deps.repository.save(accepted);
      return accepted;
    }

    const target = await deps.repository.getById(existing.supersedes);
    if (target === null) {
      throw new NotFoundError(existing.supersedes);
    }
    if (target.status !== AdrStatusValue.ACCEPTED) {
      throw new SupersedeTargetNotAcceptedError();
    }

    const superseded = markSuperseded(target, accepted.id, now);
    await deps.repository.saveMany([accepted, superseded]);
    return accepted;
  };
}
