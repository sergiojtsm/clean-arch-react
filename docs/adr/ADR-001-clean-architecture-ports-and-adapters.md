# ADR-001: Adopt Clean Architecture with Ports & Adapters

**Status:** Accepted  
**Date:** 2026-06-03  
**Scope:** Architecture (cross-cutting)

## Context

The project is a portfolio piece to demonstrate architectural rigor in frontend development. It needs an architecture that:

- Protects the domain logic from framework churn (React version upgrades, state library swaps).
- Makes the business rules independently testable without React, the DOM, or the network.
- Clearly separates concerns so a reviewer can see _where_ each kind of logic lives.
- Supports interchangeable storage backends (tests vs. production).

Several architectural styles were considered for a single-page React application of this scope (~7 use cases).

## Decision

We adopt **Clean Architecture** (Robert C. Martin) combined with **Ports & Adapters** (Alistair Cockburn), materialised as four concentric layers with a strict Dependency Rule:

```
┌─────────────────────────────────────────────────────────┐
│                         ui                                │
│  React components · hooks (React Query) · Zustand store   │
└───────────────┬───────────────────────────▲─────────────┘
                │ depends on                │ implements
                ▼                            │  (ports)
┌────────────────────────────┐   ┌──────────┴──────────────┐
│       application          │   │      infrastructure      │
│  use cases + PORTS          │◀──│  InMemory / File adapters│
│  (CreateAdr, Accept…)       │   │  Express server · Zod    │
└───────────────┬────────────┘   └─────────────────────────┘
                │ depends on
                ▼
┌────────────────────────────┐
│          domain             │   Adr entity · state machine
│   pure, no dependencies     │   transition rules · errors
└────────────────────────────┘

 domain & application: NO React · NO network · NO Zod.
```

### Layer responsibilities

1. **domain/**: Pure business logic. The `Adr` entity as a discriminated union, `AdrStatus` state machine, `AdrId` branded type, and domain errors. Zero imports from React, Zod, or any library.

2. **application/**: Use case orchestration. Each use case is a class with an `execute` method that takes domain types in and returns domain types out. Defines **ports** (interfaces like `AdrRepository`, `Clock`, `IdGenerator`) that it depends on — but never implements them.

3. **infrastructure/**: Adapter implementations. `InMemoryAdrRepository`, `FileAdrRepository` (HTTP → Express), `systemClock`, `uuidIdGenerator`, and Zod schemas for boundary validation. Implements ports defined in `application/`.

4. **ui/**: React components, hooks, Zustand store, composition root. The outermost layer — it depends on `application/` and `infrastructure/`. It may import domain types for typing (e.g. `Adr`, `AdrStatus` in component props or hook signatures), but never invokes domain functions directly — all behaviour goes through use cases.

### Dependency Rule

Dependencies point **inwards**. Both `ui/` and `infrastructure/` depend on `application/`; `application/` depends on `domain/`; `domain/` depends on nothing. No layer may import from an outer layer. Enforced at compile time by ESLint `no-restricted-imports`.

### Ports & Adapters

Every external concern is behind a **port** (an interface in `application/ports/`). Concrete **adapters** in `infrastructure/` implement those ports. Swapping an adapter requires zero changes to `domain/` or `application/`.

## Consequences

### Positive

- **Domain is testable in isolation**: pure functions, no mocks needed for entity tests, 100% coverage on domain.
- **Framework-agnostic core**: React could be replaced with Solid, Vue, or a CLI without touching domain or application.
- **Storage-agnostic use cases**: the same use cases work with in-memory, file-based, or cloud storage — only the adapter changes.
- **Portfolio clarity**: each layer has a single, obvious responsibility. A reviewer can verify the Dependency Rule by reading imports.

### Negative

- **Boilerplate for simple CRUD**: a trivial "create and list" feature requires a port, two adapters, a use case, and a component.
- **Indirection cost**: navigating from UI to storage requires passing through use cases and ports, which adds files.
- **Overkill for throwaway apps**: this architecture is justified by the portfolio goal; a production-only prototype would not need dual adapters.

### Neutral

- Path aliases (`@domain`, `@application`, `@infrastructure`, `@ui`) are required to keep imports clean and enforce layer separation at the module level.

## Further Reading

For concrete examples of how these layers interact in this codebase — where each kind of logic lives, what you gain and pay in practice, and the origin of the naming conventions — see the [Architecture Guide](../architecture-guide.md).

## Alternatives Considered

- **Feature-based folders** (group by feature, not layer): simpler for small apps but mixes concerns in each folder. Discarded because it makes the Dependency Rule harder to verify and the domain harder to extract.
- **Plain MVC** (React components as "views", no dedicated domain layer): rejects the thesis entirely — the domain would be coupled to React component state.
- **DDD tactical patterns** (Aggregates, Repositories in domain, Domain Events): more pattern-heavy than needed for a 7-use-case app. Discarded to keep the domain minimal and the portfolio readable.
