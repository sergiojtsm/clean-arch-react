import { describe, it, expect } from 'vitest';
import { ListAdrs } from '@application/use-cases/ListAdrs';
import { InMemoryAdrRepository } from '@infrastructure/storage/InMemoryAdrRepository';
import { accept, createAdr, reject } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';

const NOW = '2026-06-01T10:00:00.000Z';

function seeded() {
  const buildScope = createAdr({ id: adrId('a'), title: 'A', scope: 'build', createdAt: NOW });
  const acceptedBuild = accept(
    createAdr({ id: adrId('b'), title: 'B', scope: 'build', createdAt: NOW }),
    NOW,
  );
  const rejectedApi = reject(
    createAdr({ id: adrId('c'), title: 'C', scope: 'api', createdAt: NOW }),
    NOW,
  );
  const repository = new InMemoryAdrRepository([buildScope, acceptedBuild, rejectedApi]);
  return { sut: new ListAdrs({ repository }), repository };
}

describe('ListAdrs', () => {
  it('returns all decisions when no filter is given', async () => {
    const { sut } = seeded();
    const all = await sut.execute();
    expect(all).toHaveLength(3);
  });

  it('filters by status', async () => {
    const { sut } = seeded();
    const accepted = await sut.execute({ status: 'accepted' });
    expect(accepted.map((a) => a.id)).toEqual(['b']);
  });

  it('filters by scope', async () => {
    const { sut } = seeded();
    const build = await sut.execute({ scope: 'build' });
    expect(build.map((a) => a.id).sort()).toEqual(['a', 'b']);
  });
});
