# Contract: Storage HTTP API (server Express ↔ `FileAdrRepository`)

**Server**: `server/index.ts` | **Client adapter**: `infrastructure/storage/FileAdrRepository.ts`

Contrato REST entre el adaptador `FileAdrRepository` (navegador) y el servidor Express mínimo,
cuyo único cometido es leer/escribir un fichero `.md` por ADR. Este contrato es un **detalle de
infraestructura**: el dominio y los casos de uso lo desconocen por completo.

Base URL (local): `http://localhost:3001/api`

## Recurso: `adrs`

| Método | Ruta | Cuerpo (request) | Respuesta (200/2xx) | Notas |
|--------|------|------------------|---------------------|-------|
| GET | `/adrs` | — | `AdrDto[]` | Lista completa. El filtrado se hace en el cliente/caso de uso. |
| GET | `/adrs/:id` | — | `AdrDto` o `404` | Detalle. `404` ⇒ el adaptador devuelve `null` (C-2). |
| POST | `/adrs` | `AdrDto` | `AdrDto` | Crea/persiste un `.md`. |
| PUT | `/adrs/:id` | `AdrDto` | `AdrDto` | Upsert por id (C-3). |
| PUT | `/adrs` | `AdrDto[]` | `AdrDto[]` | Guardado por lote atómico para el reemplazo en dos pasos (C-4). |
| DELETE | `/adrs/:id` | — | `204` | Borra el `.md`. La regla de borrabilidad ya la validó el caso de uso. |

## `AdrDto` (forma serializada en el límite HTTP)

```jsonc
{
  "id": "string",
  "title": "string",
  "context": "string",
  "decision": "string",
  "scope": "string",
  "status": "proposed | accepted | rejected | superseded",
  "supersedes": "string | null",
  "supersededBy": "string | null",
  "createdAt": "ISO-8601 string",
  "updatedAt": "ISO-8601 string"
}
```

## Validación (Zod, en el adaptador)

- `FileAdrRepository` valida toda respuesta con `adrSchema` (`infrastructure/storage/schemas/`)
  **antes** de mapear `AdrDto → Adr` (constitution, principio IV).
- Si la validación falla, el adaptador lanza un error de infraestructura (no un error de
  dominio); la UI lo trata como fallo de carga.

## Representación en disco

- Un fichero `.md` por ADR (p. ej. `docs/adr-data/<id>.md` o directorio configurable).
- Front-matter con los campos estructurados + cuerpo Markdown para `context`/`decision`.
- El parseo/serialización Markdown ↔ `AdrDto` vive en el servidor. El navegador nunca toca el
  sistema de ficheros directamente.

## Errores

| Situación | HTTP | Traducción en el adaptador |
|-----------|------|----------------------------|
| Recurso no encontrado | `404` | `getById` ⇒ `null` |
| Payload inválido | `400` | error de infraestructura |
| Fallo de E/S del servidor | `500` | error de infraestructura |

> Nota: el server NO aplica reglas de negocio (transiciones, borrabilidad). Es un almacén tonto
> de ficheros. Toda la lógica vive en `domain/` + `application/`.
