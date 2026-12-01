# Code Review Rules — Holomedic Cobros

## TypeScript

- Use `const`/`let`; never `var`
- Prefer `interface` over `type` for object shapes; use `type` for unions and primitives
- No `any` — use `unknown` and narrow it, or create a proper type
- Enable and respect strict mode (`tsconfig.json` → `"strict": true`)
- Export types from `src/types/` — do not define shared types inline in components
- Avoid non-null assertions (`!`) unless the null case is structurally impossible and a comment explains why

## React

- Use functional components exclusively — no class components
- Use named exports for components; default exports only for Next.js page/layout files
- Keep components focused: one responsibility per file
- Extract business logic into custom hooks (`useXxx`) — components should not contain raw `fetch` or data-transformation logic
- Prop types must be typed via `interface` — no implicit `any` props
- Avoid `useEffect` for data that can be derived from existing state or props

## Next.js (App Router)

- Server Components by default; add `"use client"` only when strictly necessary (event handlers, hooks, browser APIs)
- API routes live under `src/app/api/` and must return typed responses
- Do not expose secrets or server-only logic in Client Components
- Use `next/navigation` hooks (`useRouter`, `useSearchParams`) — not `next/router`

## State Management

- Prefer local state (`useState`, `useReducer`) for UI state scoped to a component tree
- Lift state up only as far as necessary — avoid prop drilling beyond two levels; use context or composition instead
- Do not store derived data in state; compute it during render or with `useMemo`

## Naming

- Components: `PascalCase`
- Hooks: `camelCase` prefixed with `use`
- Utilities and helpers: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Files mirror their primary export name (`ClientList.tsx` exports `ClientList`)

## Error Handling

- All `async`/`await` calls must handle errors — use try/catch or `.catch()`; never let promises fail silently
- API routes must return meaningful HTTP status codes and a JSON error body
- Validate external data (API responses, form input) before use — do not assume shape

## Testing

- Unit tests alongside source files (`*.test.ts` / `*.test.tsx`)
- Test behavior, not implementation details
- Mock external dependencies (fetch, Supabase client) at the module boundary
- Aim for coverage on utilities and custom hooks; UI tests for critical user flows
- In `sdd-apply` mode, run tests only on modified or affected files; global testing is strictly reserved for `sdd-verify` mode. Running global tests in `sdd-apply` mode is strictly forbidden.

## Code Hygiene — verificación obligatoria antes de cerrar cualquier tarea

Antes de dar por cerrada cualquier tarea (y antes de cada commit), correr:

```powershell
pnpm check:hygiene
```

Ejecuta dos herramientas y compara sus hallazgos con la línea base `docs/hygiene-baseline.json`:

- **knip** (`knip.json`): archivos, exports, tipos y dependencias sin usar. Entries: app router de Next 16, `src/proxy.ts`, configs, tests de Vitest, ESLint.
- **jscpd** (`.jscpd.json`): código duplicado en `src` y `scripts` (≥ 50 tokens / 5 líneas; `__tests__/**` y `*.test.*` excluidos).

Reglas:

1. **Exit 0** = sin hallazgos nuevos. **Exit 1** = hay hallazgos **nuevos** respecto de la línea base: corregirlos antes de cerrar (export innecesario → dejar de exportarlo; código duplicado → reutilizar o extender lo existente, buscando primero en `docs/crm-catalogo.md`). No se commitea con el comando en rojo.
2. La deuda **preexistente** (reporte inicial en `docs/hygiene-reporte-inicial.md`) no se corrige de paso: solo si la tarea lo pide (regla 7 de «Arquitectura CRM»); se propone aparte.
3. `pnpm check:hygiene --update-baseline` solo cuando el comando reporta hallazgos *resolved* (o con una justificación explícita en el commit). Nunca para silenciar un hallazgo nuevo.
4. Reportes crudos en `temp/hygiene/` (gitignored). Reporte markdown regenerable con `pnpm check:hygiene --write-report docs/hygiene-reporte-inicial.md`.
5. Ante un falso positivo (binario lanzado desde un script, fixture de test), documentarlo en `knip.json` (`ignoreDependencies` / `ignore`) o `.jscpd.json` (`ignore`); no desactivar la categoría.
6. En Windows correrlo desde un checkout local con `pnpm check:hygiene` (no con `node scripts/…` desde otro directorio ni desde la ruta UNC del share: cmd.exe no soporta cwd UNC). La línea base es portable entre Linux y Windows: la identidad de cada clon no depende de los saltos de línea.

