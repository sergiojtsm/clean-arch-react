# Quickstart: ADR Management

**Feature**: 001-adr-management | **Date**: 2026-06-01

Guía mínima para arrancar y verificar esta feature en local. (El README definitivo del repo,
en inglés, se redactará como entregable aparte; esto es la referencia de desarrollo.)

## Requisitos

- Node 20+
- pnpm

## Instalación

```bash
pnpm install
```

## Variables de entorno

```bash
cp .env.example .env
```

Para esta feature (gestión de ADRs) **no se necesita API key**: la detección de conflictos con
IA pertenece a la feature 002. El adaptador de ficheros funciona sin claves.

## Arrancar en local

```bash
pnpm dev        # Vite — frontend (http://localhost:5173)
pnpm server     # Express mínimo — adaptador de ficheros .md (http://localhost:3001)
```

El frontend usa `FileAdrRepository` (HTTP → server). Para una demo sin backend, la app puede
inicializarse con `InMemoryAdrRepository` (ver wiring en `src/ui`).

## Tests (el corazón de la demo de Clean Arch)

```bash
pnpm test            # Vitest: domain/ + application/
pnpm test --coverage # cobertura (objetivo >90% en domain/application)
```

- Los tests de **dominio** (`tests/domain`) verifican la máquina de estados y las reglas de
  transición sin montar React ni tocar red.
- Los tests de **aplicación** (`tests/application`) ejercitan los casos de uso inyectando
  `InMemoryAdrRepository`: nunca mockean el dominio, solo el puerto.
- **No hay tests de UI en esta versión** (decisión de la constitution).

## Verificación funcional manual (flujos clave)

1. **Crear** una decisión con título y ámbito → aparece en el listado en estado `proposed`.
2. **Aceptar** la decisión → pasa a `accepted`.
3. **Reemplazo en dos pasos**: crear una nueva decisión marcada para reemplazar a la `accepted`;
   al **aceptar** la nueva, la anterior pasa a `superseded` y muestra quién la reemplazó.
4. **Transición inválida**: intentar superseder directamente una `rejected` → error con motivo.
5. **Filtrar** por estado y por ámbito → solo se muestran las coincidentes.
6. **Editar** una `proposed` → se guarda; intentar editar una `accepted` → rechazado.
7. **Borrar** una `proposed`/`rejected` → desaparece; intentar borrar una `accepted` → rechazado.
8. **Persistencia**: reiniciar el server y recargar → las decisiones siguen ahí.

## Mapa de capas (recordatorio de la regla de dependencia)

```text
ui  ──▶  application  ──▶  domain
 │            ▲
 └─▶ infrastructure ┘   (implementa los puertos que application define)

domain y application: SIN React, SIN red, SIN Zod.
```
