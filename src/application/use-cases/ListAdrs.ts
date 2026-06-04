import type { Adr } from '@domain/adr/Adr';
import type { AdrFilter, AdrRepository } from '@application/ports/AdrRepository';

export interface ListAdrsDeps {
  readonly repository: AdrRepository;
}

export type ListAdrsFn = (filter?: AdrFilter) => Promise<Adr[]>;

export function makeListAdrs(deps: ListAdrsDeps): ListAdrsFn {
  return (filter) => deps.repository.list(filter);
}