## Style & Formatting

- Follow the existing ESLint config (`eslint.config.mjs`) — no disabling rules without a comment explaining why
- No commented-out code in committed files — use `git stash` or a branch instead
- Imports: external packages first, then internal paths; no unused imports
- In `sdd-apply` mode, run linting only on modified files; global linting is strictly reserved for `sdd-verify` mode. Running global linting in `sdd-apply` mode is strictly forbidden.

## Security

- Never log sensitive data (tokens, passwords, PII) to the console
- Sanitize any HTML rendered via `dangerouslySetInnerHTML`
- Do not commit secrets, API keys, or `.env` files — use environment variables and `.env.local`

### SIGLA Database Access

- **SIGLA exploration**: use the `EXPLORADOR_DATOS` profile only (`HOLOMEDIC_DB_USER=explorar_datos` in `.env.local`). This profile has read-only access to the `SIGLA` database and is safer for querying and inspection.
- **NEVER** use the `SA` profile (`DB_USER=sa`) for exploration. `sa` is an administrative account with full write access — only use it when the application code requires it at runtime (and never for interactive exploration).

## Environment & Shell

- Write and execute all terminal commands specifically for PowerShell compatibility

## Git Workflow (Deployment Flow)

Flujo de despliegue obligatorio:

1. **Trabajar SIEMPRE en `develop`** — todo el trabajo diario se hace sobre `develop`. `master` solo recibe merges promovidos desde `develop`.
2. **Feature branches desde `develop`** — toda rama de feature se crea a partir de `develop`, nunca desde `master`:
   ```powershell
   git checkout develop
   git checkout -b feature/<nombre>
   ```
3. **Promoción a `master`** — al terminar el trabajo en `develop` (verificado y mergeado), se promueve a `master` local y se sube al remoto:
   ```powershell
   git checkout master
   git merge develop
   git push origin master
   git checkout develop
   ```
4. **Política de ramas remotas** — SOLO `master` y `develop` pueden existir en el remoto. Cualquier otra rama remota (feature/fix/feat) debe eliminarse al dejar de ser necesaria:
   ```powershell
   git push origin --delete <rama>
   ```

## Package Manager

- All package installations, upgrades, and removals **MUST** be done with **pnpm** (currently 11.9.0). The lockfile is `pnpm-lock.yaml` and is the source of truth.
- Use `pnpm add <pkg>` to add a runtime dependency and `pnpm add -D <pkg>` for a dev dependency; `pnpm remove <pkg>` to remove one.
- To install all dependencies from the lockfile (after cloning, switching branches, or pulling new commits), use `pnpm install` — never `npm install` or `yarn install`.
- Do NOT use `npm install`, `npm i`, `yarn add`, or any other package manager. Other managers will produce an incompatible `node_modules` and will silently drift from `pnpm-lock.yaml`.
- Run scripts with `pnpm <script>` (e.g., `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm build`).
- CI and the Windows SDK sync must also use pnpm — when in doubt, check `package.json` for the `packageManager` field.

## SDK Sync

After every code change (especially to API routes or constants), sync the project to the Windows SDK. The canonical flow is the Node engine `scripts/sync-sdk.mjs` — a true mirror that deletes destination files no longer present in the source. Both wrappers are thin delegates to it:

```powershell
# Windows (PowerShell)
.\sync-sdk.ps1
```

```bash
# Linux/WSL (requires the share mounted at /mnt/instaladores/HOLOMEDICSDK)
./sync-sdk.sh
```

Both are equivalent to running `node scripts/sync-sdk.mjs` directly. Supported flag: `--dry-run` prints the full plan (every copy and every deletion) and mutates nothing.

