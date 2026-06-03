import type { Adr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import type { AdrRepository } from '@application/ports/AdrRepository';

export interface GetAdrDeps {
  readonly repository: AdrRepository;
}

/** Fetches a single decision by id, or null if it does not exist. */
export class GetAdr {
  constructor(private readonly deps: GetAdrDeps) {}

  execute(id: string): Promise<Adr | null> {
    return this.deps.repository.getById(adrId(id));
  }
}
