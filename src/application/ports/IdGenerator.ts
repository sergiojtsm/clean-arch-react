/**
 * Port (by intention) for generating unique identifiers. Injected into use
 * cases so id creation is deterministic in tests; the real adapter (UUID) lives
 * in infrastructure.
 *
 * @returns a fresh unique string id.
 */
export type IdGenerator = () => string;
