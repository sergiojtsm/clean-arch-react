import type { Adr } from '@domain/adr/Adr';
import type { AdrId } from '@domain/adr/AdrId';
import type { AdrFilter, AdrRepository } from '@application/ports/AdrRepository';

/**
 * In-memory adapter for the AdrRepository port. Used by application use-case
 * tests and as a backend-less startup option. Interchangeable with
 * FileAdrRepository without any change to domain/application (Constitution III).
 */
export class InMemoryAdrRepository implements AdrRepository {
  private readonly store = new Map<string, Adr>();

  constructor(seed: readonly Adr[] = []) {
    for (const adr of seed) {
      this.store.set(adr.id, adr);
    }
  }

  list(filter?: AdrFilter): Promise<Adr[]> {
    let results = [...this.store.values()];
    if (filter?.status !== undefined) {
      results = results.filter((adr) => adr.status === filter.status);
    }
    if (filter?.scope !== undefined) {
      const scope = filter.scope.trim();
      results = results.filter((adr) => adr.scope === scope);
    }
    return Promise.resolve(results);
  }

  getById(id: AdrId): Promise<Adr | null> {
    return Promise.resolve(this.store.get(id) ?? null);
  }

  save(adr: Adr): Promise<void> {
    this.store.set(adr.id, adr);
    return Promise.resolve();
  }

  saveMany(adrs: readonly Adr[]): Promise<void> {
    // Atomic: validate the batch first, then commit all at once (contract C-4).
    const staged = new Map<string, Adr>();
    for (const adr of adrs) {
      staged.set(adr.id, adr);
    }
    for (const [id, adr] of staged) {
      this.store.set(id, adr);
    }
    return Promise.resolve();
  }

  delete(id: AdrId): Promise<void> {
    this.store.delete(id);
    return Promise.resolve();
  }
}
