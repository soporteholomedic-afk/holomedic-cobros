# Plantilla de feature CRM: una carpeta por funcionalidad (ejemplo: `historial`)

Una feature del CRM vive en **una sola carpeta** con su UI, su lógica, su contrato de datos y sus tests juntos, y expone **una sola entrada pública** (`index.ts`). Este documento muestra la anatomía usando la primera feature que cumple las 8 reglas de «Arquitectura CRM» de `AGENTS.md` — el historial de contactos de una empresa — para que toda feature nueva se construya igual y se verifique igual.

## Ruta rápida para una feature nueva

1. **Buscá antes de crear** (regla 3): `docs/crm-catalogo.md` y `grep` en `src/features/crm`. Si existe algo parecido, reutilizalo o extendelo.
2. Creá `src/features/crm/<feature>/` con la anatomía de abajo y **escribí primero los tests** contra la entrada pública `@/features/crm/<feature>` (regla 6): deben fallar en ROJO porque la carpeta no existe.
3. Escribí la lógica en `application/` como funciones puras que reciben un puerto de `domain/` (regla 2). Efectos (sesión, base de datos, `fetch`) solo en los bordes: la ruta y el hook.
4. Exponé en `index.ts` **solo lo que otros consumen** (regla 5) y hacé que los consumidores importen la carpeta, nunca un archivo interno.
5. Verificá: `pnpm vitest run src/features/crm/<feature> src/features/crm/__tests__/arquitectura.test.ts`, eslint y `tsc` sobre lo tocado, y `pnpm check:hygiene` (obligatorio antes de cerrar, ver «Code Hygiene» en `AGENTS.md`).
6. Actualizá `docs/crm-catalogo.md` (regla 8) con lo reutilizable nuevo y su ruta.

## Anatomía

```
src/features/crm/historial/
├── index.ts                 entrada pública (regla 5): solo lo que otros consumen
├── domain/
│   └── ports.ts             contrato de datos propio (regla 2): qué necesita, no cómo se obtiene
├── application/
│   └── listarHistorial.ts   caso de uso puro: recibe el puerto, decide y lanza errores de dominio
├── presentation/
│   ├── useHistorial.ts      hook: el borde del cliente (único `fetch` de la feature)
│   └── HistorialContactos.tsx  componente de UI
└── __tests__/               todos los tests de la feature, incluido el de su ruta
    ├── listarHistorial.test.ts
    ├── useHistorial.test.tsx
    └── route.test.ts
```

| Carpeta | Qué va | Qué no va |
|---|---|---|
| `index.ts` | Re-exportaciones de lo que consumen otros (`ListarHistorialUseCase`, `useHistorial`, `EstadoHistorial`, `HistorialContactos`, `fechaDeHistorial`) | Lógica; tipos que nadie fuera usa (`IHistorialRepository` es interno) |
| `domain/` | Tipos y **puertos** propios; referencias al dominio compartido (`@/features/crm/domain/entities`, `errors`) | Importar `infrastructure/`, `presentation/`, `next/`, `mssql`, `fetch` |
| `application/` | Casos de uso puros; `EmpresaNotFoundError` y compañía del dominio compartido | Todo lo anterior |
| `presentation/` | Componentes `'use client'` y hooks; helpers compartidos de UI (`@/features/crm/presentation/components/{crmUi,fechas}`) | SQL, acceso a base, reglas de negocio |
| `infrastructure/` | **Solo si la feature tiene consultas propias** (precedentes: `sqlServerConfigRepository`, `sqlServerAtencionesRepository`) | Adaptadores que dupliquen SQL de un repositorio compartido (regla 4) |
| `__tests__/` | Unit tests de la feature + el test de su ruta de API | Duplicar lo que ya fija el suite del consumidor |

Fuera de la carpeta queda **solo el borde del servidor**: `src/app/api/crm/empresas/[id]/historial/route.ts`, porque App Router exige su ubicación. Su test vive con la feature.

### Qué es «datos» en la feature

La feature **declara el puerto** con lo mínimo que necesita y el borde **inyecta el adaptador compartido**:

```ts
// domain/ports.ts
export type IHistorialRepository = Pick<ICrmEmpresaRepository, 'getById' | 'listInteracciones'>;
```

El repositorio SQL de empresas lo satisface estructuralmente (`getById` y `listInteracciones` ya existen), así que no se crea un adaptador propio: duplicaría una consulta que también usan `registrarActividad` y otras features (reglas 4 y 7). Cuando una feature tenga una consulta que solo ella usa, ahí sí crea `infrastructure/` con su puerto y su adaptador, como hacen `configuracion` y la consulta de atenciones.

### Los bordes

La ruta (`route.ts`, 22 líneas) hace los cuatro efectos y nada más: sessión con `exigirCrm()`, inyección con `getCrmDb()`, llamada al caso de uso y mapeo de errores con `errorDeCrm()`. El hook (`useHistorial`) es el borde del cliente: hace el `fetch`, guarda el estado `cargando | error | listo` y descarta respuestas de una clave vieja. Ninguno de los dos contiene reglas de negocio.

## Las 8 reglas, traducidas a decisiones verificables

