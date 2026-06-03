import type { Adr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import type { AdrRepository } from '@application/ports/AdrRepository';

export interface GetAdrDeps {
  readonly repository: AdrRepository;
}

export type GetAdrFn = (id: string) => Promise<Adr | null>;

export function makeGetAdr(deps: GetAdrDeps): GetAdrFn {
  return (id) => deps.repository.getById(adrId(id));
}
