# Feature Specification: ADR Management

**Feature Branch**: `001-adr-management`

**Created**: 2026-06-01

**Status**: Draft

**Input**: User description: "Gestión de Architecture Decision Records (ADRs). El usuario
crea, consulta, edita y elimina decisiones técnicas. Cada decisión tiene un título, un
contexto, la decisión tomada, y un ámbito/módulo al que aplica. Estados: proposed →
accepted/rejected; una accepted puede ser superseded por otra. Transiciones válidas,
referencia a la decisión que reemplaza, listado y filtrado por estado y ámbito. Alcance
v1: solo ciclo de vida y CRUD; detección de conflictos fuera de esta feature."

## Clarifications

### Session 2026-06-01

- Q: Cuando una nueva decisión reemplaza a una `accepted`, ¿en qué estado queda la nueva
  decisión? → A: Reemplazo en dos pasos: la nueva decisión se crea como `proposed`; solo al
  aceptarla (indicando a quién reemplaza) la anterior pasa a `superseded` y la nueva queda
  `accepted`. Una `superseded` siempre apunta a una decisión `accepted`.
- Q: ¿Qué decisiones se pueden eliminar y cómo se evita la referencia colgante? → A: Solo se
  pueden eliminar decisiones en estado `proposed` o `rejected`. Las `accepted` y `superseded`
  son historial inmutable y no se eliminan; así nunca existe una referencia colgante.
- Q: ¿En qué estados es editable el contenido de una decisión? → A: Solo las decisiones en
  estado `proposed` son editables. Una vez `accepted`, `rejected` o `superseded`, el contenido
  queda congelado (inmutable).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar una decisión técnica (Priority: P1)

Como persona del equipo técnico, quiero registrar una decisión de arquitectura con su
contexto y el ámbito al que aplica, para que el razonamiento detrás de la decisión quede
documentado y consultable.

**Why this priority**: Sin la capacidad de crear y consultar decisiones no existe producto.
Es el mínimo absoluto que entrega valor: un registro persistente de decisiones técnicas.

**Independent Test**: Se puede probar de forma completa creando una decisión con sus datos,
recargando, y verificando que la decisión aparece en el listado con la información
introducida y en estado inicial "proposed".

**Acceptance Scenarios**:

1. **Given** que no existe ninguna decisión, **When** creo una decisión con título, contexto,
   texto de la decisión y ámbito, **Then** la decisión se guarda en estado "proposed" y
   aparece en el listado.
2. **Given** una decisión existente, **When** abro su detalle, **Then** veo todos sus campos
   y su estado actual.
3. **Given** que intento crear una decisión sin título o sin ámbito, **When** confirmo la
   creación, **Then** el sistema rechaza la operación e indica qué campo falta.

---

### User Story 2 - Gestionar el ciclo de vida de una decisión (Priority: P1)

Como persona del equipo técnico, quiero cambiar el estado de una decisión a lo largo de su
ciclo de vida (proponer, aceptar, rechazar, reemplazar), para que el listado refleje qué
decisiones están vigentes y cuáles han quedado obsoletas.

**Why this priority**: El ciclo de estados es lo que diferencia un ADR Tracker de un simple
bloc de notas; es la regla de negocio central y la razón de ser del dominio.

**Independent Test**: Se puede probar aceptando una decisión "proposed" y verificando que
queda "accepted"; e intentando una transición inválida y verificando que se rechaza.

**Acceptance Scenarios**:

1. **Given** una decisión en estado "proposed", **When** la acepto, **Then** pasa a estado
   "accepted".
2. **Given** una decisión en estado "proposed", **When** la rechazo, **Then** pasa a estado
   "rejected".
3. **Given** una decisión "accepted" y una nueva decisión "proposed" marcada para
   reemplazarla, **When** acepto la nueva decisión, **Then** la nueva queda "accepted", la
   anterior pasa a "superseded" y guarda una referencia explícita a la decisión que la
   reemplazó.
4. **Given** una decisión en estado "rejected", **When** intento marcarla como "superseded"
   directamente, **Then** el sistema rechaza la transición e informa de que no es válida.
5. **Given** una decisión en estado "superseded", **When** consulto su detalle, **Then** veo
   la referencia a la decisión que la sustituyó.

---

### User Story 3 - Consultar, filtrar, editar y eliminar decisiones (Priority: P2)

Como persona del equipo técnico, quiero listar todas las decisiones y filtrarlas por estado
y por ámbito, además de editar o eliminar las que ya no aplican, para encontrar rápidamente
las decisiones relevantes y mantener el registro limpio.

**Why this priority**: Aporta usabilidad y mantenimiento sobre el núcleo, pero el producto ya
entrega valor sin filtrado avanzado ni borrado. Por eso va después de P1.

**Independent Test**: Se puede probar creando varias decisiones con distintos estados y
ámbitos, aplicando un filtro, y verificando que solo aparecen las que coinciden.

**Acceptance Scenarios**:

1. **Given** varias decisiones con distintos estados, **When** filtro por estado "accepted",
   **Then** solo veo las decisiones en estado "accepted".
2. **Given** varias decisiones con distintos ámbitos, **When** filtro por un ámbito concreto,
   **Then** solo veo las decisiones de ese ámbito.
3. **Given** una decisión en estado "proposed", **When** edito su contexto o el texto de la
   decisión, **Then** los cambios se guardan y se reflejan en el detalle.
4. **Given** una decisión en estado "proposed" o "rejected", **When** la elimino y confirmo,
   **Then** desaparece del listado.
