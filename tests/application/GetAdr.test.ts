import { describe, it, expect } from 'vitest';
import { GetAdr } from '@application/use-cases/GetAdr';
import { InMemoryAdrRepository } from '@infrastructure/storage/InMemoryAdrRepository';
import { createAdr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';

const NOW = '2026-06-01T10:00:00.000Z';

function makeSut() {
  const repository = new InMemoryAdrRepository();
  const sut = new GetAdr({ repository });
  return { sut, repository };
}

describe('GetAdr', () => {
  it('returns the decision when it exists', async () => {
    const { sut, repository } = makeSut();
    await repository.save(createAdr({ id: adrId('adr-1'), title: 'X', scope: 'misc', createdAt: NOW }));

    const found = await sut.execute('adr-1');
    expect(found?.id).toBe('adr-1');
  });

  it('returns null when the decision does not exist', async () => {
    const { sut } = makeSut();
    expect(await sut.execute('missing')).toBeNull();
  });
});
