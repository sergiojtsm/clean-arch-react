# Implementation Plan: ADR Management

**Branch**: `001-adr-management` | **Date**: 2026-06-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-adr-management/spec.md`

## Summary

Registro y gestión del ciclo de vida de Architecture Decision Records (ADRs): crear,
consultar, listar/filtrar, editar y eliminar decisiones, con una máquina de estados
(`proposed → accepted/rejected`, `accepted → superseded`) y reemplazo en dos pasos. El núcleo
de negocio (entidad `Adr`, máquina de estados y reglas de transición) vive en un **dominio
puro** sin dependencias de React, red ni librerías externas. La persistencia se expone tras un
**puerto** `AdrRepository` con dos adaptadores intercambiables: `InMemoryAdrRepository` (tests
y arranque sin backend) y `FileAdrRepository` (HTTP contra un servidor Express mínimo que
lee/escribe ficheros `.md`). La UI React consume los casos de uso a través de hooks.

## Technical Context

**Language/Version**: TypeScript 5+ (`strict: true`)

**Primary Dependencies**: React 18 + Vite (ui); TanStack Query / React Query (caché de server
state); Zustand (estado UI); Zod (validación en frontera); Express mínimo (server adaptador de
ficheros `.md`)

**Storage**: Ficheros Markdown (`.md`) en disco, accedidos mediante el servidor Express. En
tests, repositorio en memoria.

**Testing**: Vitest sobre `domain/` y `application/` (alta cobertura, objetivo >90%). SIN tests
de UI en esta versión (decisión de la constitution).

**Target Platform**: App web ejecutable en local (navegador) + proceso Node para el servidor de
ficheros. No desplegado.

**Project Type**: Web (frontend SPA + backend mínimo de ficheros). Estructura por capas Clean
Architecture.

**Performance Goals**: No críticas (un solo usuario, local). Objetivo cualitativo: operaciones
percibidas como instantáneas.

**Constraints**: `domain/` y `application/` NO importan React, red ni paquetes externos. Todo
acceso externo tras un puerto. Adaptadores intercambiables sin tocar capas internas.

**Scale/Scope**: Decenas–cientos de ADRs, un único usuario. 1 entidad de dominio principal
(`Adr`) y ~7 casos de uso.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumplimiento en este plan |
|-----------|---------------------------|
| I. Arquitectura en Capas | `domain / application / infrastructure / ui` separados; `server/` es solo adaptador de ficheros. ✅ |
| II. Regla de Dependencia | `domain` y `application` sin imports de React/red/Zod/externos. Dependencias solo hacia dentro. ✅ |
| III. Puertos y Adaptadores | Puerto `AdrRepository` (por intención) en `application/ports`; adaptadores `InMemoryAdrRepository` / `FileAdrRepository` (por implementación) en `infrastructure`. Intercambiables. ✅ |
| IV. Contratos de Tipos y Validación en Frontera | TS `strict`; tipos del dominio como fuente de verdad; Zod solo en `infrastructure` (respuestas HTTP) y `ui` (formularios). Dominio sin Zod. ✅ |
| V. Estrategia de Tests | Vitest en `domain`/`application` con alta cobertura; tests de casos de uso mockean el puerto, no la implementación; sin tests de UI en v1. ✅ |

**Resultado del gate (inicial y post-diseño)**: PASS. Sin violaciones → la tabla de Complexity
Tracking queda vacía.

## Project Structure

### Documentation (this feature)

```text
specs/001-adr-management/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── adr-repository.port.md
│   ├── use-cases.md
│   └── storage-http-api.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
src/
├── domain/
│   └── adr/
│       ├── Adr.ts               # Entidad ADR (datos + comportamiento de transición)
│       ├── AdrStatus.ts         # Estados y tabla de transiciones válidas
│       ├── AdrId.ts             # Identificador (value object)
│       └── errors.ts            # Errores de dominio (InvalidTransitionError, ...)
├── application/
│   ├── ports/
│   │   └── AdrRepository.ts     # PUERTO (interface) — por intención
│   └── use-cases/
│       ├── CreateAdr.ts
│       ├── GetAdr.ts
│       ├── ListAdrs.ts          # incluye filtrado por estado y ámbito
│       ├── EditAdr.ts
│       ├── DeleteAdr.ts
│       ├── AcceptDecision.ts    # proposed → accepted (y supersede en 2 pasos)
│       └── RejectDecision.ts    # proposed → rejected
├── infrastructure/
│   └── storage/
│       ├── InMemoryAdrRepository.ts   # ADAPTADOR — por implementación
│       ├── FileAdrRepository.ts       # ADAPTADOR — HTTP contra server Express
│       └── schemas/
│           └── adrSchema.ts           # Zod: validación de payloads HTTP
└── ui/
    ├── hooks/
    │   ├── useAdrs.ts           # React Query: lista/detalle (puerto hacia React)
    │   └── useAdrMutations.ts   # React Query: crear/editar/transicionar/borrar
    ├── state/
    │   └── filtersStore.ts      # Zustand: estado de filtros de UI
    ├── components/
    │   ├── AdrList.tsx
    │   ├── AdrDetail.tsx
    │   └── AdrForm.tsx
    └── schemas/
        └── adrFormSchema.ts     # Zod: validación de formularios

server/
└── index.ts                     # Express mínimo: GET/POST/PUT/DELETE sobre ficheros .md

tests/
├── domain/                      # Vitest: entidad y máquina de estados (puro)
└── application/                 # Vitest: casos de uso con InMemoryAdrRepository
```

**Structure Decision**: Estructura por capas Clean Architecture (web con backend mínimo). Los
**puertos** se ubican en `application/ports/` porque son contratos que consumen los casos de
uso; la entidad y sus reglas de transición permanecen en `domain/` sin dependencias. El
`server/` no es un proyecto aparte: es el lado servidor del adaptador de ficheros. Los tests
viven en `tests/domain` y `tests/application`, alineados con los principios IV y V de la
constitution.

## Complexity Tracking

> No aplica. El Constitution Check pasa sin violaciones; no se introducen abstracciones que
> requieran justificación más allá de las exigidas por la propia constitution (capas y puertos).
