# Contract: `AdrRepository` (Puerto)

**Layer**: `application/ports/AdrRepository.ts` | **Naming**: puerto **por intención**

El puerto que los casos de uso usan para persistir y recuperar ADRs. No conoce el medio
(memoria, ficheros, red). Trabaja con tipos de dominio (`Adr`, `AdrId`), nunca con DTOs ni Zod.

## Interface (TypeScript)

```ts
import type { Adr } from '../../domain/adr/Adr';
import type { AdrId } from '../../domain/adr/AdrId';
import type { AdrStatus } from '../../domain/adr/AdrStatus';

export interface AdrFilter {
  status?: AdrStatus;
  scope?: string;
}

export interface AdrRepository {
  /** Devuelve todas las decisiones que cumplen el filtro (o todas si no hay filtro). */
  list(filter?: AdrFilter): Promise<Adr[]>;

  /** Devuelve la decisión por id, o null si no existe. */
  getById(id: AdrId): Promise<Adr | null>;

  /** Inserta o reemplaza la decisión (upsert por id). */
  save(adr: Adr): Promise<void>;

  /** Persiste atómicamente dos decisiones (usado en el reemplazo en dos pasos). */
  saveMany(adrs: Adr[]): Promise<void>;

  /** Elimina la decisión por id. La regla de "qué es borrable" vive en el caso de uso. */
  delete(id: AdrId): Promise<void>;
}
```

## Reglas del contrato

- **C-1**: `list` aplica el filtro `status`/`scope` con semántica AND; sin filtro devuelve todo.
- **C-2**: `getById` devuelve `null` (no lanza) cuando el id no existe.
- **C-3**: `save` es idempotente por `id` (upsert).
- **C-4**: `saveMany` debe persistir todas las decisiones o ninguna (atomicidad), para que el
  reemplazo en dos pasos no deje estados inconsistentes (objetivo `superseded` sin la nueva
  `accepted`).
- **C-5**: El repositorio NO valida reglas de negocio (transiciones, borrabilidad); solo
  persiste. Las reglas viven en el dominio y en los casos de uso.
- **C-6**: Todos los métodos son asíncronos (`Promise`) aunque el adaptador en memoria sea
  síncrono internamente, para que el puerto sea agnóstico al medio.

## Adaptadores que lo implementan

| Adaptador | Ubicación | Uso |
|-----------|-----------|-----|
| `InMemoryAdrRepository` | `infrastructure/storage/` | Tests de `application` y arranque sin backend. |
| `FileAdrRepository` | `infrastructure/storage/` | App real: HTTP contra el server Express (ver `storage-http-api.md`). |

Sustituir un adaptador por otro NO requiere cambios en `domain/` ni `application/`
(constitution, principio III).
