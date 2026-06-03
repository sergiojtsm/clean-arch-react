import { adrId } from '@domain/adr/AdrId';
import { AdrStatusValue } from '@domain/adr/AdrStatus';
import type { AdrRepository } from '@application/ports/AdrRepository';
import { NotFoundError } from '@application/errors';
import { NotDeletableError } from '@domain/adr/errors';

export interface DeleteAdrDeps {
  readonly repository: AdrRepository;
}

export type DeleteAdrFn = (id: string) => Promise<void>;

const DELETABLE_STATUSES = new Set([AdrStatusValue.PROPOSED, AdrStatusValue.REJECTED]);

export function makeDeleteAdr(deps: DeleteAdrDeps): DeleteAdrFn {
  return async (id) => {
    const existing = await deps.repository.getById(adrId(id));
    if (existing === null) {
      throw new NotFoundError(id);
    }
    if (!DELETABLE_STATUSES.has(existing.status)) {
      throw new NotDeletableError();
    }
    await deps.repository.delete(adrId(id));
  };
}
