# Architecture Guide

> This is not an ADR. It is a companion document to [ADR-001](adr/ADR-001-clean-architecture-ports-and-adapters.md) that explains the architecture through concrete examples from this project.

---

## Where does each piece of logic live?

When you receive a requirement, ask these questions in order:

| Question | If yes → lives in |
|---|---|
| Is it a business rule? ("an accepted ADR cannot be edited") | `domain/` |
| Is it orchestration between rules? ("accept this ADR and mark the previous one as superseded") | `application/` |
| Is it access to something external? (files, network, time, IDs) | `infrastructure/` |
| Is it presentation or user interaction? | `ui/` |

---

## The four layers with real examples

### `domain/` — Pure business rules

No React. No network. No libraries. Plain TypeScript.

```ts
// src/domain/adr/Adr.ts
export function accept(adr: Adr, now: Date): AcceptedAdr {
  assertTransition(adr.status, AdrStatusValue.ACCEPTED);
  return { ...baseOf(adr), status: AdrStatusValue.ACCEPTED, updatedAt: now };
}
```

You can test this without starting anything:

```ts
// tests/domain/Adr.test.ts
const adr = Adr.create({ title: 'Use PostgreSQL', scope: 'infrastructure' });
const accepted = accept(adr, new Date());
expect(accepted.status).toBe(AdrStatusValue.ACCEPTED);
// ✅ no React, no server, no database
```

If the validation logic lived inside a React component or a `useEffect`, you would need to mount the component, simulate clicks, mock the network — all of that just to test a business rule.

### `application/` — Orchestration between rules

Use cases coordinate the domain and declare what they need via ports (interfaces). They never implement those interfaces.

```ts
// src/application/use-cases/AcceptDecision.ts
export class AcceptDecision {
  constructor(private readonly deps: AcceptDecisionDeps) {}

  async execute(id: string): Promise<Adr> {
    const existing = await this.deps.repository.getById(adrId(id)); // port
    const accepted = accept(existing, this.deps.clock());            // domain rule
    await this.deps.repository.save(accepted);                       // port
    return accepted;
  }
}
```

The use case does not know whether the repository stores data in memory, in files, or in a database. That decision belongs to the outer layers.

### `infrastructure/` — Adapters for external concerns

Implements the ports declared in `application/`. Swapping an adapter requires zero changes to `domain/` or `application/`.

```ts
// In tests — uses in-memory adapter:
const repo = new InMemoryAdrRepository();
const useCase = new AcceptDecision({ repository: repo, clock: () => new Date() });

// In production — uses file adapter:
const repo = new FileAdrRepository();
const useCase = new AcceptDecision({ repository: repo, clock: () => new Date() });
```

The use case is identical in both cases. If you add a `PostgresAdrRepository` tomorrow, nothing else changes.

### `ui/` — Presentation and user interaction

React components, hooks, Zustand store. The outermost layer. It calls use cases for behaviour; it may import domain types (`Adr`, `AdrStatus`) for typing props and hook signatures, but never invokes domain functions directly.

```ts
// src/ui/hooks/useAdrMutations.ts
export function useAcceptAdr() {
  return useMutation({
    mutationFn: (id: string) => acceptDecision.execute(id), // use case
  });
}
```

---

## Consequences with examples

### What you gain

**Domain testable in isolation.** 65 tests run in ~27ms with no server or browser required. Every domain rule is a pure function — you assert inputs and outputs, nothing to mock.

**Framework-agnostic core.** If React is replaced by Vue or Solid, only `ui/` changes. The domain and use cases are unaware that React exists.

**Storage-agnostic use cases.** `InMemoryAdrRepository` is used in tests; `FileAdrRepository` is used in production. The same use cases work with both because they depend on the port interface, not on a concrete implementation.

### What you pay

**Boilerplate for simple CRUD.** Creating an ADR requires: an entity in `domain/`, a port in `application/ports/`, a use case in `application/use-cases/`, two adapters in `infrastructure/`, a hook in `ui/hooks/`, and a component in `ui/components/`. That is six files for what a plain React app does in one component.

**Navigation cost.** Following a bug from the UI to storage means crossing six files: component → hook → use case → port → adapter → Express server. In a direct app it would be two.

### What simply exists (neutral)

**Path aliases are required.** Because layers cannot import outward, relative paths become unwieldy (`../../../../domain/adr/Adr`). The project configures `@domain`, `@application`, `@infrastructure`, `@ui` aliases in `tsconfig.json` so imports stay readable.

---

## Where the naming comes from

The folder and concept names are not arbitrary. They come from three sources:

| Name in the project | Source |
|---|---|
| `domain/` | *Clean Architecture* — Robert C. Martin (2017), Entities layer |
| `application/` | *Clean Architecture* — Use Cases layer |
| `use-cases/` | *Clean Architecture* — Uncle Bob's exact term |
| `ports/` | *Hexagonal Architecture* — Alistair Cockburn (2005) |
| `infrastructure/` | *Clean Architecture* — Interface Adapters + Frameworks & Drivers |
| `ui/` | Pragmatic rename of Uncle Bob's "Frameworks & Drivers" |
| `schemas/` | Project convention — Zod schemas live here because they validate at the HTTP boundary |
| `storage/` | Project convention — subfolder of `infrastructure/` for repository adapters |
| `AdrRepository` (interface) | *Domain-Driven Design* — Eric Evans (2003), Repository pattern |
| `AdrId` (branded type) | *DDD* — Value Object pattern |

The three foundational texts behind this architecture:
- **"Clean Architecture"** — Robert C. Martin, 2017
- **"Hexagonal Architecture / Ports & Adapters"** — Alistair Cockburn, 2005
- **"Domain-Driven Design"** — Eric Evans, 2003
