/** Real implementation of the Clock port: the system wall clock as ISO 8601. */
export function systemClock(): string {
  return new Date().toISOString();
}
