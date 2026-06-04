import type { AdrRepository } from '@application/ports/AdrRepository';
import { FileAdrRepository } from '@infrastructure/storage/FileAdrRepository';

/**
 * Composition root: chooses which adapter implements the AdrRepository port.
 *
 * The app uses FileAdrRepository for real `.md` persistence via the Express file
 * server. Swapping to InMemoryAdrRepository here (e.g. for a backend-less demo)
 * requires NO change to domain, application, hooks, or components
 * (Constitution III).
 */
export function buildRepository(): AdrRepository {
  return new FileAdrRepository();
}
