/**
 * Application-layer errors. These are NOT domain errors: "not found" is a
 * lookup/persistence concern the domain knows nothing about. Kept separate from
 * `domain/adr/errors.ts` to honor the Dependency Rule. Carries a human-readable
 * message the UI can surface directly (SC-002).
 */
export class NotFoundError extends Error {
  constructor(id: string) {
    super(`Decision "${id}" was not found.`);
    this.name = 'NotFoundError';
  }
}
