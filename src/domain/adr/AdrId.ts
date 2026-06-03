import { ValidationError } from './errors';

/**
 * Opaque identifier for an ADR. Branded so a raw string can't be passed where
 * an AdrId is expected. The domain never *generates* ids (that is an outer-layer
 * concern); it only validates and carries them.
 */
export type AdrId = string & { readonly __brand: 'AdrId' };

export function adrId(value: string): AdrId {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError('AdrId must be a non-empty string.');
  }
  return value as AdrId;
}
