/** Real implementation of the IdGenerator port using the platform's UUID. */
export function uuidIdGenerator(): string {
  return crypto.randomUUID();
}
