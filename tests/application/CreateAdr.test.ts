import { describe, it, expect } from 'vitest';
import { CreateAdr } from '@application/use-cases/CreateAdr';
import { InMemoryAdrRepository } from '@infrastructure/storage/InMemoryAdrRepository';
import { adrId } from '@domain/adr/AdrId';
import { ValidationError } from '@domain/adr/errors';

const NOW = '2026-06-01T10:00:00.000Z';

function makeSut() {
  const repository = new InMemoryAdrRepository();
  const idGenerator = () => 'adr-generated';
  const clock = () => NOW;
  const sut = new CreateAdr({ repository, idGenerator, clock });
  return { sut, repository };
}

describe('CreateAdr', () => {
  it('creates and persists a proposed decision with a generated id and clock timestamps', async () => {
    const { sut, repository } = makeSut();
    const adr = await sut.execute({ title: 'Adopt Vite', scope: 'build' });

    expect(adr.id).toBe('adr-generated');
    expect(adr.status).toBe('proposed');
    expect(adr.createdAt).toBe(NOW);
    expect(adr.updatedAt).toBe(NOW);

    const stored = await repository.getById(adrId('adr-generated'));
    expect(stored).not.toBeNull();
    expect(stored?.title).toBe('Adopt Vite');
  });

  it('defaults optional context/decision to empty strings', async () => {
    const { sut } = makeSut();
    const adr = await sut.execute({ title: 'X', scope: 'misc' });
    expect(adr.context).toBe('');
    expect(adr.decision).toBe('');
  });

  it('carries the supersedes reference when provided', async () => {
    const { sut } = makeSut();
    const adr = await sut.execute({ title: 'X', scope: 'misc', supersedes: 'adr-0' });
    expect(adr.supersedes).toBe('adr-0');
  });

  it('throws ValidationError when the title is empty (delegates to the domain)', async () => {
    const { sut } = makeSut();
    await expect(sut.execute({ title: '  ', scope: 'misc' })).rejects.toThrow(ValidationError);
  });
});
