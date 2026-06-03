import { adrId } from '@domain/adr/AdrId';
import { AdrStatusValue } from '@domain/adr/AdrStatus';
import type { AdrRepository } from '@application/ports/AdrRepository';
import { NotFoundError } from '@application/errors';
import { NotDeletableError } from '@domain/adr/errors';

const DELETABLE_STATUSES = new Set([AdrStatusValue.PROPOSED, AdrStatusValue.REJECTED]);

export interface DeleteAdrDeps {
  readonly repository: AdrRepository;
}

/**
 * Deletes a decision only when it is `proposed` or `rejected`. Accepted and
 * superseded decisions are frozen history (FR-008): the use case throws
 * `NotDeletableError` without touching the repository.
 */
export class DeleteAdr {
  constructor(private readonly deps: DeleteAdrDeps) {}

  async execute(id: string): Promise<void> {
    const existing = await this.deps.repository.getById(adrId(id));
    if (existing === null) {
      throw new NotFoundError(id);
    }
    if (!DELETABLE_STATUSES.has(existing.status)) {
      throw new NotDeletableError();
    }
    await this.deps.repository.delete(adrId(id));
  }
}
