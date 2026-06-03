import { describe, it, expect } from 'vitest';
import { InMemoryAdrRepository } from '@infrastructure/storage/InMemoryAdrRepository';
import { accept, createAdr, markSuperseded, type Adr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';

const NOW = '2026-06-01T10:00:00.000Z';

function proposed(id: string): Adr {
  return createAdr({ id: adrId(id), title: `Title ${id}`, scope: 'build', createdAt: NOW });
}

describe('InMemoryAdrRepository.saveMany (contract C-4: atomic, all-or-none)', () => {
  it('persists every decision in the batch', async () => {
    const repository = new InMemoryAdrRepository();

    await repository.saveMany([proposed('a'), proposed('b')]);

    expect(await repository.getById(adrId('a'))).not.toBeNull();
    expect(await repository.getById(adrId('b'))).not.toBeNull();
    expect(await repository.list()).toHaveLength(2);
  });

  it('upserts: a batch replaces existing decisions with the same id', async () => {
    const target = accept(proposed('target'), NOW);
    const replacement = accept(proposed('repl'), NOW);
    const repository = new InMemoryAdrRepository([target, replacement]);

    // Same batch the two-step supersede commits: replacement accepted + target superseded.
    const supersededTarget = markSuperseded(target, adrId('repl'), NOW);
    await repository.saveMany([replacement, supersededTarget]);

    const stored = await repository.getById(adrId('target'));
    expect(stored?.status).toBe('superseded');
    expect(await repository.list()).toHaveLength(2);
  });
});
