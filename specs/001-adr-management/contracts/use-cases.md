# Contract: Use Cases (capa application)

**Layer**: `application/use-cases/` | **Naming**: verbo + sustantivo

Cada caso de uso recibe el puerto `AdrRepository` por inyección (constructor o factory) y
expone un único método `execute`. No conocen React, red ni Zod. Devuelven tipos de dominio o
lanzan errores de dominio (ver `data-model.md`).

---

## `CreateAdr`

- **Input**: `{ title, scope, context?, decision?, supersedes? }`
- **Output**: `Adr` (en estado `proposed`)
- **Reglas**: valida `title`/`scope` (FR-001, FR-003); genera `id`, `createdAt`; estado inicial
  `proposed` (FR-002); si `supersedes` está presente, valida que no sea auto-referencia y que el
  objetivo exista (la materialización del reemplazo ocurre al aceptar, no aquí).
- **Errores**: `ValidationError`, `SelfReferenceError`.

## `GetAdr`

- **Input**: `{ id }`
- **Output**: `Adr` | `null`
- **Reglas**: lectura directa vía `getById` (FR-004).

## `ListAdrs`

- **Input**: `{ status?, scope? }`
- **Output**: `Adr[]`
- **Reglas**: delega el filtro al repositorio con semántica AND (FR-005, FR-006).

## `EditAdr`

- **Input**: `{ id, patch: { title?, scope?, context?, decision? } }`
- **Output**: `Adr` actualizado
- **Reglas**: solo si `status === 'proposed'` (FR-007, INV-5); valida campos requeridos
  resultantes; actualiza `updatedAt`.
- **Errores**: `NotFoundError`, `FrozenContentError`, `ValidationError`.

## `DeleteAdr`

- **Input**: `{ id }`
- **Output**: `void`
- **Reglas**: solo borra si `status ∈ { proposed, rejected }` (FR-008); en otro caso lanza error
  sin tocar el repositorio.
- **Errores**: `NotFoundError`, `NotDeletableError`.

## `RejectDecision`

- **Input**: `{ id }`
- **Output**: `Adr` (en `rejected`)
- **Reglas**: aplica `reject()` del dominio (proposed → rejected); persiste.
- **Errores**: `NotFoundError`, `InvalidTransitionError`.

## `AcceptDecision`

- **Input**: `{ id }`
- **Output**: `Adr` (en `accepted`) — y, si aplica, la decisión reemplazada queda `superseded`
- **Reglas**:
  1. Carga la decisión; aplica `accept()` (proposed → accepted).
  2. Si la decisión tiene `supersedes`:
     - carga el objetivo; verifica que esté `accepted` (FR-014) — si no, `SupersedeTargetNotAcceptedError`;
     - aplica `markSuperseded(thisId)` al objetivo (→ `superseded`, fija `supersededBy`);
     - persiste **ambas** con `saveMany` (atomicidad, contrato C-4).
  3. Si no hay `supersedes`: persiste solo la decisión aceptada.
- **Errores**: `NotFoundError`, `InvalidTransitionError`, `SupersedeTargetNotAcceptedError`,
  `SelfReferenceError`.
- **Cubre**: FR-012, FR-013, FR-014; Clarif. Q1 (reemplazo en dos pasos).

---

## Mapa caso de uso → historia de usuario

| Caso de uso | Historia |
|-------------|----------|
| `CreateAdr`, `GetAdr` | US1 (P1) |
| `AcceptDecision`, `RejectDecision` | US2 (P1) |
| `ListAdrs`, `EditAdr`, `DeleteAdr` | US3 (P2) |
