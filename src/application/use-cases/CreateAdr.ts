import { type Adr, createAdr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import type { AdrRepository } from '@application/ports/AdrRepository';
import type { Clock } from '@application/ports/Clock';
import type { IdGenerator } from '@application/ports/IdGenerator';

export interface CreateAdrInput {
  readonly title: string;
  readonly scope: string;
  readonly context?: string;
  readonly decision?: string;
  readonly supersedes?: string | null;
}

export interface CreateAdrDeps {
  readonly repository: AdrRepository;
  readonly idGenerator: IdGenerator;
  readonly clock: Clock;
}

export type CreateAdrFn = (input: CreateAdrInput) => Promise<Adr>;

export function makeCreateAdr(deps: CreateAdrDeps): CreateAdrFn {
  return async (input) => {
    const now = deps.clock();
    const adr = createAdr({
      id: adrId(deps.idGenerator()),
      title: input.title,
      scope: input.scope,
      context: input.context ?? '',
      decision: input.decision ?? '',
      supersedes: input.supersedes != null ? adrId(input.supersedes) : null,
      createdAt: now,
    });
    await deps.repository.save(adr);
    return adr;
  };
}
