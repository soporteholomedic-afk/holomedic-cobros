# crm-feature-plantilla — feature «historial» como plantilla de arquitectura CRM

Feature elegida: **historial de contactos de una empresa** (`GET /api/crm/empresas/[id]/historial` → `ListarHistorialUseCase` → `repo.listInteracciones` → `useHistorial` → `HistorialContactos`). Criterios: la vertical completa más pequeña del módulo (~215 líneas), de solo lectura, sin efectos externos (ni SIGLA ni red de terceros) y ya cubierta por tests de ruta y de UI. Rama `feature/crm-feature-plantilla`, apilada sobre `feature/herramientas-higiene` (ahí viven las reglas de `AGENTS.md` y `pnpm check:hygiene`).

## Specs

- S1: «Elige la funcionalidad más pequeña y estable del módulo CRM y refactorízala para que cumpla exactamente las reglas de "Arquitectura CRM" del AGENTS.md, con tests primero y sin cambiar su comportamiento.»
- S2: «Luego documenta su estructura en docs/crm-feature-plantilla.md como ejemplo a seguir para toda feature nueva.»

Las reglas (AGENTS.md «Arquitectura CRM»), aplicadas a esta feature:

1. Organización por funcionalidad → `src/features/crm/historial/` con UI, lógica, datos y tests juntos.
2. Lógica pura, efectos en el borde → el caso de uso no toca framework/DB/red; la ruta (`src/app/api/crm/...`) y el hook (`useHistorial`) son los bordes que hacen los efectos.
3. Buscar antes de crear → se reutilizan `fechas.ts` (`hoyEnZona`, `diasEntre`, `formatoCorto`) y `crmUi.ts` (`MEDIO_ESTILO`); no se crea ningún helper nuevo.
4. Regla de tres → no se crean abstracciones compartidas; el único tipo nuevo es el puerto propio de la feature (un `Pick` del repositorio compartido).
5. No importar internos de otra feature → entrada pública `index.ts`; `DetallePanel`/`DetalleVista` consumen `@/features/crm/historial`.
6. Test primero → tests unitarios de la feature escritos contra el código actual (caracterización) y un test de arquitectura que falla antes del movimiento (RED) y pasa después (GREEN).
7. No reescribir lo que funciona → solo se mueven archivos y se cambian rutas de import; cero cambios de lógica.
8. Actualizar `docs/crm-catalogo.md` → entradas de `HistorialContactos` y `useHistorial` con la ruta nueva (el archivo es un entregable sin commitear del usuario: se edita, no se commitea).

## Tasks

| ID | Spec | Ruta | Commit |
|---|---|---|---|
| T0 | S1 | Rama + este documento + espejo Engram + `todo` | — |
| T1 | S1 (regla 6) | Tests primero: `listarHistorial`, `useHistorial`, `HistorialContactos`/`fechaDeHistorial` (caracterización) + test de arquitectura (RED) | `efc8db2` |
| T2 | S1 (reglas 1, 2, 4, 5, 7) | Mover a `src/features/crm/historial/` con `index.ts` público, puerto propio, rutas actualizadas en `DetallePanel`, `DetalleVista` y la ruta; mover el test de la ruta; GREEN | `efc8db2` |
| T3 | S2 | `docs/crm-feature-plantilla.md` | docs commit |
| T4 | S1 (regla 8) | `docs/crm-catalogo.md`: rutas nuevas + convención de feature | sin commitear (entregable del usuario) |
| T5 | S1, S2 | Verificación: vitest, eslint, tsc, `pnpm check:hygiene`, diferencial contra `c30fa3a`, verificación inline, assess | docs commit |

## Log

