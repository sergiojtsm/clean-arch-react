import { describe, it, expect } from 'vitest';
import { AcceptDecision } from '@application/use-cases/AcceptDecision';
import { NotFoundError } from '@application/errors';
import { InMemoryAdrRepository } from '@infrastructure/storage/InMemoryAdrRepository';
import { accept, createAdr, type Adr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import { InvalidTransitionError, SupersedeTargetNotAcceptedError } from '@domain/adr/errors';

const NOW = '2026-06-01T10:00:00.000Z';
const LATER = '2026-06-02T12:00:00.000Z';

function proposed(id: string, props: Partial<{ scope: string; supersedes: string }> = {}): Adr {
  return createAdr({
    id: adrId(id),
    title: `Title ${id}`,
    scope: props.scope ?? 'build',
    createdAt: NOW,
    supersedes: props.supersedes != null ? adrId(props.supersedes) : null,
  });
}

function makeSut(seed: readonly Adr[]) {
  const repository = new InMemoryAdrRepository(seed);
  const clock = () => LATER;
  const sut = new AcceptDecision({ repository, clock });
  return { sut, repository };
}

describe('AcceptDecision', () => {
  it('accepts a proposed decision and persists it with the clock timestamp', async () => {
    const { sut, repository } = makeSut([proposed('a')]);

    const result = await sut.execute('a');

    expect(result.status).toBe('accepted');
    expect(result.updatedAt).toBe(LATER);
    const stored = await repository.getById(adrId('a'));
    expect(stored?.status).toBe('accepted');
  });

  it('two-step supersede: accepting a replacement supersedes the accepted target atomically', async () => {
    const target = accept(proposed('target'), NOW); // already accepted
    const replacement = proposed('repl', { supersedes: 'target' });
    const { sut, repository } = makeSut([target, replacement]);

    const result = await sut.execute('repl');

    expect(result.status).toBe('accepted');
    const storedTarget = await repository.getById(adrId('target'));
    expect(storedTarget?.status).toBe('superseded');
    expect(storedTarget?.status === 'superseded' && storedTarget.supersededBy).toBe('repl');
  });

  it('rejects supersede when the target is not accepted (target still proposed)', async () => {
    const target = proposed('target'); // proposed, NOT accepted
    const replacement = proposed('repl', { supersedes: 'target' });
    const { sut, repository } = makeSut([target, replacement]);

    await expect(sut.execute('repl')).rejects.toThrow(SupersedeTargetNotAcceptedError);

    // Nothing changed: the replacement was not accepted.
    const storedRepl = await repository.getById(adrId('repl'));
    expect(storedRepl?.status).toBe('proposed');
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

  it('throws NotFoundError when the supersede target does not exist', async () => {
    const replacement = proposed('repl', { supersedes: 'missing' });
    const { sut } = makeSut([replacement]);
    await expect(sut.execute('repl')).rejects.toThrow(NotFoundError);
  });
});
