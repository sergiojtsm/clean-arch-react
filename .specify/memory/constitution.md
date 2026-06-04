<!--
SYNC IMPACT REPORT
==================
Version change: 1.0.0 → 1.1.0 (2026-06-03)
  - MINOR: ampliada la guía de "Flujo de Desarrollo" con la subsección "Cadencia de commits"
    (un commit por artefacto SDD / por fase, aprobación humana en checkpoint, squash al cerrar).
  - Sin cambios en principios. Templates SDD sin cambios.

Version change previa: (template) → 1.0.0 (ratificación inicial)

Principios modificados:
  [PRINCIPLE_1_NAME] → I. Arquitectura en Capas
  [PRINCIPLE_2_NAME] → II. Regla de Dependencia
  [PRINCIPLE_3_NAME] → III. Puertos y Adaptadores
  [PRINCIPLE_4_NAME] → IV. Contratos de Tipos y Validación en Frontera
  [PRINCIPLE_5_NAME] → V. Estrategia de Tests
  [SECTION_2_NAME]   → Stack Tecnológico
  [SECTION_3_NAME]   → Flujo de Desarrollo

Secciones añadidas: Core Principles (5), Stack Tecnológico, Flujo de Desarrollo, Governance
Secciones eliminadas: Ninguna

Templates auditados:
  ✅ .specify/templates/plan-template.md — "Constitution Check" es dinámico por feature; sin cambio estructural
  ✅ .specify/templates/spec-template.md — Compatible; sin cambio necesario
  ✅ .specify/templates/tasks-template.md — Compatible; sin cambio necesario

TODOs diferidos:
  - Tests de UI explícitamente excluidos en v1.0.0.
    DEBE revisarse antes de llevar el proyecto a producción.
-->

# Clean Arch React — Constitución

## Core Principles

### I. Arquitectura en Capas

El código fuente DEBE organizarse en cuatro capas concéntricas:

- **domain** — Entidades, lógica de negocio pura y puertos (interfaces). Cero dependencias externas.
- **application** — Casos de uso que orquestan el dominio. Define los contratos de los puertos
  pero no los implementa.
- **infrastructure** — Implementaciones de puertos: HTTP, almacenamiento, servicios de terceros.
- **ui** — Componentes React, vistas, estado visual.

Las capas internas no conocen la existencia de las capas externas. Cada capa tiene
una responsabilidad única y claramente definida.

### II. Regla de Dependencia (NO NEGOCIABLE)

Las dependencias SOLO apuntan hacia dentro: `ui → infrastructure → application → domain`.

- Las capas **domain** y **application** NO DEBEN importar React, librerías de red,
  almacenamiento ni ningún paquete externo.
- Toda librería que toque red, DOM o estado global DEBE residir exclusivamente
  en **infrastructure** o **ui**.
- Una violación de esta regla es un defecto bloqueante que DEBE corregirse antes de fusionar.

### III. Puertos y Adaptadores

Todo acceso externo DEBE estar detrás de un puerto. Los adaptadores DEBEN ser intercambiables.

- **Puertos**: interfaces TypeScript definidas en **domain** o **application**, nombradas
  por intención (e.g., `UserRepository`, `AuthService`, `TokenStorage`).
- **Adaptadores**: implementaciones concretas en **infrastructure**, nombradas por implementación
  (e.g., `HttpUserRepository`, `LocalStorageTokenStorage`).
- React Query actúa como adaptador de caché/sincronización; Zustand como adaptador de estado
  global de UI. Ninguno DEBE filtrarse al dominio ni a los casos de uso.
- Sustituir un adaptador NO DEBE requerir cambios en **domain** ni **application**.

### IV. Contratos de Tipos y Validación en Frontera

TypeScript en modo `strict` es OBLIGATORIO en todo el proyecto.

- Los tipos del dominio son la fuente de verdad; se definen en la capa **domain**.
- Zod DEBE usarse para validar datos en las fronteras de entrada: respuestas de API,
  formularios y variables de entorno.
- `any` está prohibido sin un comentario de justificación inline.
- Los esquemas Zod residen en **infrastructure** (respuestas de red) o **ui** (formularios).
  El dominio SOLO usa tipos TypeScript nativos; NUNCA importa Zod.

