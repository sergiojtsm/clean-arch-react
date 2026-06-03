---
description: "Task list for ADR Management implementation"
---

# Tasks: ADR Management

**Input**: Design documents from `/specs/001-adr-management/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: INCLUDED for `domain/` and `application/` — the project constitution mandates TDD
and >90% coverage on these layers (Principles IV–V). **UI tests are EXCLUDED** in v1 by the
constitution.

**Organization**: Tasks are grouped by user story to enable independent implementation and
testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story the task belongs to (US1, US2, US3)
- Exact file paths are included in every task

## Path Conventions

Clean Architecture layout (single web project at repo root): `src/{domain,application,infrastructure,ui}/`,
`server/`, `tests/{domain,application}/`. Paths follow plan.md.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and toolchain

- [X] T001 Initialize Vite + React + TypeScript project at repo root (`package.json`, `index.html`, `src/main.tsx`, `src/ui/App.tsx`)
- [X] T002 [P] Configure TypeScript `strict: true` and path aliases in `tsconfig.json`
- [X] T003 [P] Configure Vitest with coverage reporting in `vitest.config.ts`
- [X] T004 [P] Configure ESLint + Prettier in `eslint.config.js` and `.prettierrc` (ESLint also enforces the Dependency Rule via `no-restricted-imports`)
- [X] T005 [P] Create Clean Architecture directory skeleton: `src/domain/adr/`, `src/application/ports/`, `src/application/use-cases/`, `src/infrastructure/storage/schemas/`, `src/ui/{hooks,state,components,schemas}/`, `server/`, `tests/domain/`, `tests/application/`
- [X] T006 [P] Add pnpm scripts (`dev`, `server`, `test`, `test:coverage`) to `package.json` and create `.env.example`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Pure domain core, port, and the in-memory adapter that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Domain tests first (TDD)

- [X] T007 [P] Write failing unit tests for `AdrStatus` transitions (valid + invalid) in `tests/domain/AdrStatus.test.ts`
- [X] T008 [P] Write failing unit tests for `Adr` entity behavior (create, accept, reject, markSuperseded, editContent, invariants) in `tests/domain/Adr.test.ts`

### Domain implementation

- [X] T009 [P] Create `AdrId` value object in `src/domain/adr/AdrId.ts`
- [X] T010 [P] Create domain errors (`ValidationError`, `InvalidTransitionError`, `SelfReferenceError`, `FrozenContentError`, `SupersedeTargetNotAcceptedError`, `NotDeletableError`) in `src/domain/adr/errors.ts`
- [X] T011 Create `AdrStatus` type + `ALLOWED_TRANSITIONS` table in `src/domain/adr/AdrStatus.ts` (makes T007 pass)
- [X] T012 Create `Adr` entity with `create`/`accept`/`reject`/`markSuperseded`/`editContent` pure methods in `src/domain/adr/Adr.ts` (makes T008 pass; depends on T009, T010, T011)

### Application port + base adapter

- [X] T013 Define `AdrRepository` port and `AdrFilter` in `src/application/ports/AdrRepository.ts` per `contracts/adr-repository.port.md` (depends on T012)
- [X] T014 [P] Implement `InMemoryAdrRepository` (list/getById/save/saveMany/delete) in `src/infrastructure/storage/InMemoryAdrRepository.ts` (depends on T013)
- [X] T015 Set up React app shell: React Query provider + composition root that injects a repository, in `src/ui/App.tsx` and `src/main.tsx` (depends on T014)

**Checkpoint**: Domain + port + in-memory persistence ready and green. User stories can begin.

---

## Phase 3: User Story 1 - Registrar una decisión técnica (Priority: P1) 🎯 MVP

**Goal**: Crear una decisión con título/contexto/decisión/ámbito y consultarla; persistencia
real en ficheros `.md` para que sobreviva a recargas/reinicios.

**Independent Test**: Crear una decisión, recargar la app, y verificar que aparece en el
listado con sus datos y en estado `proposed`.

### Tests for User Story 1 (application layer)

- [X] T016 [P] [US1] Write failing tests for `CreateAdr` (valida título/ámbito, estado inicial proposed, supersedes opcional) in `tests/application/CreateAdr.test.ts`
- [X] T017 [P] [US1] Write failing tests for `GetAdr` (devuelve entidad o null) in `tests/application/GetAdr.test.ts`

### Implementation for User Story 1

- [X] T018 [P] [US1] Implement `CreateAdr` use case in `src/application/use-cases/CreateAdr.ts` (genera `id` y `createdAt`/`updatedAt`; el server NO los genera — recibe el `AdrDto` ya completo)
- [X] T019 [P] [US1] Implement `GetAdr` use case in `src/application/use-cases/GetAdr.ts`
- [X] T020 [US1] Create Zod `adrSchema` (validación de `AdrDto` en frontera HTTP) in `src/infrastructure/storage/schemas/adrSchema.ts`
- [X] T021 [US1] Implement minimal Express server (`GET/PUT/DELETE /api/adrs` over `.md` files, JSON-in-comment serialization) in `server/index.ts` per `contracts/storage-http-api.md`
- [X] T022 [US1] Implement `FileAdrRepository` (HTTP client, Zod validation, `AdrDto ↔ Adr` mapping) in `src/infrastructure/storage/FileAdrRepository.ts` (depends on T020, T021)
- [X] T023 [P] [US1] Create Zod `adrFormSchema` for form validation in `src/ui/schemas/adrFormSchema.ts`
- [X] T024 [US1] Implement `useAdrs` (list/detail query) and `useAdrMutations` (create) hooks in `src/ui/hooks/useAdrs.ts` and `src/ui/hooks/useAdrMutations.ts` (depends on T018, T019)
- [X] T025 [US1] Implement `AdrForm` component (create) in `src/ui/components/AdrForm.tsx` (depends on T023, T024)
- [X] T026 [US1] Implement `AdrList` and `AdrDetail` components in `src/ui/components/AdrList.tsx` and `src/ui/components/AdrDetail.tsx` (depends on T024)
- [X] T027 [US1] Wire `FileAdrRepository` as the app's default adapter in the composition root `src/ui/App.tsx` (depends on T022, T024)

> **Nota de ejecución (scope pull-forward)**: el test independiente de US1 ("aparece en el
> listado") requiere listar. Se adelantaron de US3 el caso de uso **`ListAdrs` (T039)** y su
> test **(T036)**, ya implementados y en verde. US3 queda con: filtros UI/Zustand (T042/T044),
> `EditAdr` (T040/T037) y `DeleteAdr` (T041/T038). Se añadieron dos puertos no listados
> originalmente: `Clock` e `IdGenerator` (`src/application/ports/`), con adaptadores
> `systemClock`/`uuidIdGenerator` (`src/infrastructure/system/`).

**Checkpoint**: US1 funcional e independientemente testeable — MVP con persistencia real.

---

## Phase 4: User Story 2 - Gestionar el ciclo de vida (Priority: P1)

**Goal**: Aceptar, rechazar y reemplazar (en dos pasos) decisiones, aplicando la máquina de
estados y rechazando transiciones inválidas.

**Independent Test**: Aceptar una `proposed` → queda `accepted`; crear una nueva marcada para
reemplazarla y aceptarla → la anterior pasa a `superseded` con referencia; intentar una
transición inválida → se rechaza con motivo.

### Tests for User Story 2 (application layer)

- [ ] T028 [P] [US2] Write failing tests for `AcceptDecision` incl. two-step supersede (target must be accepted, atomic saveMany, self-reference rejected) in `tests/application/AcceptDecision.test.ts`
- [ ] T029 [P] [US2] Write failing tests for `RejectDecision` (proposed → rejected, invalid from other states) in `tests/application/RejectDecision.test.ts`

### Implementation for User Story 2

- [ ] T030 [P] [US2] Implement `RejectDecision` use case in `src/application/use-cases/RejectDecision.ts`
- [ ] T031 [US2] Implement `AcceptDecision` use case (accept + two-step supersede via `saveMany`) in `src/application/use-cases/AcceptDecision.ts`
- [ ] T032 [P] [US2] Write a test verifying `InMemoryAdrRepository.saveMany` atomicity (contract C-4: persists all or none) in `tests/application/InMemoryAdrRepository.saveMany.test.ts` (`saveMany` itself is implemented in T014)
- [ ] T033 [US2] Implement `saveMany` (batch `PUT /api/adrs`) in `src/infrastructure/storage/FileAdrRepository.ts` and the batch endpoint in `server/index.ts` (depends on T031)
- [ ] T034 [US2] Extend `useAdrMutations` with accept/reject/supersede in `src/ui/hooks/useAdrMutations.ts` (depends on T030, T031)
- [ ] T035 [US2] Add accept/reject actions and the "supersede" creation flow to `src/ui/components/AdrDetail.tsx` and `src/ui/components/AdrForm.tsx` (depends on T034)

**Checkpoint**: US1 y US2 funcionan de forma independiente.

---

## Phase 5: User Story 3 - Consultar, filtrar, editar y eliminar (Priority: P2)

**Goal**: Listar y filtrar por estado y ámbito; editar decisiones `proposed`; eliminar solo
`proposed`/`rejected`, rechazando el borrado de historial.

**Independent Test**: Crear decisiones con distintos estados/ámbitos, aplicar un filtro y ver
solo las coincidentes; editar una `proposed`; intentar borrar una `accepted` → rechazado.

### Tests for User Story 3 (application layer)

- [X] T036 [P] [US3] Write failing tests for `ListAdrs` (filter status/scope, AND semantics) in `tests/application/ListAdrs.test.ts` _(done early — needed by US1 list view)_
- [ ] T037 [P] [US3] Write failing tests for `EditAdr` (only when proposed, FrozenContentError otherwise) in `tests/application/EditAdr.test.ts`
- [ ] T038 [P] [US3] Write failing tests for `DeleteAdr` (only proposed/rejected, NotDeletableError otherwise) in `tests/application/DeleteAdr.test.ts`

### Implementation for User Story 3

- [X] T039 [P] [US3] Implement `ListAdrs` use case in `src/application/use-cases/ListAdrs.ts` _(done early — needed by US1 list view)_
- [ ] T040 [P] [US3] Implement `EditAdr` use case in `src/application/use-cases/EditAdr.ts`
- [ ] T041 [P] [US3] Implement `DeleteAdr` use case in `src/application/use-cases/DeleteAdr.ts`
- [ ] T042 [P] [US3] Implement `filtersStore` (Zustand: active status/scope filters) in `src/ui/state/filtersStore.ts`
- [ ] T043 [US3] Extend `useAdrs` with filter params and `useAdrMutations` with edit/delete in `src/ui/hooks/useAdrs.ts` and `src/ui/hooks/useAdrMutations.ts` (depends on T039, T040, T041)
- [ ] T044 [US3] Add filter controls to `AdrList` and edit/delete actions to `AdrDetail` in `src/ui/components/AdrList.tsx` and `src/ui/components/AdrDetail.tsx` (depends on T042, T043)

**Checkpoint**: Las tres historias funcionan de forma independiente.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Calidad, documentación y verificación final

- [ ] T045 [P] Verify `domain/` + `application/` coverage > 90% via `pnpm test:coverage` (constitution Principle V)
- [ ] T046 [P] Write hand-authored ADRs in `docs/adr/` (why Vite not Next, why files not localStorage, why two adapters behind the AI port)
- [ ] T047 [P] Write `README.md` (English): thesis + layer diagram + getting started + "Development methodology (SDD)" section
- [ ] T048 Run the manual verification flows from `quickstart.md` (8 flujos) end-to-end
- [ ] T049 [P] Final lint/format pass and remove any dead scaffolding

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **User Stories (Phase 3–5)**: All depend on Foundational
  - US1 (P1) and US2 (P1) and US3 (P2) can each start once Foundational is done
  - US2 reuses the create flow built in US1 (the "supersede" flow creates a new decision); if
    built in parallel, coordinate on `AdrForm.tsx` / `useAdrMutations.ts`
  - US3 extends the same hooks/components; coordinate on shared UI files
- **Polish (Phase 6)**: Depends on the desired user stories being complete

### Within Each User Story

- Application tests (TDD) are written FIRST and must FAIL before implementing the use case
- Domain entity (Phase 2) before use cases
- Use cases before hooks; hooks before components
- Adapters implement the port without changing domain/application

### Parallel Opportunities

- Setup: T002, T003, T004, T005, T006 in parallel after T001
- Foundational: T007/T008 (tests) in parallel; T009/T010 in parallel; T011 then T012
- US1 tests T016/T017 in parallel; use cases T018/T019 in parallel
- US3 use cases T039/T040/T041 and store T042 in parallel
- Different user stories can be staffed in parallel after Foundational (watch shared UI files)

---

## Parallel Example: Foundational domain

```bash
# Write the failing domain tests together:
Task: "Unit tests for AdrStatus transitions in tests/domain/AdrStatus.test.ts"
Task: "Unit tests for Adr entity behavior in tests/domain/Adr.test.ts"

# Then the leaf domain pieces together:
Task: "Create AdrId value object in src/domain/adr/AdrId.ts"
Task: "Create domain errors in src/domain/adr/errors.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1: Setup
2. Phase 2: Foundational (CRITICAL — blocks all stories)
3. Phase 3: User Story 1 (create/get + real `.md` persistence)
4. **STOP and VALIDATE**: run US1 independent test (create → reload → still there)
5. Demo-able MVP

### Incremental Delivery

1. Setup + Foundational → core ready
2. US1 → test → demo (MVP: registrar y consultar decisiones)
3. US2 → test → demo (ciclo de vida + reemplazo en dos pasos)
4. US3 → test → demo (filtrado, edición, borrado)
5. Polish (coverage, ADRs a mano, README, verificación)

---

## Notes

- [P] = different files, no dependencies on incomplete tasks
- `domain/` and `application/` carry tests (constitution); `ui/` does NOT in v1
- Adapters are interchangeable: tests use `InMemoryAdrRepository`, the app uses `FileAdrRepository`
- Verify each TDD test fails before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate a story independently
