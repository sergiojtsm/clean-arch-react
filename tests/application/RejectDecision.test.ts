import { describe, it, expect } from 'vitest';
import { RejectDecision } from '@application/use-cases/RejectDecision';
import { NotFoundError } from '@application/errors';
import { InMemoryAdrRepository } from '@infrastructure/storage/InMemoryAdrRepository';
import { accept, createAdr, type Adr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import { InvalidTransitionError } from '@domain/adr/errors';

const NOW = '2026-06-01T10:00:00.000Z';
const LATER = '2026-06-02T12:00:00.000Z';

function proposed(id: string): Adr {
  return createAdr({ id: adrId(id), title: `Title ${id}`, scope: 'build', createdAt: NOW });
}

function makeSut(seed: readonly Adr[]) {
  const repository = new InMemoryAdrRepository(seed);
  const sut = new RejectDecision({ repository, clock: () => LATER });
  return { sut, repository };
}

describe('RejectDecision', () => {
  it('rejects a proposed decision and persists it with the clock timestamp', async () => {
    const { sut, repository } = makeSut([proposed('a')]);

    const result = await sut.execute('a');

    expect(result.status).toBe('rejected');
    expect(result.updatedAt).toBe(LATER);
    const stored = await repository.getById(adrId('a'));
    expect(stored?.status).toBe('rejected');
  });

  it('throws InvalidTransitionError when the decision is not proposed', async () => {
    const alreadyAccepted = accept(proposed('a'), NOW);
    const { sut } = makeSut([alreadyAccepted]);
    await expect(sut.execute('a')).rejects.toThrow(InvalidTransitionError);
  });

  it('throws NotFoundError when the decision does not exist', async () => {
    const { sut } = makeSut([]);
    await expect(sut.execute('ghost')).rejects.toThrow(NotFoundError);
  });
});
