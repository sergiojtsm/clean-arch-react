import type { Adr } from '@domain/adr/Adr';
import type { AdrId } from '@domain/adr/AdrId';
import type { AdrFilter, AdrRepository } from '@application/ports/AdrRepository';
import { InfrastructureError } from '@infrastructure/errors';
import { adrListSchema, adrSchema, toDomain, toDto } from './schemas/adrSchema';

const API_ROUTES = {
  adrs: '/adrs',
  adrById: (id: string) => `/adrs/${encodeURIComponent(id)}`,
} as const;

/**
 * HTTP adapter for the AdrRepository port. Talks to the minimal Express file
 * server (see contracts/storage-http-api.md). Validates every response with Zod
 * before mapping DTO → domain. Interchangeable with InMemoryAdrRepository
 * without any change to domain/application (Constitution III).
 */
export class FileAdrRepository implements AdrRepository {
  constructor(private readonly baseUrl: string = '/api') {}

  async list(filter?: AdrFilter): Promise<Adr[]> {
    const res = await fetch(`${this.baseUrl}${API_ROUTES.adrs}`);
    if (!res.ok) {
      throw new InfrastructureError(`Failed to list ADRs (HTTP ${res.status}).`);
    }
    const dtos = adrListSchema.parse(await res.json());
    let adrs = dtos.map(toDomain);

    // The server returns all records; the filter is applied here (contract N1).
    if (filter?.status !== undefined) {
      adrs = adrs.filter((adr) => adr.status === filter.status);
    }
    if (filter?.scope !== undefined) {
      const scope = filter.scope.trim();
      adrs = adrs.filter((adr) => adr.scope === scope);
    }
    return adrs;
  }

  async getById(id: AdrId): Promise<Adr | null> {
    const res = await fetch(`${this.baseUrl}${API_ROUTES.adrById(id)}`);
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      throw new InfrastructureError(`Failed to fetch ADR ${id} (HTTP ${res.status}).`);
    }
    return toDomain(adrSchema.parse(await res.json()));
  }

  async save(adr: Adr): Promise<void> {
    const res = await fetch(`${this.baseUrl}${API_ROUTES.adrById(adr.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toDto(adr)),
    });
    if (!res.ok) {
      throw new InfrastructureError(`Failed to save ADR ${adr.id} (HTTP ${res.status}).`);
    }
  }

  async saveMany(adrs: readonly Adr[]): Promise<void> {
    const res = await fetch(`${this.baseUrl}${API_ROUTES.adrs}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adrs.map(toDto)),
    });
    if (!res.ok) {
      throw new InfrastructureError(`Failed to save ${adrs.length} ADRs (HTTP ${res.status}).`);
    }
  }

  async delete(id: AdrId): Promise<void> {
    const res = await fetch(`${this.baseUrl}${API_ROUTES.adrById(id)}`, { method: 'DELETE' });
    if (!res.ok && res.status !== 404) {
      throw new InfrastructureError(`Failed to delete ADR ${id} (HTTP ${res.status}).`);
    }
  }
}