### V. Estrategia de Tests

Vitest es el runner estándar.

- Las capas **domain** y **application** DEBEN mantener alta cobertura de tests unitarios
  (objetivo: >90 %).
- Los tests del dominio DEBEN ser puramente funcionales: sin mocks del DOM, sin React, sin red.
- Los tests de casos de uso mockean los puertos (interfaces), nunca las implementaciones concretas.
- Los tests de la capa **ui** están EXCLUIDOS en esta versión.
  Esta decisión DEBE revisarse antes de llevar el proyecto a producción.

## Stack Tecnológico

| Rol | Tecnología | Capa |
|-----|-----------|------|
| Lenguaje | TypeScript 5+ (`strict: true`) | Todas |
| UI Framework | React 18+ | ui |
| Build Tool | Vite | — |
| Fetching / Caché | React Query (TanStack Query) | infrastructure / ui |
| Estado global UI | Zustand | ui |
| Validación en frontera | Zod | infrastructure / ui |
| Testing | Vitest | — |

React Query y Zustand pertenecen a **infrastructure** / **ui**.
La capa **domain** NUNCA importa estas librerías.

## Flujo de Desarrollo

Las funcionalidades siguen el ciclo Spec Kit:

1. **Specify** (`/speckit-specify`) — Capturar historias de usuario y criterios de aceptación.
2. **Clarify** (`/speckit-clarify`) — Resolver ambigüedades antes de diseñar.
3. **Plan** (`/speckit-plan`) — Arquitectura, modelo de datos y contratos de puertos.
4. **Tasks** (`/speckit-tasks`) — Lista de tareas ordenada por dependencias.
5. **Implement** (`/speckit-implement`) — Ejecutar tareas; ciclo TDD en domain/application.
6. **Review** — El PR incluye una sección "Constitution Check" que confirma cumplimiento
   o documenta excepciones justificadas en la tabla de Complejidad.
7. **Merge** — Squash merge a `main`; rama de feature eliminada tras el merge.

Todo el trabajo DEBE realizarse en ramas de feature.
Los commits directos a `main` están prohibidos.

### Cadencia de commits

- Una rama por feature (la crea `speckit.git.feature`). Sin commits directos a `main`.
- Se crea **un commit por artefacto SDD** (`spec`, `plan`, `tasks`) y **un commit por fase de
  implementación** (Setup, Foundational, y cada User Story). Granularidad por-tarea NO; el
  límite es el artefacto o la fase.
- Los commits los realiza el agente **en el checkpoint de cada fase, con la aprobación
  explícita de la persona** (no hay auto-commit silencioso). El auto-commit de
  `.specify/extensions/git/git-config.yml` permanece desactivado por defecto; activarlo es una
  decisión consciente, no el modo por defecto.
- Mensajes de commit con prefijo convencional (`feat`, `docs`, `chore`, `test`, `refactor`) y
  alcance por capa cuando aplique (p. ej. `feat(domain): ...`).
- Al cerrar la feature: **squash merge** a `main` y borrado de la rama.

## Governance

Esta constitución tiene precedencia sobre cualquier otra práctica en el proyecto.
Cuando un principio entre en conflicto con un default de librería o un hábito del equipo,
la constitución prevalece salvo que se ratifique una enmienda.

**Procedimiento de enmienda**:

1. Abrir un PR con la propuesta y su justificación.
2. Incrementar la versión según semver:
   - MAJOR: eliminación o redefinición incompatible de un principio.
   - MINOR: nuevo principio o sección añadida.
   - PATCH: clarificación o corrección de redacción.
3. Actualizar `LAST_AMENDED_DATE` y regenerar el Sync Impact Report.
4. Al menos un revisor DEBE aprobar explícitamente el cambio de gobernanza.

**Cumplimiento**: Todos los revisores de PR DEBEN verificar el gate "Constitution Check"
en `plan.md` antes de aprobar. Las violaciones DEBEN resolverse o documentarse
en la tabla de Complejidad con justificación.

**Versión**: 1.1.0 | **Ratificada**: 2026-06-01 | **Última modificación**: 2026-06-03
