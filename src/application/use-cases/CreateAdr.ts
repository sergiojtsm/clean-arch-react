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
  /** Id of an accepted decision this one is intended to replace (two-step supersede). */
  readonly supersedes?: string | null;
}

export interface CreateAdrDeps {
  readonly repository: AdrRepository;
  readonly idGenerator: IdGenerator;
  readonly clock: Clock;
}

/**
 * Creates a new decision in the "proposed" state and persists it. The use case
 * owns id and timestamp generation (the server does not); validation rules are
 * delegated to the domain smart constructor.
 */
export class CreateAdr {
  constructor(private readonly deps: CreateAdrDeps) {}

  async execute(input: CreateAdrInput): Promise<Adr> {
    const now = this.deps.clock();
    const adr = createAdr({
      id: adrId(this.deps.idGenerator()),
      title: input.title,
      scope: input.scope,
      context: input.context ?? '',
      decision: input.decision ?? '',
      supersedes: input.supersedes != null ? adrId(input.supersedes) : null,
      createdAt: now,
    });
    await this.deps.repository.save(adr);
    return adr;
  }
}
