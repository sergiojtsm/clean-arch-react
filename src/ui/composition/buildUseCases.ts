import type { AdrRepository } from '@application/ports/AdrRepository';
import { makeCreateAdr, type CreateAdrFn } from '@application/use-cases/CreateAdr';
import { makeGetAdr, type GetAdrFn } from '@application/use-cases/GetAdr';
import { makeListAdrs, type ListAdrsFn } from '@application/use-cases/ListAdrs';
import { makeAcceptDecision, type AcceptDecisionFn } from '@application/use-cases/AcceptDecision';
import { makeRejectDecision, type RejectDecisionFn } from '@application/use-cases/RejectDecision';
import { makeEditAdr, type EditAdrFn } from '@application/use-cases/EditAdr';
import { makeDeleteAdr, type DeleteAdrFn } from '@application/use-cases/DeleteAdr';
import { systemClock } from '@infrastructure/system/systemClock';
import { uuidIdGenerator } from '@infrastructure/system/uuidIdGenerator';

export interface UseCases {
  readonly createAdr: CreateAdrFn;
  readonly getAdr: GetAdrFn;
  readonly listAdrs: ListAdrsFn;
  readonly acceptDecision: AcceptDecisionFn;
  readonly rejectDecision: RejectDecisionFn;
  readonly editAdr: EditAdrFn;
  readonly deleteAdr: DeleteAdrFn;
}

export function buildUseCases(repository: AdrRepository): UseCases {
  return {
    createAdr: makeCreateAdr({ repository, idGenerator: uuidIdGenerator, clock: systemClock }),
    getAdr: makeGetAdr({ repository }),
    listAdrs: makeListAdrs({ repository }),
    acceptDecision: makeAcceptDecision({ repository, clock: systemClock }),
    rejectDecision: makeRejectDecision({ repository, clock: systemClock }),
    editAdr: makeEditAdr({ repository, clock: systemClock }),
    deleteAdr: makeDeleteAdr({ repository }),
  };
}