| Regla (`AGENTS.md`) | Decisión en `historial` | Cómo se comprueba |
|---|---|---|
| 1. Una carpeta por feature con UI, lógica, datos y tests | Árbol de arriba; siempre `application/` y `domain/`, más la capa de UI o adaptador que corresponda; nada suelto en la raíz salvo `index.ts` | `arquitectura.test.ts` › «regla 1» |
| 2. Lógica pura; efectos en el borde | `listarHistorial.ts` recibe `IHistorialRepository`; sin `next/`, `mssql`, `fetch` | «regla 2» (escanea imports de `application/` y `domain/`) |
| 3. Buscar antes de crear | Se reutilizaron `fechas.ts` (`hoyEnZona`, `diasEntre`, `formatoCorto`) y `crmUi.ts` (`MEDIO_ESTILO`); no se creó ningún helper | Revisión del diff: cero archivos nuevos salvo `index.ts` y `ports.ts` |
| 4. Regla de tres | El único tipo nuevo es un `Pick`; sin adaptador propio | Revisión del diff |
| 5. No importar internos de otra feature | `DetallePanel`, `DetalleVista` y la ruta importan `@/features/crm/historial` | «regla 5» escanea **todo** `src/`: cualquier importación que caiga dentro de una feature debe ser su `index.ts`; independiente de la plataforma (`path.isAbsolute`) |
| 6. Test primero | ROJO: tests de la feature + arquitectura contra una carpeta inexistente; VERDE tras `git mv` | Historia de git del commit `efc8db2` |
| 7. No reescribir lo que funciona | `git mv` de 4 archivos; solo cambiaron imports y la inyección del puerto | `git show efc8db2 --stat` |
| 8. Actualizar el catálogo | Entradas de `HistorialContactos` y `useHistorial` con la ruta nueva + esta convención | `docs/crm-catalogo.md` |

## Tests: qué va en `__tests__/`

| Archivo | Cubre | Por qué está ahí |
|---|---|---|
| `listarHistorial.test.ts` | Orden descendente con `idOportunidad`, lista vacía, `EmpresaNotFoundError` | Es el test del caso de uso; se movió desde `sugerencia.test.ts`, donde vivía fuera de lugar |
| `useHistorial.test.tsx` | URL exacta, cuerpo sin array → `error`, red que rechaza → `error`, respuesta de una clave vieja descartada | Solo lo que el suite del tablero no fija a nivel unitario (regla 4: no duplicar) |
| `route.test.ts` | 200 con el orden del repositorio, vacío, 404, 401, 500 sin filtrar la causa | Es el test del borde de **esta** feature; se movió desde `src/app/api/.../__tests__` |
| `CrmBoard.historial.test.tsx` (fuera, en el consumidor) | Carga, «Historial (N)», vacío, error + Reintentar, recarga por `updatedAt`, fechas en Lima | Sigue siendo el test de integración a través del tablero; no se duplica |

`arquitectura.test.ts` (`src/features/crm/__tests__/`) aplica las reglas 1, 2 y 5 a **toda** carpeta bajo `src/features/crm/` que tenga `index.ts`: la feature nueva queda cubierta sin tocar el test.

## Checklist para cerrar una feature nueva

- [ ] La carpeta tiene `index.ts`, `application/` y `domain/` (la lógica y su puerto) más la capa de UI o adaptador que corresponda, y `__tests__/` con tests; nada suelto en la raíz.
- [ ] `application/` y `domain/` no importan `next/`, `react`, `mssql`, `infrastructure/`, `presentation/` ni usan `fetch`.
- [ ] Ningún archivo de otra feature (ni del módulo) importa un interno: solo `@/features/crm/<feature>`.
- [ ] La lógica se probó primero (ROJO → VERDE); el borde (ruta y hook) no tiene reglas de negocio.
- [ ] `pnpm vitest run src/features/crm/<feature> src/features/crm/__tests__/arquitectura.test.ts` en verde; eslint y `tsc` limpios en lo tocado.
- [ ] `pnpm check:hygiene` sin hallazgos nuevos (un `index.ts` que re-exporta algo que nadie usa aparece como export sin usar: exportá solo lo consumido).
- [ ] `docs/crm-catalogo.md` actualizado con lo reutilizable nuevo.

## Decisiones abiertas y fuera de alcance

- El resto del módulo sigue organizado por capas (`application/`, `presentation/components/`, …); `configuracion` es un híbrido (subcarpetas por feature dentro de cada capa). Migrar otras features es trabajo aparte (regla 7); esta plantilla es el destino, no una orden de reescribir.
- `useHistorial` solo comprueba que `interacciones` sea un array; no valida la forma de cada `Interaccion` (deuda preexistente, se propone aparte).
- El test de arquitectura es deliberadamente simple (regex sobre especificadores de import `from`/`import`/`import()`, sin `require`) pero escanea **todo** `src/` y usa `path.isAbsolute`, así que corre igual en Linux y en Windows; no reemplaza una revisión de dependencias con `dependency-cruiser` si el módulo crece.

## Siguiente paso

Reglas completas: `AGENTS.md` › «Arquitectura CRM». Reutilizable disponible: `docs/crm-catalogo.md`. Higiene obligatoria antes de cerrar: `AGENTS.md` › «Code Hygiene».
