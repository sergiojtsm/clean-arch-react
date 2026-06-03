/**
 * Port (by intention) for reading the current time. Injected into use cases so
 * the application layer stays deterministic and testable — the real adapter
 * (system clock) lives in infrastructure.
 *
 * @returns the current instant as an ISO 8601 string.
 */
export type Clock = () => string;
