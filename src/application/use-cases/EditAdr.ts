import { type Adr, type EditAdrPatch, editContent } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import type { AdrRepository } from '@application/ports/AdrRepository';
import type { Clock } from '@application/ports/Clock';
import { NotFoundError } from '@application/errors';

export interface EditAdrInput {
  readonly id: string;
  readonly patch: EditAdrPatch;
}

export interface EditAdrDeps {
  readonly repository: AdrRepository;
  readonly clock: Clock;
}

export type EditAdrFn = (input: EditAdrInput) => Promise<Adr>;

export function makeEditAdr(deps: EditAdrDeps): EditAdrFn {
  return async (input) => {
    const existing = await deps.repository.getById(adrId(input.id));
    if (existing === null) {
      throw new NotFoundError(input.id);
    }
    const edited = editContent(existing, input.patch, deps.clock());
    await deps.repository.save(edited);
    return edited;
  };
}
