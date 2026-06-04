# Phase 0 Research: ADR Management

**Feature**: 001-adr-management | **Date**: 2026-06-01

El Technical Context no contiene marcadores `NEEDS CLARIFICATION` (el stack lo fija la
constitution y el brief; las ambigüedades funcionales se resolvieron en `/speckit-clarify`).
Esta investigación consolida las decisiones de diseño que afectan a la arquitectura.

---

## D1 — Ubicación del puerto `AdrRepository`

- **Decision**: El puerto se define en `application/ports/AdrRepository.ts`.
- **Rationale**: Los casos de uso son los consumidores del repositorio; el puerto expresa lo
  que la aplicación necesita ("guardar y recuperar ADRs"), no una regla de negocio del dominio.
  El dominio (`Adr`, `AdrStatus`) queda libre de cualquier noción de persistencia. Cumple los
  principios I–III de la constitution.
- **Alternatives considered**:
  - *Puerto en `domain/`* (estilo DDD clásico): válido por la constitution, pero acopla el
    dominio a la idea de repositorio. Rechazado para mantener el dominio mínimo y puro.

## D2 — Reemplazo en dos pasos (supersede)

- **Decision**: No existe un caso de uso `SupersedeDecision` independiente. El reemplazo se
  modela como un atributo `supersedes` en la decisión reemplazante (fijado al crearla en
  `proposed`) y se materializa dentro de `AcceptDecision`: al aceptar una decisión que tiene
  `supersedes`, se valida que el objetivo esté `accepted`, se marca el objetivo como
  `superseded` con `supersededBy`, y la nueva queda `accepted` — todo en una transacción del
  caso de uso.
- **Rationale**: Refleja literalmente la clarificación Q1 (dos pasos; la `superseded` siempre
  apunta a una `accepted`). Concentra la regla en un único punto, fácil de testear.
- **Alternatives considered**:
  - *Caso de uso `SupersedeDecision` que acepta y reemplaza por separado*: duplicaría la lógica
    de aceptación. Rechazado por DRY y por el riesgo de estados intermedios inconsistentes.

## D3 — Máquina de estados como función pura del dominio

- **Decision**: `AdrStatus.ts` declara los estados y una tabla `ALLOWED_TRANSITIONS`; la
  entidad `Adr` expone métodos puros (`accept()`, `reject()`, `markSuperseded(byId)`) que
  devuelven una nueva instancia o lanzan `InvalidTransitionError`. Inmutabilidad preferida.
- **Rationale**: Mantiene toda la lógica de transición en el dominio, testeable sin React ni
  repositorio (principio V). Los errores de dominio son tipados y traducibles a mensajes de UI.
- **Alternatives considered**:
  - *Validar transiciones en los casos de uso*: filtraría reglas de negocio fuera del dominio,
    violando el principio III (pureza de componentes/capas). Rechazado.

## D4 — Persistencia: ficheros `.md` vía servidor Express

- **Decision**: `FileAdrRepository` (en `infrastructure`) hace peticiones HTTP a un servidor
  Express (`server/`) cuyo único cometido es leer/escribir un fichero `.md` por ADR. El parseo
  y serialización Markdown ↔ datos vive en el servidor o en el adaptador, nunca en el dominio.
- **Rationale**: El navegador no puede escribir el sistema de ficheros directamente; el server
  mínimo cumple ese rol. Encaja con el entregable del brief (ADRs como `.md` versionables) y
  demuestra que el puerto es agnóstico al medio de persistencia.
- **Alternatives considered**:
  - *localStorage*: descartado en el brief (se quiere demostrar ficheros reales y un adaptador
    HTTP). Se documentará el porqué en un ADR a mano.
  - *IndexedDB*: innecesariamente complejo para un único usuario local.

## D5 — Doble adaptador: InMemory + File

- **Decision**: `InMemoryAdrRepository` implementa el mismo puerto y se usa en tests de
  `application` y como arranque sin backend. `FileAdrRepository` se usa en la app real.
- **Rationale**: Demuestra la intercambiabilidad de adaptadores (principio III) y permite
  testear los casos de uso sin red ni ficheros, con alta cobertura (principio V).
- **Alternatives considered**: Un solo adaptador con flag de modo — rechazado por mezclar
  responsabilidades y dificultar los tests.

## D6 — Validación con Zod solo en frontera

- **Decision**: Zod valida (a) las respuestas HTTP en `FileAdrRepository` antes de mapearlas a
  tipos de dominio, y (b) los formularios en `ui`. El dominio usa solo tipos TS nativos.
- **Rationale**: Cumple el principio IV: la confianza se establece en la frontera; el núcleo
  asume datos ya válidos. Evita acoplar el dominio a Zod.
- **Alternatives considered**: Validar dentro del dominio con Zod — viola el principio II
  (dominio sin librerías externas). Rechazado.

## D7 — React Query y Zustand como adaptadores hacia la UI

- **Decision**: React Query gestiona server state (consultas/mutaciones que invocan casos de
  uso vía los adaptadores); Zustand gestiona estado puramente visual (filtros activos). Los
  hooks (`useAdrs`, `useAdrMutations`) son el "puerto hacia React".
- **Rationale**: Separa server state de client state; mantiene los componentes presentacionales
  (principio III de la constitution). Ninguna de las dos librerías se filtra al dominio.
- **Alternatives considered**: Estado global único (Redux) — sobredimensionado para el alcance.

---

**Resultado**: Sin `NEEDS CLARIFICATION` pendientes. Diseño listo para Phase 1.
