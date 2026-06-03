import type { Adr } from '@domain/adr/Adr';
import type { AdrId } from '@domain/adr/AdrId';
import type { AdrStatus } from '@domain/adr/AdrStatus';

/** Optional filter for listing decisions (AND semantics across fields). */
export interface AdrFilter {
  readonly status?: AdrStatus;
  readonly scope?: string;
}

/**
 * Port (by intention) the use cases depend on to persist and retrieve ADRs.
 * Knows nothing about the medium (memory, files, network). Works with domain
 * types only — never DTOs or Zod. Adapters live in `infrastructure`.
 */
export interface AdrRepository {
  /** All decisions matching the filter (or all decisions if no filter). */
  list(filter?: AdrFilter): Promise<Adr[]>;

  /** The decision with this id, or null if none exists. */
  getById(id: AdrId): Promise<Adr | null>;

  /** Insert or replace the decision (upsert by id). */
  save(adr: Adr): Promise<void>;

  /** Persist several decisions atomically (all or none) — used by two-step supersede. */
  saveMany(adrs: readonly Adr[]): Promise<void>;

  /** Remove the decision. The "what is deletable" rule lives in the use case. */
  delete(id: AdrId): Promise<void>;
}
