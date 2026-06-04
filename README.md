# ADR Tracker — Clean Architecture in the Frontend

A small, focused app to register and manage **Architecture Decision Records (ADRs)**:
propose a decision, accept or reject it, replace it (two-step supersede), filter, edit,
and delete — backed by a real file store.

It is, above all, a **portfolio piece**: the point is not the feature, it is _how_ it is
built. The business core is a **pure, framework-free domain**; everything external (React,
HTTP, validation, storage) sits behind **ports** with interchangeable **adapters**.

## Thesis

> Frameworks are details. The domain shouldn't know React exists.

- **The domain is pure.** The `Adr` entity, its state machine, and its transition rules
  have **zero** dependencies on React, the network, or any library. They are plain
  immutable data + pure functions (a _functional core_), so they can be reasoned about and
  tested in isolation.
- **Dependencies point inwards.** `ui → application → domain`, and `infrastructure`
  implements the ports that `application` defines. Inner layers never import outer ones —
  and this is enforced statically by ESLint (`no-restricted-imports`), not just by
  convention.
- **Ports & adapters.** Persistence lives behind one port, `AdrRepository`, with two
  interchangeable adapters: an in-memory one (tests, backend-less startup) and an HTTP one
  talking to a minimal Express file server. Swapping them changes nothing in the core.
- **Validate at the boundary.** Zod runs only at the edges (HTTP responses, forms). The
  domain trusts its own types; TypeScript runs in `strict` mode.
- **Tests where they matter.** `domain/` and `application/` are covered by Vitest
  (>90% gate; currently 100% statements/functions/lines). Use-case tests inject the
  in-memory port — they never mock the domain. There are **no UI tests in v1** (a
  deliberate constitution decision).

## Layer diagram

```text
        ┌─────────────────────────────────────────────────────────┐
        │                          ui                              │
        │   React components · hooks (React Query) · Zustand store  │
        └───────────────┬───────────────────────────▲─────────────┘
                        │ depends on                 │ implements
                        ▼                             │  (ports)
        ┌───────────────────────────┐   ┌─────────────┴─────────────┐
        │       application         │   │      infrastructure        │
        │  use cases + PORTS         │◀──│  InMemory / File adapters  │
        │  (CreateAdr, Accept…)      │   │  Express server · Zod      │
        └───────────────┬───────────┘   └────────────────────────────┘
                        │ depends on
                        ▼
        ┌───────────────────────────┐
        │          domain            │   Adr entity · state machine
        │   pure, no dependencies     │   transition rules · errors
        └───────────────────────────┘

   domain & application: NO React · NO network · NO Zod.
```

State machine: `proposed → accepted | rejected`, `accepted → superseded`.
`rejected` and `superseded` are terminal. A replacement is created as a new `proposed`
decision pointing at its target; **accepting** the replacement is what supersedes the
original (two-step supersede), persisted atomically.

## Tech stack

- **TypeScript 5** (`strict: true`) + **React 18** + **Vite**
- **TanStack Query** for server-state caching, **Zustand** for UI filter state
- **Zod** for boundary validation (HTTP + forms)
- **Express** (minimal) — the server side of the file-storage adapter
- **Vitest** (+ v8 coverage) for domain/application tests
- **ESLint / Prettier**, with ESLint enforcing the Dependency Rule

## Getting started

Requirements: **Node 20+** and **pnpm**.

```bash
pnpm install
cp .env.example .env        # no API key needed for ADR management
```

Run the app and the file server in two terminals:

```bash
pnpm dev        # Vite frontend  → http://localhost:5173
pnpm server     # Express store  → http://localhost:3001  (proxied at /api)
```

The frontend uses `FileAdrRepository` (HTTP → server). Decisions are stored as one
human-readable Markdown file per ADR under `ADR_DATA_DIR` (default `./docs/adr-data`),
with a machine-readable JSON block embedded in an HTML comment.

### Scripts

```bash
pnpm test            # Vitest: domain/ + application/
pnpm test:coverage   # coverage report (>90% gate on domain/application)
pnpm lint            # ESLint (also enforces the Dependency Rule)
pnpm build           # tsc -b + vite build
```

## Project structure

```text
src/
├── domain/adr/          # Adr entity, AdrStatus, AdrId, errors — PURE, no deps
├── application/
│   ├── ports/           # AdrRepository, Clock, IdGenerator (interfaces)
│   ├── use-cases/       # CreateAdr, GetAdr, ListAdrs, AcceptDecision,
│   │                    #   RejectDecision, EditAdr, DeleteAdr
│   └── errors.ts        # NotFoundError (lookup concern, not domain)
├── infrastructure/
│   ├── storage/         # InMemory + File adapters, Zod schemas
│   └── system/          # systemClock, uuidIdGenerator adapters
└── ui/                  # components, hooks, Zustand store, composition root

server/index.ts          # minimal Express file store (.md per ADR)
tests/{domain,application}/  # Vitest — inject the in-memory port, never mock the domain
```

## Development methodology (SDD)

This project was built end to end with **Spec-Driven Development** (Spec Kit). The
workflow was driven phase by phase:

**constitution → specify → clarify → plan → tasks → analyze → implement**

- The **constitution** (`.specify/memory/constitution.md`) fixes the non-negotiables:
  the four layers, the Dependency Rule, Ports & Adapters, boundary validation, and the
  testing strategy. Every plan is gated against it.
- The feature spec, clarifications, plan, research, data model, contracts, and a
  dependency-ordered task list all live under `specs/001-adr-management/`.
- Implementation followed **TDD** in `domain/` and `application/`: the failing test is
  written first, then the code that makes it pass.
- Commits follow a per-layer, conventional-commit cadence (one logical commit per layer
  or phase), so the git history reads as the architecture being assembled.

The hand-authored ADRs in [`docs/adr/`](./docs/adr/) record the project's own key
decisions (why these tools, why files over `localStorage`, why two adapters behind the
repository port).

## Status

Feature 001 (ADR management) is complete: create, view, list/filter, accept, reject,
two-step supersede, edit, and delete — with real file persistence and a Tokyo Night
terminal-style UI. AI-assisted conflict detection is scoped for a future feature 002.