- L1: «Elige la funcionalidad más pequeña y estable del módulo CRM y refactorízala para que cumpla exactamente las reglas de "Arquitectura CRM" del AGENTS.md, con tests primero y sin cambiar su comportamiento. Luego documenta su estructura en docs/crm-feature-plantilla.md como ejemplo a seguir para toda feature nueva.»
- L2 (2026-12-01, exploración): mapa del módulo (13.433 líneas en `src/features/crm`, 1.108 en `src/app/api/crm`). Candidatas por tamaño: historial (13+22+56+125), seguimiento, sugerencia, sectores, alertas. Se elige historial por ser solo lectura y sin efectos externos. Un explorador (`gentle-ai-explore`) levanta el mapa de referencias, capa de datos y constraints; el resto se lee en línea como preparación de la escritura.
- L3 (2026-12-01, decisión de estructura): `historial/{index.ts, domain/ports.ts, application/listarHistorial.ts, presentation/{useHistorial.ts, HistorialContactos.tsx}, __tests__/}`. «Datos» = puerto propio (`Pick<ICrmEmpresaRepository, 'getById' | 'listInteracciones'>`); el adaptador SQL compartido se inyecta en el borde (la ruta). No se extrae un adaptador propio: duplicaría SQL de un repositorio que usan otras features (reglas 4 y 7).
- L4 (2026-12-01, mapa del explorador): el caso de uso ya estaba testeado en `sugerencia.test.ts:97-120` y `validacionesDocumento.test.ts:17`; la UI y el hook solo a través de `CrmBoard.historial.test.tsx`. Decisión: **mover** el describe a la feature (sin duplicar), repuntar la importación de `validacionesDocumento`, y escribir del hook **solo** lo que el tablero no fija (URL exacta, cuerpo sin array → error, respuesta de clave vieja descartada). Sin restricciones de lint (`eslint.config.mjs`) ni límites server/client afectados.
- L5 (2026-12-01, RED → GREEN): ROJO observado con 3 archivos: `arquitectura.test.ts` (`expected [] to include 'historial'`), `listarHistorial.test.ts` y `useHistorial.test.tsx` (`Failed to resolve import "@/features/crm/historial"`); `sugerencia.test.ts` 9/9 sin el bloque. GREEN tras `git mv` de 4 archivos + `index.ts` + `domain/ports.ts`: 28 archivos / 277 tests (feature, arquitectura, suites repuntados, `CrmBoard.historial`, todas las rutas del CRM); `tsc` 0; eslint 0 en lo tocado. Commit `efc8db2`.
- L6 (2026-12-01, verificación T5): suite completa 454 archivos → 444 ✅ / 10 ❌; los 7 tests rojos versionados (HomeIntegration, Navbar, Sidebar, `crm/__tests__/page.test.tsx`) fallan **idénticos en la base** `c30fa3a` (worktree de arranque en `mktemp -d`, binario de vitest directo; `pnpm vitest` allí dispara el chequeo de dependencias de pnpm); `.demo/*` y `temp/*` son locales, no versionados. `pnpm check:hygiene` → «OK: no new findings» (exit 0). eslint sobre directorios enteros: 6 problemas (1 error en `registrarActividad.test.ts:37`) todos en archivos **no tocados** → preexistentes, no se corrigen (regla 7). Verificador independiente: no admitido (la declaración `Risk:` estaba en el commit, no en el lanzamiento; la regla prohíbe relanzar) → verificación inline equivalente: diffs blob a blob viejo/nuevo de los 4 archivos movidos = solo imports y el tipo del puerto; ninguna importación profunda de la feature desde fuera; `fetch(` solo en `useHistorial.ts:37`; `application/` y `domain/` sin `next/`, `react`, `mssql`, `infrastructure/`; las 5 exportaciones de `index.ts` tienen consumidor externo no-test.
- L7 (2026-12-01, corte de slices): la rama está apilada sobre `feature/herramientas-higiene` (6 commits, cerrada con revisión nativa). De esta feature: `efc8db2` (código + tests, 14 archivos, +278/−41) + 1 commit de docs (`docs/crm-feature-plantilla.md`, este documento). `docs/crm-catalogo.md` queda sin commitear por ser un entregable previo del usuario; se editó (fila «Features» + 3 entradas). Forma de entrega (push/PR, orden respecto a la rama de higiene): decisión del usuario.
- L8 (2026-12-01, revisión nativa RDD): `assess` con escalate ítem 3 → candidato = los 2 commits de la feature (base `feature/herramientas-higiene`), untracked excluido. `gentle_review_run` cerró el ciclo completo: START con 2 lentes (`readability`, `reliability`), 2 corridas de modelo, **`approved`**, acuse quemado (lineage `review-4bbc562af00e4903`). 7 hallazgos **advisory** no bloqueantes; 3 eran defectos reales del guardia nuevo y se corrigieron en el commit siguiente: (a) regla 5 pasaba en vacío en Windows (`startsWith(path.sep)` → `path.isAbsolute`); (b) regla 5 solo escaneaba imports nacidos dentro de la feature → ahora escanea todo `src/` (sonda de importación profunda desde `presentation/components` lo puso en rojo y nombró el archivo; al quitarla, verde); (c) regla 1 aceptaba cualquier capa mientras la regla 2 exigía lógica → regla 1 exige siempre `application/` y `domain/`, checklist del doc alineado. Además: builders `fila` renombrados (`filaRepo`, `interaccion`), caso unitario «red que rechaza → error» en `useHistorial.test.tsx`. Verificación tras la corrección: 28 archivos / 278 tests, eslint 0, tsc 0, `pnpm check:hygiene` OK.
