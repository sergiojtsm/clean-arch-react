import { z } from 'zod';
import type { Adr } from '@domain/adr/Adr';
import { adrId } from '@domain/adr/AdrId';
import { InfrastructureError } from '@infrastructure/errors';

/**
 * Zod schema for the serialized ADR (the "DTO" crossing the HTTP boundary). The
 * wire format is flat with nullable references; the `refine` enforces the
 * domain invariant that a superseded decision must reference its replacement.
 * Validation happens here, at the trust boundary (Constitution IV) — the domain
 * never imports Zod.
 */
export const adrSchema = z
  .object({
    id: z.string().min(1),
    title: z.string(),
    scope: z.string(),
    context: z.string(),
    decision: z.string(),
    status: z.enum(['proposed', 'accepted', 'rejected', 'superseded']),
    supersedes: z.string().min(1).nullable(),
    supersededBy: z.string().min(1).nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .refine((dto) => dto.status !== 'superseded' || dto.supersededBy !== null, {
    message: 'A superseded decision must reference the decision that replaced it.',
    path: ['supersededBy'],
  });

export const adrListSchema = z.array(adrSchema);

export type AdrDto = z.infer<typeof adrSchema>;

/** Maps a validated DTO into a domain entity (the precise discriminated union). */
export function toDomain(dto: AdrDto): Adr {
  const base = {
    id: adrId(dto.id),
    title: dto.title,
    scope: dto.scope,
    context: dto.context,
    decision: dto.decision,
    supersedes: dto.supersedes !== null ? adrId(dto.supersedes) : null,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };

  switch (dto.status) {
    case 'proposed':
      return { ...base, status: 'proposed' };
    case 'accepted':
      return { ...base, status: 'accepted' };
    case 'rejected':
      return { ...base, status: 'rejected' };
    case 'superseded': {
      if (dto.supersededBy === null) {
        throw new InfrastructureError('Corrupt ADR: superseded without supersededBy.');
      }
      return { ...base, status: 'superseded', supersededBy: adrId(dto.supersededBy) };
    }
    default: {
      const exhaustive: never = dto.status;
      throw new InfrastructureError(`Unknown ADR status: ${String(exhaustive)}`);
    }
  }
}

/** Maps a domain entity into the flat wire DTO. */
export function toDto(adr: Adr): AdrDto {
  return {
    id: adr.id,
    title: adr.title,
    scope: adr.scope,
    context: adr.context,
    decision: adr.decision,
    status: adr.status,
    supersedes: adr.supersedes,
    supersededBy: adr.status === 'superseded' ? adr.supersededBy : null,
    createdAt: adr.createdAt,
    updatedAt: adr.updatedAt,
  };
}
