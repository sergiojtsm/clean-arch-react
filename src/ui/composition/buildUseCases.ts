import type { AdrRepository } from '@application/ports/AdrRepository';
import { CreateAdr } from '@application/use-cases/CreateAdr';
import { GetAdr } from '@application/use-cases/GetAdr';
import { ListAdrs } from '@application/use-cases/ListAdrs';
import { AcceptDecision } from '@application/use-cases/AcceptDecision';
import { RejectDecision } from '@application/use-cases/RejectDecision';
import { EditAdr } from '@application/use-cases/EditAdr';
import { DeleteAdr } from '@application/use-cases/DeleteAdr';
import { systemClock } from '@infrastructure/system/systemClock';
import { uuidIdGenerator } from '@infrastructure/system/uuidIdGenerator';

export interface UseCases {
  readonly createAdr: CreateAdr;
  readonly getAdr: GetAdr;
  readonly listAdrs: ListAdrs;
  readonly acceptDecision: AcceptDecision;
  readonly rejectDecision: RejectDecision;
  readonly editAdr: EditAdr;
  readonly deleteAdr: DeleteAdr;
}

/**
 * Composition root for the use cases: wires each one with the injected
 * repository and the real system adapters (clock, id generator). The UI depends
 * on these use cases, never on the concrete adapters.
 */
export function buildUseCases(repository: AdrRepository): UseCases {
  return {
    createAdr: new CreateAdr({ repository, idGenerator: uuidIdGenerator, clock: systemClock }),
    getAdr: new GetAdr({ repository }),
    listAdrs: new ListAdrs({ repository }),
    acceptDecision: new AcceptDecision({ repository, clock: systemClock }),
    rejectDecision: new RejectDecision({ repository, clock: systemClock }),
    editAdr: new EditAdr({ repository, clock: systemClock }),
    deleteAdr: new DeleteAdr({ repository }),
  };
}
