import { describe, it, expect } from 'vitest';
import { EditAdr } from '@application/use-cases/EditAdr';
import { NotFoundError } from '@application/errors';
import { InMemoryAdrRepository } from '@infrastructure/storage/InMemoryAdrRepository';
import { accept, createAdr, type Adr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import { FrozenContentError, ValidationError } from '@domain/adr/errors';

const NOW = '2026-06-01T10:00:00.000Z';
const LATER = '2026-06-02T12:00:00.000Z';

function proposed(id: string): Adr {
  return createAdr({
    id: adrId(id),
    title: `Title ${id}`,
    scope: 'build',
    context: 'ctx',
    decision: 'dec',
    createdAt: NOW,
  });
}

function makeSut(seed: readonly Adr[]) {
  const repository = new InMemoryAdrRepository(seed);
  const sut = new EditAdr({ repository, clock: () => LATER });
  return { sut, repository };
}

describe('EditAdr', () => {
  it('edits a proposed decision and bumps updatedAt', async () => {
    const { sut, repository } = makeSut([proposed('a')]);

    const result = await sut.execute({ id: 'a', patch: { title: 'New title', scope: 'api' } });

    expect(result.title).toBe('New title');
    expect(result.scope).toBe('api');
    expect(result.status).toBe('proposed');
    expect(result.updatedAt).toBe(LATER);
    const stored = await repository.getById(adrId('a'));
    expect(stored?.title).toBe('New title');
  });

  it('throws FrozenContentError when the decision is not proposed', async () => {
    const accepted = accept(proposed('a'), NOW);
    const { sut } = makeSut([accepted]);
    await expect(sut.execute({ id: 'a', patch: { title: 'x' } })).rejects.toThrow(
      FrozenContentError,
    );
  });

  it('throws ValidationError when the resulting title is empty', async () => {
    const { sut } = makeSut([proposed('a')]);
    await expect(sut.execute({ id: 'a', patch: { title: '   ' } })).rejects.toThrow(
      ValidationError,
    );
  });

  it('throws NotFoundError when the decision does not exist', async () => {
    const { sut } = makeSut([]);
    await expect(sut.execute({ id: 'ghost', patch: { title: 'x' } })).rejects.toThrow(
      NotFoundError,
    );
  });
});