The destination is `\\172.16.10.12\INSTALADORES\HOLOMEDICSDK` (Windows) or `/mnt/instaladores/HOLOMEDICSDK` (mounted share). Excluded from the mirror: `node_modules`, `.next`, `.git`, `openspec`, `sdd`, `docs`, `.gga`, `.codegraph`, `.atl`, `temp`, `tmp`, `tools` (ADR-10: the ZKTeco worker lives on the Linux server, never on the Windows SDK share), and the file patterns `*.zip`, `tsconfig.tsbuildinfo`, `*.xlsx`, `.env`, `.env.*`, `.pr-*.md`. Protected on the destination (never deleted, even when absent from the source): `sigla-cli/` and a destination-resident `.env.local`.

The sync is **always required** before running the app from the SDK on Windows. The engine refuses to run when `sigla-cli/SIGLA.PdfCli.exe` is missing from the source checkout (exit 2) — a mirror without the runtime could delete it from the share. Exit codes: 0 success, 1 runtime failure, 2 pre-flight failure.

### `.env.local` is NEVER synced — manual copy

`.env` and `.env.*` files are excluded from every sync. `.env.local` must be provisioned **manually**: copy it from your repo checkout (dev machine) to `C:\HOLOMEDIC\.env.local` on the Windows machine. It is **not** on the network share anymore, and no script will put it there. `iniciar.bat` reminds the operator of this procedure when it detects the file missing.

### First run against the share — one-time steps

1. **Review first**: run `node scripts/sync-sdk.mjs --dry-run` before the first live sync. The first run announces 11 verified ghost files plus leaked artifacts (`.codegraph/`, `temp/`, `docs/`, `openspec/`, `.gga`, `.pr-1-body.md`) for deletion; the dry-run prints the exact delete list so nothing is a surprise.
2. **Manually delete the leaked share `.env.local` once.** A `.env.local` currently sits on the share, leaked by the old copy-only scripts. The engine protects destination-resident `.env.local` by design (a mirror must never destroy credentials), which means it will shield this leaked copy forever — it must be removed by hand, one time. Never automate this step.
3. Then run the live sync and spot-check the share.

## SIGLA.Cli Sync

The `sigla-cli/` folder holds the compiled .NET runtime the Next.js server spawns to render PDFs (`SIGLA.PdfCli.exe` + `Negocio.dll`, `Entidad.dll`, `Datos.dll` + `rpt/` Crystal Reports templates). It is a **runtime dependency**, not source.

- It is **git-tracked** (20 files, no `.gitignore` entry) — and this is **intentional**, explicitly confirmed by the maintainer (2026-08-29). Earlier docs claimed it was git-ignored; that claim was stale.
- Because it is tracked, every clone and every worktree gets it via `git checkout` — no manual copy step is needed when creating a worktree.
- It **is synced** to the Windows SDK as part of `scripts/sync-sdk.mjs` (either wrapper) — do **not** re-add it to the engine's exclude lists.
- The path is resolved at runtime by `src/features/envio-resultados/infrastructure/informes/constants.ts` as `path.resolve(process.cwd(), 'sigla-cli', 'SIGLA.PdfCli.exe')`. Override with the `PDFCLI_EXE_PATH` env var if you need to point at a different binary location.
- The sync is a true mirror with a pre-flight assert: if `sigla-cli/SIGLA.PdfCli.exe` is missing from the source, the sync aborts before touching the destination. On top of that, `sigla-cli/` is protected on the destination, so a run can never delete it from the share.

## Auth & Route Protection

### Route Registration

Al agregar una nueva página que requiera autenticación:
1. Registrar la ruta en `src/features/auth/domain/routes.ts` (array `RUTAS_PROTEGIDAS`)
2. Si se necesita un **nuevo permiso**, agregarlo primero en la constante `PERMISOS` en `src/features/auth/domain/entities.ts`
3. `PERMISOS` es la fuente de verdad única — también alimenta los checkboxes del CRUD de usuarios en `/admin/usuarios`

