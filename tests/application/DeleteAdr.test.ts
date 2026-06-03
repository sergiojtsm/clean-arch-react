import { describe, it, expect } from 'vitest';
import { DeleteAdr } from '@application/use-cases/DeleteAdr';
import { NotFoundError } from '@application/errors';
import { InMemoryAdrRepository } from '@infrastructure/storage/InMemoryAdrRepository';
import { accept, createAdr, markSuperseded, reject, type Adr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import { NotDeletableError } from '@domain/adr/errors';

const NOW = '2026-06-01T10:00:00.000Z';

function proposed(id: string): Adr {
  return createAdr({ id: adrId(id), title: `Title ${id}`, scope: 'build', createdAt: NOW });
}

function makeSut(seed: readonly Adr[]) {
  const repository = new InMemoryAdrRepository(seed);
  const sut = new DeleteAdr({ repository });
  return { sut, repository };
}

describe('DeleteAdr', () => {
  it('deletes a proposed decision', async () => {
    const { sut, repository } = makeSut([proposed('a')]);
    await sut.execute('a');
    expect(await repository.getById(adrId('a'))).toBeNull();
  });

  it('deletes a rejected decision', async () => {
    const rejected = reject(proposed('a'), NOW);
    const { sut, repository } = makeSut([rejected]);
    await sut.execute('a');
    expect(await repository.getById(adrId('a'))).toBeNull();
  });

  it('refuses to delete an accepted decision and leaves it untouched', async () => {
    const accepted = accept(proposed('a'), NOW);
    const { sut, repository } = makeSut([accepted]);
    await expect(sut.execute('a')).rejects.toThrow(NotDeletableError);
    expect(await repository.getById(adrId('a'))).not.toBeNull();
  });

  it('refuses to delete a superseded decision', async () => {
    const superseded = markSuperseded(accept(proposed('a'), NOW), adrId('b'), NOW);
    const { sut, repository } = makeSut([superseded]);
    await expect(sut.execute('a')).rejects.toThrow(NotDeletableError);
    expect(await repository.getById(adrId('a'))).not.toBeNull();
  });

  it('throws NotFoundError when the decision does not exist', async () => {
    const { sut } = makeSut([]);
    await expect(sut.execute('ghost')).rejects.toThrow(NotFoundError);
  });
});
