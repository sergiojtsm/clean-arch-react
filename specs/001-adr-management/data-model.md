# Phase 1 Data Model: ADR Management

**Feature**: 001-adr-management | **Date**: 2026-06-01

Modelo del dominio puro (capa `domain/`). Sin dependencias externas. Los tipos aquí descritos
son la **fuente de verdad**; la validación Zod en frontera (infra/ui) mapea hacia estos tipos.

---

## Entidad: `Adr`

Representa una Architecture Decision Record y su posición en el ciclo de vida.

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | `AdrId` (string opaco) | Generado por el sistema en la creación. Inmutable. |
| `title` | `string` | Requerido, no vacío (tras *trim*). |
| `context` | `string` | Opcional; texto libre. |
| `decision` | `string` | Texto de la decisión tomada. Opcional en `proposed`. |
| `scope` | `string` | Requerido, no vacío (tras *trim*). Texto libre (ámbito/módulo). |
| `status` | `AdrStatus` | Uno de `proposed \| accepted \| rejected \| superseded`. Inicial: `proposed`. |
| `supersedes` | `AdrId \| null` | Si la decisión fue creada para reemplazar a otra, referencia al objetivo. Solo se materializa al aceptarse. |
| `supersededBy` | `AdrId \| null` | Si esta decisión fue reemplazada, referencia a la decisión `accepted` que la sustituyó. |
| `createdAt` | `string` (ISO 8601) | Fijado en creación. |
| `updatedAt` | `string` (ISO 8601) | Actualizado en cada cambio. |

### Invariantes

- INV-1: `title` y `scope` nunca vacíos (FR-001, FR-003).
- INV-2: `status` siempre dentro del conjunto cerrado (FR-009).
- INV-3: Si `status === 'superseded'` ⇒ `supersededBy` no nulo y apunta a una decisión
  `accepted` (FR-013).
- INV-4: `supersedes` nunca apunta a la propia decisión (no auto-referencia; Edge Case).
- INV-5: El contenido (`title`, `context`, `decision`, `scope`) solo puede mutar mientras
  `status === 'proposed'` (FR-007, Clarif. Q3).

---

## Value Object: `AdrStatus`

Conjunto cerrado de estados y tabla de transiciones permitidas.

```text
proposed ──accept──▶ accepted ──supersede──▶ superseded
   │
   └──reject──▶ rejected
```

**`ALLOWED_TRANSITIONS`** (origen → destinos válidos):

| Desde | Hacia | Disparador |
|-------|-------|-----------|
| `proposed` | `accepted` | aceptar la decisión |
| `proposed` | `rejected` | rechazar la decisión |
| `accepted` | `superseded` | otra decisión la reemplaza (al ser aceptada) |
| `rejected` | — | estado terminal |
| `superseded` | — | estado terminal |

Cualquier transición fuera de esta tabla ⇒ `InvalidTransitionError` (FR-010, FR-011, SC-002).

---

## Comportamiento de la entidad (métodos puros)

Los métodos devuelven una **nueva** instancia de `Adr` (inmutabilidad) o lanzan un error de
dominio. No tienen efectos de E/S.

| Método | Precondición | Efecto | Error si falla |
|--------|--------------|--------|----------------|
| `Adr.create(props)` | `title`, `scope` válidos | Crea en `proposed`, `supersedes` opcional | `ValidationError` |
| `accept()` | `status === 'proposed'` | → `accepted` | `InvalidTransitionError` |
| `reject()` | `status === 'proposed'` | → `rejected` | `InvalidTransitionError` |
| `markSuperseded(byId)` | `status === 'accepted'`, `byId ≠ id` | → `superseded`, fija `supersededBy` | `InvalidTransitionError` / `SelfReferenceError` |
| `editContent(patch)` | `status === 'proposed'` | Actualiza campos de contenido + `updatedAt` | `FrozenContentError` |

> Nota: el reemplazo en dos pasos (Clarif. Q1) se orquesta en el caso de uso `AcceptDecision`,
> que combina `accept()` sobre la nueva decisión y `markSuperseded(newId)` sobre el objetivo.

---

## Errores de dominio (`domain/adr/errors.ts`)

| Error | Cuándo |
|-------|--------|
| `ValidationError` | Campos requeridos vacíos o inválidos. |
| `InvalidTransitionError` | Transición de estado no permitida por `ALLOWED_TRANSITIONS`. |
| `SelfReferenceError` | Una decisión intenta reemplazarse a sí misma. |
| `FrozenContentError` | Edición de una decisión que no está en `proposed`. |
| `SupersedeTargetNotAcceptedError` | El objetivo del reemplazo no está `accepted` al aceptar la reemplazante. |
| `NotDeletableError` | Intento de borrar una decisión `accepted` o `superseded`. |

Cada error lleva un mensaje legible que la UI puede mostrar (SC-002).

---

## Filtros (parámetros de consulta, capa application)

`ListAdrs` acepta un filtro opcional (FR-006):

| Campo | Tipo | Semántica |
|-------|------|-----------|
| `status` | `AdrStatus \| undefined` | Si presente, solo decisiones en ese estado. |
| `scope` | `string \| undefined` | Si presente, solo decisiones de ese ámbito (coincidencia exacta tras *trim*). |

Ambos combinables (AND). Sin filtro ⇒ todas las decisiones.

---

## Trazabilidad requisitos → modelo

| Requisito | Cubierto por |
|-----------|--------------|
| FR-001, FR-003 | `Adr.create`, INV-1 |
| FR-002 | estado inicial `proposed` |
| FR-004, FR-005 | entidad completa + `ListAdrs` |
| FR-006 | filtros `status`/`scope` |
| FR-007 | `editContent`, INV-5, `FrozenContentError` |
| FR-008 | `NotDeletableError` (regla en `DeleteAdr`) |
| FR-009, FR-010, FR-011 | `AdrStatus`, `ALLOWED_TRANSITIONS`, `InvalidTransitionError` |
| FR-012, FR-013, FR-014 | `supersedes`/`supersededBy`, `markSuperseded`, `SupersedeTargetNotAcceptedError`, INV-3 |
| FR-015 | persistencia vía puerto `AdrRepository` (infra) |