### Permission Model

Cada ruta protegida requiere exactamente un permiso. El usuario debe tenerlo en su array `permisos` para acceder.

Además de `RUTAS_PROTEGIDAS`, el array `RUTAS_SOLO_SESION` (mismo archivo) lista superficies que exigen **solo sesión válida, sin permiso específico** — cualquier usuario autenticado pasa. Entrada a la plataforma: `/` (match exacto) y `/areas` (prefijo; los índices de Medicina, Calidad y Musculoesquelética). El match longest-first de `RUTAS_PROTEGIDAS` siempre gana sobre la gate de sesión (p. ej. `/areas/medicina/jjc` sigue exigiendo `jjc`).

Rutas que no caen ni en `RUTAS_PROTEGIDAS` ni en `RUTAS_SOLO_SESION` siguen públicas: `/auth/login`, `/auth/denegado` y las APIs no registradas (p. ej. `/api/asistencia/*`, que se autentica con Bearer dentro de la ruta).

### Comportamiento del Proxy

El proxy (`src/proxy.ts`) evalúa toda navegación a rutas internas con 4 resultados posibles:

| Estado | Resultado |
|---|---|
| Logueado + tiene permiso | Pasa directo (`NextResponse.next()`) |
| Logueado, ruta de solo sesión (`RUTAS_SOLO_SESION`), sin permiso requerido | Pasa directo (`NextResponse.next()`) |
| No logueado | Redirige a `/auth/login?redirect=<ruta>` (APIs: 401 JSON) |
| Logueado pero sin permiso | Redirige a `/auth/denegado?permiso=<permiso>&label=<label>&ruta=<ruta>` (APIs: 403 JSON) |

## Arquitectura CRM

1. **Organización por funcionalidad**: cada feature en su carpeta con UI, lógica, datos y tests juntos.
2. **La lógica de negocio va en funciones puras** sin dependencias de framework, base de datos ni red; los efectos van en el borde.
3. **Antes de crear cualquier componente, función o tipo**, busca en `docs/crm-catalogo.md` y en el código; si existe algo similar, reúsalo o extiéndelo.
4. **Regla de tres**: no crees abstracciones compartidas hasta la tercera repetición.
5. **Una feature no importa internos de otra**; solo usa lo público o lo compartido.
6. **Todo cambio de lógica lleva test primero.**
7. **No reescribas código que funciona si la tarea no lo pide**; propón la mejora aparte.
8. **Al terminar, actualiza `docs/crm-catalogo.md`** si agregaste algo reutilizable.

## Flujo por defecto de implementación

Aplica **automáticamente a toda petición de cambio en el módulo CRM**, sin que el usuario lo pida. Si la petición es una pregunta o una revisión, no apliques este flujo ni modifiques archivos.

1. **Antes de escribir código**, revisa `docs/crm-catalogo.md` y el código existente, y dile al usuario en pocas líneas qué vas a reusar y qué vas a crear nuevo.
2. **Sigue la estructura de `docs/crm-feature-plantilla.md`**: una carpeta por feature con entrada pública `index.ts`, lógica pura en `application/`/`domain/`, efectos solo en los bordes (ruta y hook) y tests junto al código. El guardia `src/features/crm/__tests__/arquitectura.test.ts` debe seguir en verde.
3. **Test primero** cuando haya un test ejecutable: observa el ROJO antes del cambio y el VERDE después.
4. **Al terminar**, corre tests, lint y la verificación de duplicados y código sin usar (`pnpm check:hygiene`), y repórtale al usuario los resultados, incluyendo lo que falló o quedó pendiente.
5. **Si agregaste algo reutilizable**, actualiza `docs/crm-catalogo.md`.

## External Workspace Permissions

By explicit user instruction, this agent is permitted to read and write outside the default project root at the following paths:

- `C:\Users\soporte\Desktop\SIGLA`
- `C:\Users\soporte\Desktop\SIGLA\SIGLA.PdfCli`

All other locations outside the working directory remain off-limits unless explicitly authorized.

