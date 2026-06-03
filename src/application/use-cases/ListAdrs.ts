import type { Adr } from '@domain/adr/Adr';
import type { AdrFilter, AdrRepository } from '@application/ports/AdrRepository';

export interface ListAdrsDeps {
  readonly repository: AdrRepository;
}

/**
 * Lists decisions, optionally filtered by status and/or scope (AND semantics).
 * The filter is delegated to the repository port.
 */
export class ListAdrs {
  constructor(private readonly deps: ListAdrsDeps) {}

  execute(filter?: AdrFilter): Promise<Adr[]> {
    return this.deps.repository.list(filter);
  }
}
