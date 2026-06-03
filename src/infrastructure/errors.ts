/**
 * Error raised by infrastructure adapters (network failure, invalid payload,
 * I/O error). Distinct from domain errors — the UI treats it as a load/save
 * failure, not a business-rule violation.
 */
export class InfrastructureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InfrastructureError';
  }
}
