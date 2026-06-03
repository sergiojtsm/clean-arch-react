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

/**
 * Edits the content of a decision while it is still `proposed`. The domain
 * `editContent` enforces the rules: `FrozenContentError` on any non-proposed
 * state and `ValidationError` if a required field would become empty.
 */
export class EditAdr {
  constructor(private readonly deps: EditAdrDeps) {}

  async execute(input: EditAdrInput): Promise<Adr> {
    const existing = await this.deps.repository.getById(adrId(input.id));
    if (existing === null) {
      throw new NotFoundError(input.id);
    }
    const edited = editContent(existing, input.patch, this.deps.clock());
    await this.deps.repository.save(edited);
    return edited;
  }
}