5. **Given** una decisión en estado "accepted" o "superseded", **When** intento eliminarla,
   **Then** el sistema rechaza la operación e informa de que es historial no eliminable.

---

### Edge Cases

- ¿Qué ocurre cuando una decisión intenta reemplazar a otra que no está en estado "accepted"
  (p. ej. una "proposed" o ya "superseded")? El sistema debe rechazar el reemplazo.
- ¿Qué ocurre si se intenta reemplazar una decisión con otra que la referencie a sí misma?
  El sistema debe rechazar la operación.
- ¿Qué ocurre al intentar editar una decisión que no está "proposed" (p. ej. "accepted" o
  "superseded")? El sistema rechaza la edición: su contenido queda congelado y permanece
  consultable como historial.
- ¿Qué ocurre si dos decisiones comparten el mismo ámbito y ambas llegan a "accepted"? En esta
  feature se permite (la detección de contradicciones es una feature separada).
- ¿Qué ocurre al intentar eliminar una decisión "accepted" o "superseded"? El sistema lo
  rechaza: solo son eliminables las decisiones "proposed" o "rejected". Al no poder borrarse
  una decisión "accepted", nunca existe una referencia colgante desde una "superseded".

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST permitir crear una decisión con título, contexto, texto de la
  decisión y ámbito/módulo.
- **FR-002**: El sistema MUST asignar el estado "proposed" a toda decisión recién creada.
- **FR-003**: El sistema MUST rechazar la creación de una decisión sin título o sin ámbito,
  indicando el campo que falta.
- **FR-004**: El sistema MUST permitir consultar el detalle de una decisión con todos sus
  campos y su estado actual.
- **FR-005**: El sistema MUST permitir listar todas las decisiones.
- **FR-006**: Los usuarios MUST poder filtrar el listado por estado y por ámbito/módulo.
- **FR-007**: El sistema MUST permitir editar el título, el contexto, el texto de la decisión
  y el ámbito únicamente cuando la decisión esté en estado "proposed". El sistema MUST rechazar
  la edición de contenido de decisiones en estado "accepted", "rejected" o "superseded".
- **FR-008**: El sistema MUST permitir eliminar, con confirmación previa, únicamente las
  decisiones en estado "proposed" o "rejected". El sistema MUST rechazar la eliminación de
  decisiones en estado "accepted" o "superseded" (son historial).
- **FR-009**: El sistema MUST soportar los estados: "proposed", "accepted", "rejected" y
  "superseded".
- **FR-010**: El sistema MUST permitir únicamente transiciones de estado válidas:
  proposed → accepted, proposed → rejected, accepted → superseded.
- **FR-011**: El sistema MUST rechazar cualquier transición de estado no válida e informar al
  usuario del motivo.
- **FR-012**: El sistema MUST permitir que una decisión "accepted" sea reemplazada en dos
  pasos: (1) se crea una nueva decisión en estado "proposed" marcada para reemplazar a la
  anterior; (2) al aceptarse la nueva decisión, esta pasa a "accepted" y la anterior pasa a
  "superseded" en la misma operación.
- **FR-013**: Una decisión en estado "superseded" MUST conservar una referencia explícita a la
  decisión que la reemplazó, y dicha decisión reemplazante MUST estar en estado "accepted".
- **FR-014**: El sistema MUST rechazar el reemplazo cuando la decisión a reemplazar no esté en
  estado "accepted" en el momento de aceptar la decisión reemplazante.
- **FR-015**: El sistema MUST persistir las decisiones de forma que sobrevivan al reinicio de
  la aplicación.

### Key Entities *(include if feature involves data)*

- **Decisión (ADR)**: Representa una decisión de arquitectura. Atributos: identificador,
  título, contexto, texto de la decisión, ámbito/módulo, estado, y (si aplica) referencia a la
  decisión que la reemplazó. Marca de tiempo de creación/actualización.
- **Estado**: Conjunto cerrado de valores posibles del ciclo de vida ("proposed", "accepted",
  "rejected", "superseded") y las transiciones permitidas entre ellos.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Una persona puede registrar una nueva decisión completa en menos de 1 minuto.
- **SC-002**: El 100% de las transiciones de estado inválidas son rechazadas con un mensaje
  que indica el motivo.
- **SC-003**: Toda decisión "superseded" muestra, sin pasos adicionales, qué decisión la
  reemplazó.
- **SC-004**: Una persona puede localizar las decisiones de un ámbito concreto aplicando un
  único filtro.
- **SC-005**: Las decisiones creadas persisten tras reiniciar la aplicación en el 100% de los
  casos.

## Assumptions

- Aplicación de un solo usuario, en local; no hay autenticación, roles ni concurrencia entre
  usuarios en v1.
- El ámbito/módulo es un texto libre introducido por el usuario; no existe un catálogo cerrado
  de ámbitos en v1.
- La detección automática de contradicciones entre decisiones del mismo ámbito está FUERA del
  alcance de esta feature (se aborda en la feature de detección de conflictos).
- El contenido de una decisión solo es editable mientras está en estado "proposed"; una vez
  "accepted", "rejected" o "superseded" queda congelado y consultable como historial, y no
  puede volver a un estado anterior (ver Clarifications).
- Las decisiones "accepted" y "superseded" constituyen historial inmutable y no son
  eliminables; solo se pueden borrar decisiones en estado "proposed" o "rejected" (ver
  Clarifications).
- No hay requisitos de internacionalización en v1; el idioma de la interfaz puede ser único.
