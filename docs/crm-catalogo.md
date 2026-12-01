# Catálogo de componentes reutilizables del módulo CRM

| | |
|---|---|
| **Base** | `develop` @ `1823bff` (mismo árbol que `docs/crm-diagnostico.md`) |
| **Fecha** | 2026-11-30 |
| **Modo** | Solo lectura. No se modificó código. |
| **Qué es** | Inventario de todo lo reutilizable del CRM: componentes de UI, hooks y helpers, funciones de negocio, validaciones, tipos, errores y clientes de datos. Cada entrada: ruta, qué hace, firma real y un ejemplo de uso. |
| **Cómo se construyó** | 5 exploraciones en paralelo (una por categoría) + extracción de las **409 exportaciones** del módulo con el compilador TypeScript 5.9.3 del proyecto, usada para verificar firmas y corregir ejemplos. |
| **Complemento** | Los riesgos y la lectura en profundidad están en `docs/crm-diagnostico.md`; este documento es el mapa de "qué existe y cómo se usa". |
| **Features** | Desde 2026-12-01 (rama `feature/crm-feature-plantilla`) las features nuevas viven en una carpeta propia con entrada pública `index.ts` — anatomía y checklist en `docs/crm-feature-plantilla.md`. Migrada: `historial` (`@/features/crm/historial` exporta `ListarHistorialUseCase`, `useHistorial`, `EstadoHistorial`, `HistorialContactos`, `fechaDeHistorial`). Las entradas de la sección 1-3 de estos nombres apuntan a la ruta nueva; los índices de duplicados (sección 6) conservan las rutas de la base. |

**Cómo leer cada entrada**

```
### `Nombre` — `ruta:línea`
Qué / Props / Firma / Regla: una línea.
Ejemplo: snippet mínimo con nombres reales.
Uso: quién lo importa hoy | Dup: identificadores `DUP-<sección>-n` de los duplicados en los que participa (— si ninguno).
```

Convenciones: las rutas relativas a `src/features/crm/` salvo indicación; `path:line` apunta a la base indicada. Los identificadores de duplicado son `DUP-UI-n` (componentes), `DUP-HK-n` (hooks/helpers), `DUP-BIZ-n` (negocio), `DUP-TY-n` (validaciones/tipos), `DUP-DATA-n` (datos/infra). Cada sección cierra con su lista de duplicados y el **oficial** designado; al final hay un índice maestro y los duplicados que cruzan capas.

**Índice**

1. [Componentes de UI](#1-componentes-de-ui) — 32 componentes
2. [Hooks y helpers de presentación](#2-hooks-y-helpers-de-presentación) — 127 exportaciones
3. [Funciones de negocio (domain + application)](#3-funciones-de-negocio-domain--application) — 46 exportaciones
4. [Validaciones, tipos y errores](#4-validaciones-tipos-y-errores) — 67 exportaciones
5. [Clientes de datos e infraestructura](#5-clientes-de-datos-e-infraestructura) — 31 exportaciones
6. [Duplicados: índice maestro y cruzados](#6-duplicados-índice-maestro-y-cruzados) — 68 grupos
7. [Helpers de test reutilizables](#7-helpers-de-test-reutilizables) — 2 exports + 2 candidatos a consolidar

---

## 1. Componentes de UI

### `AltaPanel` — `src/features/crm/presentation/components/AltaPanel.tsx:57`
Qué: `'use client'`. Panel flotante `position: fixed` «Nueva empresa» (`aside role="dialog" aria-modal="false"`, `aria-labelledby`), 2 pasos (Empresa/Contacto) con `aria-current="step"`, autollenado SUNAT en fase de render, validación con foco al campo (`falla()`), dos POST (ficha + primera oportunidad) con affordance de reintento. Escape cierra salvo que haya un `aria-modal="true"` encima; foco inicial en `#alta-razon`. `hidden={oculto}` conserva el borrador.
Props: `Props { sectores: string[]; onCerrar: () => void; oculto: boolean; onCrearSector: (nombre: string) => Promise<string | { error: string }>; onCrear: (cuerpo: Record<string, unknown>) => Promise<Empresa | { error: string }>; onCrearOportunidad: (idEmpresa: string, cuerpo: Record<string, unknown>) => Promise<unknown | { error: string }>; inicial?: { razonSocial: string; ruc: string; contacto: string | null; telefono: string | null; correo: string | null } }`
Ejemplo:
```tsx
<AltaPanel
  sectores={nombresSector}
  oculto={alta === 'oculta'}
  onCerrar={cerrarPanel}
  onCrearSector={crearSectorPorNombre}
  onCrear={crearEmpresa}
  onCrearOportunidad={crearPrimeraOportunidad}
/>
```
Uso: CrmBoard.tsx:23, CrmVistas.tsx:6 | Dup: DUP-UI-1, DUP-UI-2, DUP-UI-10, DUP-UI-11

### `BusquedaDebounced` — `src/features/crm/presentation/components/BusquedaDebounced.tsx:22`
Qué: `'use client'`. Input de búsqueda con debounce 300 ms (`DEMORA_MS`), botón × (`aria-label="Limpiar búsqueda"`) que emite `''` de inmediato; `<label class="sr-only">`. El valor externo (`valor`) gana sobre el texto local (ajuste en render). Id fijo `busqueda-inactivas`.
Props: `BusquedaDebouncedProps { valor: string; onBusca: (texto: string) => void; etiqueta: string }`
Ejemplo:
```tsx
<BusquedaDebounced
  valor={filtros.q}
  onBusca={(q) => cambiarFiltros({ q })}
  etiqueta="Buscar por razón social, RUC o contacto"
/>
```
Uso: CrmInactivas.tsx:9 | Dup: DUP-UI-9

### `ContactoFields` — `src/features/crm/presentation/components/ContactoFields.tsx:27`
Qué: `'use client'`. Nombre*, teléfono (opcional, `inputMode="tel"`) y correo (`type="email"`) de un contacto; `aria-invalid` vía `invalido`; ids `${prefijo}-nombre|telefono|correo`. Exporta también `ContactoForm` y `CONTACTO_VACIO` (ContactoFields.tsx:5/11).
Props: `Props { prefijo: string; contacto: ContactoForm; onCambio: (c: ContactoForm) => void; invalido?: string | null; disposicion?: 'dos-columnas' | 'apilada' }` (default `'dos-columnas'`)
Ejemplo:
```tsx
<ContactoFields
  prefijo="det-c1"
  contacto={c}
  invalido={invalido}
  disposicion="apilada"
  onCambio={(nuevo) => cambiarContacto(i, { ...c, ...nuevo })}
/>
```
Uso: AltaPanel.tsx:13, DetalleForm.tsx:6 | Dup: DUP-UI-1

### `CrmBoard` — `src/features/crm/presentation/components/CrmBoard.tsx:92`
Qué: `'use client'`. Tablero kanban de 6 etapas (`<section aria-label data-etapa>` drop targets), búsqueda inline, `PanelDia`, chips «Fichas sin tarjeta», `aria-busy={loading}`, alerta de carga con Reintentar; orquesta AltaPanel/DetallePanel (`controlRef` → `intentarSalir`)/EntrantePanel/RegistrarContactoPanel/MedioDialog/MotivoDialog y toda la capa `fetch` (`post`/`patch`/`leerRespuesta`). Sin props: carga todo por su cuenta.
Props: `ninguno (función sin argumentos)`
Ejemplo:
```tsx
// CrmVistas.tsx
{vista === 'pipeline' ? <CrmBoard /> : <CrmInactivas … />}
```
Uso: CrmVistas.tsx:5 | Dup: DUP-UI-9

### `CrmCalendario` — `src/features/crm/presentation/components/CrmCalendario.tsx:53`
Qué: `'use client'`. Selector de fecha custom (S8): botón `aria-haspopup="dialog"`, pills de fechas rápidas (`aria-pressed`), pista `aria-live`, diálogo mensual `role="dialog" aria-modal="false"` con teclado ARIA datepicker (flechas, Home/End, PageUp/PageDown, Enter, Escape — restaura foco al botón), roving tabindex, días pasados `disabled`, `aria-current="date"` hoy. Usa `refs` internas (`boton`, `raiz`) + `escucharCierre`/`cerrarOtrosPopups`; no forwardea ref.
Props: `CrmCalendarioProps { id: string; label: string; value: string | null; hoy: string; marcados?: Record<string, EntradaAgenda[]>; onChange: (value: string) => void; invalid?: boolean; describedBy?: string }`
Ejemplo:
```tsx
<CrmCalendario
  id={`${base}-fec`}
  label="Cuándo"
  value={valor.fecha}
  hoy={hoy}
  marcados={marcados}
  onChange={(fecha) => onCambio({ ...valor, fecha })}
/>
```
Uso: ProximaAccionCampos.tsx:4 | Dup: DUP-UI-3

### `CrmCard` — `src/features/crm/presentation/components/CrmCard.tsx:75`
Qué: `'use client'`. Tarjeta `<article draggable tabIndex={0} data-empresa-id={idOportunidad}>` de una oportunidad: razón social, RUC o chip «Falta RUC», sector, etiqueta de estado (`etiquetaDeTarjeta`), próxima acción, motivo de pérdida, sugerencia (`role="group"`), botón Registrar actividad/Responder, flechas `aria-label="Mover … a …"` (visibles al hover/focus-within). Enter/Espacio abre la ficha.
Props: `Props { empresa: Empresa; oportunidad: Oportunidad; anterior: EtapaOportunidad | undefined; siguiente: EtapaOportunidad | undefined; onMover: (idOportunidad: string, etapa: EtapaOportunidad) => void; onEditarMedio: (o: Oportunidad) => void; onEditarMotivo: (o: Oportunidad) => void; onAbrir: (idEmpresa: string) => void; seleccionada: boolean; onDragStart: (ev: DragEvent<HTMLElement>, idOportunidad: string) => void; ahora: Date; hoy: string; onSugerencia: (idOportunidad: string, accion: 'perder' | 'seguir') => void; onRegistrar: (idOportunidad: string) => void }`
Ejemplo:
```tsx
<CrmCard
  empresa={e}
  oportunidad={o}
  anterior={ETAPAS_OPORTUNIDAD[idx - 1]}
  siguiente={ETAPAS_OPORTUNIDAD[idx + 1]}
  onMover={mover}
  onAbrir={abrirDetalle}
/>
```
Uso: CrmBoard.tsx:24 | Dup: —

### `CrmInactivas` — `src/features/crm/presentation/components/CrmInactivas.tsx:70`
Qué: `'use client'`. Vista «Inactivas»: control segmentado CRM/SIGLA (`role="group"`, `aria-pressed`), filtros (BusquedaDebounced, FiltroDropdown, chips estado/antigüedad), tablas con EncabezadoOrdenable, Paginador; estados carga/vacío/error con Reintentar. Toda la lógica de datos vive en `useInactivasCompletas`.
Props: `CrmInactivasProps { onCargado?: (total: number) => void; reloadKey?: number; onRegistrar: (idEmpresa: string) => void; onCrearFicha?: (cliente: ClienteSiglaSinFicha) => void }` (`reloadKey` default `0`)
Ejemplo:
```tsx
<CrmInactivas
  onCargado={setInactivasCount}
  reloadKey={recargas}
  onRegistrar={(idEmpresa) => void registro.abrir(idEmpresa)}
  onCrearFicha={(cliente) => void alta.abrir(cliente)}
/>
```
Uso: CrmVistas.tsx:7 | Dup: DUP-UI-8, DUP-UI-12

### `CrmSelect` — `src/features/crm/presentation/components/CrmSelect.tsx:35`
Qué: `'use client'`. Select-only combobox ARIA (S8/S9): botón `aria-haspopup="listbox"`, `<ul role="listbox">` con `aria-activedescendant`, flechas con wrap, Home/End, typeahead por letra, Enter/Espacio elige, Escape cierra y devuelve foco al botón, Tab cierra sin robar foco. Exporta `OpcionSelect<T>` (CrmSelect.tsx:8). Refs internas (`boton`, `lista`, `raiz`).
Props: `CrmSelectProps<T extends string> { id: string; label: string; value: T | null; options: OpcionSelect<T>[]; placeholder: string; onChange: (value: T) => void; invalid?: boolean; describedBy?: string; nota?: string }`
Ejemplo:
```tsx
<CrmSelect<Origen>
  id="alta-op-origen"
  label="¿Cómo nos conoció?"
  nota="(opcional)"
  value={opOrigen}
  options={ORIGEN_OPCIONES}
  placeholder="Elige una opción"
  onChange={setOpOrigen}
/>
```
Uso: AltaPanel.tsx:14, EntrantePanel.tsx:31, ProximaAccionCampos.tsx:5, RegistrarContactoPanel.tsx:25 | Dup: DUP-UI-3, DUP-UI-13

### `CrmViewTabs` — `src/features/crm/presentation/components/CrmViewTabs.tsx:38`
Qué: `'use client'`. `role="tablist"` controlado Pipeline/Inactivas con `role="tab" aria-selected`; badge ámbar de conteo solo cuando `inactivasCount > 0`. Exporta `type CrmVista` (CrmViewTabs.tsx:6).
Props: `CrmViewTabsProps { activeView: CrmVista; onViewChange: (view: CrmVista) => void; inactivasCount: number | null }`
Ejemplo:
```tsx
<CrmViewTabs activeView={vista} onViewChange={setVista} inactivasCount={inactivasCount} />
```
Uso: CrmVistas.tsx:8 | Dup: —

### `CrmVistas` — `src/features/crm/presentation/components/CrmVistas.tsx:23`
Qué: `'use client'`. Dueño del switch de vista `/crm`: tabs + `CrmBoard` o `CrmInactivas` (montaje perezoso), y desde los hooks `useRegistroDesdeInactivas`/`useAltaDesdeSigla` abre `RegistrarContactoPanel`/`AltaPanel` con `inicial` SIGLA. Sin props.
Props: `ninguno`
Ejemplo:
```tsx
// src/app/crm/page.tsx
export default function CrmPage() { return <CrmVistas />; }
```
Uso: src/app/crm/page.tsx:1 | Dup: —

### `DetalleForm` — `src/features/crm/presentation/components/DetalleForm.tsx:30`
Qué: `'use client'`. Campos editables de la ficha (razón social*, RUC, SectorSelect, notas) y lista de contactos (`<fieldset>` por contacto con `ContactoFields` apilada, «Hacer principal»/«Quitar» con `aria-label`, «Agregar contacto` deshabilitado en `MAX_CONTACTOS`). `<p role="status" class="sr-only">` anuncia cambios. El panel posee borrador/validación/guardado.
Props: `Props { borrador: Borrador; sectores: string[]; invalido: string | null; anuncio: string; onCambio: (b: Borrador) => void; onCrearSector: (nombre: string) => Promise<string | { error: string }>; onAgregar: () => void; onQuitar: (indice: number) => void; onHacerPrincipal: (indice: number) => void }`
Ejemplo:
```tsx
<DetalleForm
  borrador={borrador}
  sectores={sectores}
  invalido={invalido}
  anuncio={anuncio}
  onCambio={cambiar}
  onCrearSector={onCrearSector}
/>
```
Uso: DetallePanel.tsx:11 | Dup: DUP-UI-1

### `DetallePanel` — `src/features/crm/presentation/components/DetallePanel.tsx:105`
Qué: `'use client'`. Panel flotante de ficha (`aside role="dialog" aria-modal="false" aria-labelledby`): lectura (`DetalleVista`) o edición (`DetalleForm`); confirmación inline de cambios sin guardar (`role="alert"`, foco a «Seguir editando»), «Cambiar a cliente/prospecto», foco al título al abrir y restauración al «Editar»/campo previo. **Forwardea `controlRef: Ref<DetalleHandle>` vía `useImperativeHandle`** (`intentarSalir(accion)`). Hook interno `useAtencion` (señal SIGLA). Escape delega según `confirmando`.
Props: `Props { empresa: Empresa; empresas: Empresa[]; oportunidades: Oportunidad[]; sectores: string[]; controlRef: Ref<DetalleHandle>; onCerrar: () => void; onGuardar: (id: string, cuerpo: Record<string, unknown>) => Promise<Empresa | { error: string }>; onCambiarRelacion: (id: string, relacion: Relacion) => Promise<Empresa | { error: string }>; onCrearSector: (nombre: string) => Promise<string | { error: string }>; onCambiarMedio: (o: Oportunidad) => void; onEditarMotivo: (o: Oportunidad) => void; onGuardarRuc: (id: string, ruc: string, unir: boolean) => Promise<ResultadoRuc>; onRegistrar: (id: string) => void }`
Ejemplo:
```tsx
<DetallePanel
  key={detalleEmpresa.idEmpresa}
  empresa={detalleEmpresa}
  controlRef={detalleRef}
  onCerrar={cerrarDetalle}
  onGuardar={guardarEmpresa}
/>
```
Uso: CrmBoard.tsx:27 | Dup: DUP-UI-2

### `DetalleVista` — `src/features/crm/presentation/components/DetalleVista.tsx:59`
Qué: `'use client'`. Lectura de la ficha: `<dl>` (RUC con `RucFaltante`, sector, actividad SIGLA con `title`, último contacto), lista de oportunidades (`data-oportunidad-id`, chip de etapa, medio/motivo con enlaces «Cambiar medio»/«Editar motivo» — `conFoco()` enfoca el botón antes de abrir el diálogo), contactos con `tel:`/`mailto:`, `HistorialContactos`, notas.
Props: `Props { empresa: Empresa; oportunidades: Oportunidad[]; atencion: { estado: 'cargando' } | { estado: 'error' } | { estado: 'listo'; etiqueta: string; ultimaAtencion: string | null }; onCambiarMedio: (o: Oportunidad) => void; onEditarMotivo: (o: Oportunidad) => void; onGuardarRuc: (ruc: string, unir: boolean) => Promise<ResultadoRuc>; historial: EstadoHistorial; onReintentarHistorial: () => void; ahora: Date }`
Ejemplo:
```tsx
<DetalleVista
  empresa={empresa}
  oportunidades={misOportunidades}
  atencion={atencion}
  onCambiarMedio={onCambiarMedio}
/>
```
Uso: DetallePanel.tsx:12 | Dup: DUP-UI-1

### `EncabezadoOrdenable` — `src/features/crm/presentation/components/EncabezadoOrdenable.tsx:21`
Qué: `'use client'`. `<th scope="col" aria-sort>` con botón que cicla none → asc (texto) / desc (fechas) → opuesto; iconos ArrowUp/Down/UpDown.
Props: `EncabezadoOrdenableProps { etiqueta: string; campo: string; orden: string | null; direccion: 'asc' | 'desc' | null; onOrden: (campo: string, direccion: 'asc' | 'desc') => void }`
Ejemplo:
```tsx
<EncabezadoOrdenable
  etiqueta="Sin actividad"
  campo="abandono"
  orden={filtros.orden}
  direccion={filtros.direccion}
  onOrden={(campo, dir) => cambiarFiltros({ orden: campo, direccion: dir })}
/>
```
Uso: CrmInactivas.tsx:10 | Dup: —

### `EntrantePanel` — `src/features/crm/presentation/components/EntrantePanel.tsx:115`
Qué: `'use client'`. Panel flotante «Nos contactaron» (`aside role="dialog" aria-modal="false" aria-labelledby="crm-entrante-title"`): campo empresa con coincidencia CRM (`data-testid="entrante-coincidencia"`), RUC, sector (CrmSelect + `NuevoSectorBox`), `MedioPills`, contacto, origen, `ProximaAccionCampos`, vista previa `aria-live`. Escape cierra salvo modal encima; foco inicial en `#ent-razon`; foco devuelto al botón de sector al cerrar la caja. Incluye helpers locales no exportados `Campo` (label+control+error `aria-describedby`) y `Opcional`.
Props: `Props { empresas: Empresa[]; oportunidades: Oportunidad[]; sectores: Sector[]; hoy: string; onCerrar: () => void; onGuardado: (empresa: Empresa, oportunidad: Oportunidad, existente: boolean) => void; onCrearSector: (nombre: string, icono: IconoSector) => Promise<ResultadoSector> }`
Ejemplo:
```tsx
<EntrantePanel
  empresas={empresas}
  oportunidades={oportunidades}
  sectores={sectores}
  hoy={hoy}
  onCerrar={cerrarEntrante}
  onGuardado={entranteGuardado}
  onCrearSector={crearSector}
/>
```
Uso: CrmBoard.tsx:32 | Dup: DUP-UI-2, DUP-UI-5, DUP-UI-10

### `FiltroDropdown` — `src/features/crm/presentation/components/FiltroDropdown.tsx:25`
Qué: `'use client'`. Dropdown de filtro (S17): botón `aria-haspopup="listbox" aria-expanded` que muestra «etiqueta · valor», `<ul role="listbox" aria-label>` con `<button role="option" aria-selected>`; cierra al elegir, Escape y clic fuera. Sin manejo de flechas ni foco en la lista.
Props: `FiltroDropdownProps { etiqueta: string; opciones: OpcionDropdown[]; valor: string; onCambia: (valor: string) => void }` (`OpcionDropdown { valor: string; etiqueta: string }`)
Ejemplo:
```tsx
<FiltroDropdown
  etiqueta="Sector"
  valor={filtros.sector}
  onCambia={(sector) => cambiarFiltros({ sector })}
  opciones={[{ valor: '', etiqueta: 'Todos los sectores' }, ...crm.sectores.map((s) => ({ valor: s, etiqueta: s }))]}
/>
```
Uso: CrmInactivas.tsx:8 | Dup: DUP-UI-3, DUP-UI-13

### `HistorialContactos` — `src/features/crm/historial/presentation/HistorialContactos.tsx:51`
Qué: `'use client'`. Sección «Historial (N)»: timeline `<ol>` con icono de medio (`data-medio-icono title`), dirección, resultado, fecha Lima (`fechaDeHistorial`), chip de oportunidad (`data-oportunidad`); estados cargando (`role="status"`), error (`role="alert"` + Reintentar) y vacío.
Props: `Props { historial: EstadoHistorial; oportunidades: Pick<Oportunidad, 'idOportunidad' | 'nombre'>[]; onReintentar: () => void; ahora: Date }`
Ejemplo:
```tsx
<HistorialContactos
  historial={historial}
  oportunidades={oportunidades}
  onReintentar={onReintentarHistorial}
  ahora={ahora}
/>
```
Uso: DetalleVista.tsx:13 vía `@/features/crm/historial` (también importa `fechaDeHistorial`, HistorialContactos.tsx:41) | Dup: DUP-UI-1

### `ImportarEmpresas` — `src/features/crm/presentation/components/ImportarEmpresas.tsx:47`
Qué: `'use client'`. Página `/crm/importar` en 3 pasos (`<section aria-labelledby>`): plantilla, zona drop (`aria-busy`, input `hidden`), revisión (pills de resumen `aria-live`, checkbox «solo problemas», tabla con `caption sr-only` en `role="region" tabIndex=0`); foco al título de revisión al cargar; `useRouter().push('/crm')` tras importar. Sin props.
Props: `ninguno`
Ejemplo:
```tsx
// src/app/crm/importar/page.tsx
export default function ImportarEmpresasPage() { return <ImportarEmpresas />; }
```
Uso: src/app/crm/importar/page.tsx:1 | Dup: —

### `MedioDialog` — `src/features/crm/presentation/components/MedioDialog.tsx:22`
Qué: `'use client'`. Diálogo modal sobre `ModalFrame` con radios nativos visibles (`<fieldset><legend class="sr-only">`, excluye `otro`) para elegir el medio al entrar en Contactado o editarlo; error `role="alert"` con foco implícito vía `falla`.
Props: `Props { titulo: string; subtitulo: string; inicial: Medio | null; onCancelar: () => void; onGuardar: (medio: Medio) => Promise<string | null> }`
Ejemplo:
```tsx
<MedioDialog
  titulo="¿Cómo lo contactaste?"
  subtitulo={`${oportunidadDelDialogo.nombre} · ${empresaDelDialogo.razonSocial} pasa a “Contactado”.`}
  inicial={dialogo.inicial}
  onCancelar={cerrarDialogo}
  onGuardar={(medio) => guardarMedio(dialogo, medio)}
/>
```
Uso: CrmBoard.tsx:28 | Dup: DUP-UI-4

### `MedioPills` — `src/features/crm/presentation/components/MedioPills.tsx:58`
Qué: `'use client'`. Medio de contacto como píldoras (`<fieldset><legend class=LEYENDA>`) con radio invisible encima (`peer-focus-visible`); al elegir `otro` muestra «¿Cuál?» con `aria-invalid`/`aria-describedby` + error `role="alert"`. Exporta también **`PildoraRadio`** (MedioPills.tsx:25): `PildoraProps { name: string; value: string; marcada: boolean; onElegir: () => void; claseMarcada?: string; children: ReactNode }`.
Props: `Props { base: string; leyenda: string; medio: Medio; medioOtro: string; onMedio: (medio: Medio) => void; onMedioOtro: (texto: string) => void; error?: string }`
Ejemplo:
```tsx
<MedioPills
  base="reg"
  leyenda="Medio"
  medio={form.medio}
  medioOtro={form.medioOtro}
  onMedio={(medio) => cambiar({ medio })}
  onMedioOtro={(medioOtro) => cambiar({ medioOtro })}
/>
```
Uso: MedioPills → EntrantePanel.tsx:32, RegistrarContactoPanel.tsx:26; PildoraRadio → RegistrarContactoPanel.tsx:26 | Dup: DUP-UI-4, DUP-UI-5

### `ModalFrame` — `src/features/crm/presentation/components/ModalFrame.tsx:16`
Qué: `'use client'`. Diálogo centrado con backdrop (`fixed inset-0 z-50`), caja `role="dialog" aria-modal="true" aria-labelledby`; Escape (con `stopPropagation`) y mousedown en el backdrop cierran; foco entra en `input:checked, input, textarea, select, button` y vuelve al elemento previo al desmontar.
Props: `Props { titulo: string; subtitulo?: string; onCerrar: () => void; children: ReactNode }`
Ejemplo:
```tsx
<ModalFrame titulo="Motivo de la pérdida" subtitulo={subtitulo} onCerrar={onCancelar}>
  <form onSubmit={enviar} noValidate>…</form>
</ModalFrame>
```
Uso: MedioDialog.tsx:7, MotivoDialog.tsx:14 | Dup: DUP-UI-3

### `MotivoDialog` — `src/features/crm/presentation/components/MotivoDialog.tsx:24`
Qué: `'use client'`. Diálogo modal (`ModalFrame`) con radios nativos por categoría (`has-[:checked]`), detalles dinámicos según `MOTIVO_CAMPOS` (ids `${uid}-d1|d2`, foco al campo rechetado vía `falla`), notas, error `role="alert"`.
Props: `Props { subtitulo: string; inicial: Motivo | null; onCancelar: () => void; onGuardar: (motivo: Motivo) => Promise<string | null> }`
Ejemplo:
```tsx
<MotivoDialog
  subtitulo={`${empresaDelDialogo.razonSocial} · ${oportunidadDelDialogo.nombre}`}
  inicial={dialogo.inicial}
  onCancelar={cerrarDialogo}
  onGuardar={(motivo) => guardarMotivo(dialogo, motivo)}
/>
```
Uso: CrmBoard.tsx:29 | Dup: DUP-UI-1, DUP-UI-4

### `NuevoSectorBox` — `src/features/crm/presentation/components/NuevoSectorBox.tsx:34`
Qué: `'use client'`. Caja inline «Nuevo sector» (`role="group" aria-labelledby`): nombre (`autoFocus`, `aria-invalid`/`aria-describedby`, error `role="alert"`) + `role="radiogroup"` de 12 íconos (radios invisibles con `aria-label`); Escape cancela, Enter en el input agrega; duplicado local sin red. Exporta `type ResultadoSector` (NuevoSectorBox.tsx:10).
Props: `Props { base: string; sectores: Sector[]; error: string; onError: (mensaje: string) => void; onCrear: (nombre: string, icono: IconoSector) => Promise<ResultadoSector>; onCreado: (sector: Sector) => void; onCancelar: () => void }`
Ejemplo:
```tsx
<NuevoSectorBox
  base="ent"
  sectores={sectores}
  error={errorSector}
  onError={setErrorSector}
  onCrear={onCrearSector}
  onCreado={sectorCreado}
  onCancelar={cancelarCaja}
/>
```
Uso: EntrantePanel.tsx:33 (tipo también en CrmBoard.tsx:30) | Dup: DUP-UI-5, DUP-UI-6

### `Paginador` — `src/features/crm/presentation/components/Paginador.tsx:13`
Qué: `'use client'`. Paginador custom (S16): primera/anterior/siguiente/última con `aria-label` y `disabled` en bordes + indicador «Página X de Y».
Props: `PaginadorProps { pagina: number; paginas: number; onPagina: (pagina: number) => void }`
Ejemplo:
```tsx
<Paginador pagina={paginaCrm} paginas={crm.paginas} onPagina={setPaginaCrm} />
```
Uso: CrmInactivas.tsx:12 | Dup: —

### `PanelDia` — `src/features/crm/presentation/components/PanelDia.tsx:44`
Qué: `'use client'`. «Tu día» (`<section aria-label="Tu día">`): alertas agrupadas Vencidas / Vencen hoy / Sin respuesta, cada una un botón que enfoca la tarjeta o abre la ficha; devuelve `null` sin alertas; error `role="alert"` con Reintentar. Datos vía `useAlertasDia(reloadKey)`.
Props: `PanelDiaProps { reloadKey: number; onAbrir: (idOportunidad: string, idEmpresa: string) => void }`
Ejemplo:
```tsx
<PanelDia
  reloadKey={reloadKey}
  onAbrir={(idOportunidad, idEmpresa) => { /* foco tarjeta o abrirDetalle */ }}
/>
```
Uso: CrmBoard.tsx:33 | Dup: —

### `ProximaAccionCampos` — `src/features/crm/presentation/components/ProximaAccionCampos.tsx:40`
Qué: `'use client'`. Fieldset «Próxima acción»: `CrmSelect` (qué hacer, con «Sin próxima acción» si `!requerida`), detalle «¿Cuál?» opcional, `CrmCalendario`; cada error `role="alert"` enlazado por `describedBy`/`aria-describedby`.
Props: `Props { base: string; requerida: boolean; valor: AccionForm; onCambio: (valor: AccionForm) => void; hoy: string; marcados: Record<string, EntradaAgenda[]>; fallos: Fallos }`
Ejemplo:
```tsx
<ProximaAccionCampos
  base="reg"
  requerida={accionRequerida(seleccionada)}
  valor={form.accion}
  onCambio={(accion) => cambiar({ accion })}
  hoy={hoy}
  marcados={marcados}
  fallos={fallos}
/>
```
Uso: EntrantePanel.tsx:34, RegistrarContactoPanel.tsx:27 | Dup: DUP-UI-5

### `RegistrarContactoPanel` — `src/features/crm/presentation/components/RegistrarContactoPanel.tsx:136`
Qué: `'use client'`. Panel flotante «Registrar actividad» (`aside role="dialog" aria-modal="false" aria-labelledby="crm-registro-title"`): selector de oportunidad (excluye Perdida; «Actividad general»), tiles de dirección (radios invisibles `has-[:focus-visible]`), `MedioPills`, resultado/respondido con `PildoraRadio`, resumen, `ProximaAccionCampos`; vista previa `aria-live`. Foco inicial en `input:checked`; Escape salvo modal encima. Hook interno `useRegistrarActividad` (POST con validación de forma y toast).
Props: `Props { empresa: Empresa; empresas: Empresa[]; oportunidades: Oportunidad[]; oportunidadInicial: Oportunidad | null; direccion: Direccion; hoy: string; onCerrar: () => void; onGuardado: (empresa: Empresa, oportunidad: Oportunidad | null) => void }`
Ejemplo:
```tsx
<RegistrarContactoPanel
  key={registro.idOportunidad ?? registro.idEmpresa}
  empresa={registroEmpresa}
  oportunidadInicial={registroOportunidad ?? null}
  direccion={registro.direccion}
  hoy={hoy}
  onCerrar={() => cerrarRegistro()}
/>
```
Uso: CrmBoard.tsx:34, CrmVistas.tsx:9 | Dup: DUP-UI-2, DUP-UI-4, DUP-UI-5

### `RucFaltante` — `src/features/crm/presentation/components/RucFaltante.tsx:30`
Qué: `'use client'`. Chip «Falta RUC» + input inline (label `sr-only`, Enter guarda, `aria-invalid`/`aria-describedby`, consulta SUNAT con `role="status"`) y, ante conflicto, bloque `role="alert"` «¿Unir las dos fichas?» con foco en «Unir fichas» y vuelta al input al rechazar. Exporta `OtraEmpresa` y `ResultadoRuc` (RucFaltante.tsx:10/18).
Props: `Props { razonSocial: string; onGuardar: (ruc: string, unir: boolean) => Promise<ResultadoRuc> }`
Ejemplo:
```tsx
<RucFaltante
  razonSocial={e.razonSocial}
  onGuardar={(ruc, unir) => onGuardarRuc(empresa.idEmpresa, ruc, unir)}
/>
```
Uso: DetalleVista.tsx:14 (tipos también en CrmBoard.tsx:26, DetallePanel.tsx:9) | Dup: —

### `SectorSelect` — `src/features/crm/presentation/components/SectorSelect.tsx:18`
Qué: `'use client'`. `<select>` nativo de sector (único control nativo del módulo, con `INPUT`) + mini-forma «Nuevo sector» (Escape cierra, Enter agrega, `autoFocus`, foco devuelto al botón «Nuevo sector» al cerrar, duplicado local sin red).
Props: `Props { id: string; sectores: string[]; valor: string; onCambio: (sector: string) => void; onCrear: (nombre: string) => Promise<string | { error: string }> }`
Ejemplo:
```tsx
<SectorSelect
  id="det-sector"
  sectores={sectores}
  valor={b.sector}
  onCambio={(sector) => onCambio({ ...b, sector })}
  onCrear={onCrearSector}
/>
```
Uso: AltaPanel.tsx:16, DetalleForm.tsx:9 | Dup: DUP-UI-6

### `CampoSecreto` — `src/features/crm/presentation/components/configuracion/CampoSecreto.tsx:52`
Qué: `'use client'`. Campo secreto que nunca renderiza el valor: etiqueta + insignia Configurada/Sin configurar + máscara; modos reposo/reemplazando (`input type="password" autoComplete="new-password"`, `aria-invalid`/`aria-describedby`) / quitando (`role="group" aria-label="Confirmar quitar …"`); Escape vuelve a reposo; botones con `aria-label`. Exporta `VistaSecreto` (CampoSecreto.tsx:24). Usa `CLASES_*` de `./estilos`.
Props: `CampoSecretoProps { id: string; etiqueta: string; vista: VistaSecreto; guardando: boolean; error?: string | null; onGuardar: (valor: string | null) => Promise<boolean> }` (`error` default `null`)
Ejemplo:
```tsx
<CampoSecreto
  id="campo-token-apifacturacion"
  etiqueta="Token de apifacturacion"
  vista={vistaSecreto}
  guardando={guardandoToken}
  error={errorToken}
  onGuardar={guardarToken}
/>
```
Uso: configuracion/PanelApifacturacion.tsx:5 (tipo `VistaSecreto` en useConfigApifacturacion.ts:5) | Dup: DUP-UI-7

### `PanelApifacturacion` — `src/features/crm/presentation/components/configuracion/PanelApifacturacion.tsx:47`
Qué: `'use client'`. Tarjeta `<section aria-labelledby="titulo-apifacturacion">` de credenciales apifacturacion: insignia de estado, URL editable (`inputMode="url"`, error `role="alert"`, aviso OK), `CampoSecreto` para el token, «Probar conexión» con aviso de costo; todo el I/O en `useConfigApifacturacion`. Sin props.
Props: `ninguno`
Ejemplo:
```tsx
// src/app/configuracion/consulta-sunat/page.tsx
<PanelApifacturacion />
```
Uso: src/app/configuracion/consulta-sunat/page.tsx:1 | Dup: DUP-UI-7

### `CrmPage` (default) — `src/app/crm/page.tsx:3`
Qué: Página Next.js (Server Component) que solo renderiza `<CrmVistas />`; ruta gated por el proxy con permiso `crm`.
Props: `ninguno`
Ejemplo:
```tsx
export default function CrmPage() { return <CrmVistas />; }
```
Uso: ruta `/crm` (App Router) | Dup: —

### `ImportarEmpresasPage` (default) — `src/app/crm/importar/page.tsx:8`
Qué: Página Next.js (Server Component) que solo renderiza `<ImportarEmpresas />`; cae bajo `/crm` en el proxy.
Props: `ninguno`
Ejemplo:
```tsx
export default function ImportarEmpresasPage() { return <ImportarEmpresas />; }
```
Uso: ruta `/crm/importar` (App Router) | Dup: —

#### Duplicados en UI (y cuál debe ser el oficial)

- DUP-UI-1: Constantes de etiqueta/título/leyenda idénticas redeclaradas por archivo, frente a `crmUi.ETIQUETA_CAMPO` (crmUi.ts:59) y `crmUi.LEYENDA` (crmUi.ts:57) | AltaPanel.tsx:45 (`ETIQUETA`), AltaPanel.tsx:46 (`LEYENDA`), DetalleForm.tsx:25 (`ETIQUETA`), DetalleForm.tsx:26 (`TITULO`), ContactoFields.tsx:24 (`ETIQUETA`), DetalleVista.tsx:31 (`TITULO`), HistorialContactos.tsx:18 (`TITULO`), MotivoDialog.tsx:78 y MotivoDialog.tsx:98 (misma clase `ETIQUETA` inline), crmUi.ts:57, crmUi.ts:59 | Oficial: `crmUi.ETIQUETA_CAMPO` y `crmUi.LEYENDA` (`TITULO` es byte a byte `LEYENDA` sin `mb-0.5`); `DetalleVista.tsx:32` (`text-xs text-slate-500`) es otra cosa (`<dt>`), no duplicado.
- DUP-UI-2: Shell de panel lateral (aside `fixed right-0 w-[420px]` + header con `h2`/`p` + botón × `aria-label="Cerrar panel"` + pie `sticky bottom-0` con Cancelar/acción) ×4, a propósito sin `ModalFrame` (no modal, `aria-modal="false"`) | AltaPanel.tsx:189 (aside), AltaPanel.tsx:406 (pie `data-pie-alta`), DetallePanel.tsx:294, DetallePanel.tsx:369 y DetallePanel.tsx:419 (pies `data-pie-detalle` ×2), EntrantePanel.tsx:218, EntrantePanel.tsx:379 (`data-pie-entrante`), RegistrarContactoPanel.tsx:226, RegistrarContactoPanel.tsx:376 (`data-pie-registro`) | Oficial: ninguno hoy; extraer `PanelLateral` (header/pie con `data-pie-*`) en `crmUi` o un `.tsx` nuevo y adoptarlo en los cuatro.
- DUP-UI-3: Shell de diálogo/popup ×3 | ModalFrame.tsx:51 (`role="dialog" aria-modal="true"`, backdrop, foco y Escape), CrmCalendario.tsx:256 (`role="dialog" aria-modal="false"` sin backdrop, Escape propio), CrmSelect.tsx:176 (`<ul role="listbox">` absolute, `escucharCierre`), FiltroDropdown.tsx:60 (segundo `role="listbox"` con cierre propio ad-hoc) | Oficial: `ModalFrame` para modales; para popups no modales, `CrmSelect` (teclado completo) — `FiltroDropdown` debería reusar `CrmSelect` o al menos `escucharCierre`.
- DUP-UI-4: Grupos de opción única (radio/píldoras/tiles) ×3+1 | MedioDialog.tsx:56 (radios nativos visibles en `<label>` con `casilla`), MedioPills.tsx:29 (`PildoraRadio`, radio invisible `peer`), RegistrarContactoPanel.tsx:273 (tiles de dirección `TILE`, radio invisible), NuevoSectorBox.tsx:112 (radiogroup de íconos, radio invisible), MotivoDialog.tsx:106 (radios nativos `has-[:checked]`) | Oficial: `PildoraRadio` (MedioPills.tsx:25) como primitiva; los tiles de dirección y el radiogroup de íconos repiten su patrón «radio `absolute opacity-0` + `has-[:focus-visible]`».
- DUP-UI-5: Bloque «label + input + error `role="alert"` con `aria-describedby`» ×5 | EntrantePanel.tsx:92 (`Campo` render-prop, no exportado), RegistrarContactoPanel.tsx:337-368 (resumen con `ETIQUETA_CAMPO`), MedioPills.tsx:84-100 («¿Cuál?»), ProximaAccionCampos.tsx:78-96 (detalle) y ProximaAccionCampos.tsx:57-65 (error de select), NuevoSectorBox.tsx:71-90, RucFaltante.tsx:155-170 | Oficial: ninguno exportado; `Campo` (EntrantePanel.tsx:92) es el más completo — promoverlo a `Campo.tsx` y reusarlo en los demás.
- DUP-UI-6: Dos contratos para crear un sector | NuevoSectorBox.tsx:10 (`ResultadoSector = Sector | { error; duplicado? }`, con icono; lo implementan CrmBoard.tsx:393 `crearSector`) vs SectorSelect.tsx:14 (`Promise<string | { error: string }>`, sin icono; CrmBoard.tsx:424 `crearSectorPorNombre` lo adapta) | Oficial: `ResultadoSector` (NuevoSectorBox.tsx:10) — es el que sabe de duplicados y devuelve la entidad; `SectorSelect` debería aceptarlo.
- DUP-UI-7: Insignia de estado «Configurado/Configurada» ×2 | configuracion/PanelApifacturacion.tsx:29 (`insigniaEstado`, texto «Configurado») vs configuracion/CampoSecreto.tsx:42 (`insigniaDe`, texto «Configurada»); mismas clases `emerald`/`slate` | Oficial: `insigniaDe` (CampoSecreto.tsx:42) — extraer `InsigniaEstado` con prop `texto` para concordar género.
- DUP-UI-8: Tabla de Inactivas con cabecera/vacío/carga/error/celdas duplicados por fuente (CRM vs SIGLA) | CrmInactivas.tsx:241 (error CRM) vs CrmInactivas.tsx:253 (error SIGLA), CrmInactivas.tsx:262 (carga) vs CrmInactivas.tsx:311, CrmInactivas.tsx:264 (vacío) vs CrmInactivas.tsx:313, CrmInactivas.tsx:276-326 (tabla) vs CrmInactivas.tsx:322-357, celdas `Sin actividad`/`Última atención` idénticas en CrmInactivas.tsx:293-303 y CrmInactivas.tsx:333-343 | Oficial: ninguno; extraer `TablaInactivas` con `columnas` parametrizadas (difiere solo en «Sector», «Último contacto» y el botón de acción).
- DUP-UI-9: Input de búsqueda del tablero sin debounce ni clase `INPUT`, con `id` ausente | CrmBoard.tsx:637-648 (`<input type="search" aria-label=…>` filtrando en cada tecla sobre `visibles`/`fichasSinTarjeta`) vs BusquedaDebounced.tsx:22 (300 ms, × para limpiar) | Oficial: `BusquedaDebounced` (hacer `id` prop, hoy fijo `busqueda-inactivas`) — en el tablero el debounce es solo UX local, no red.
- DUP-UI-10: Opciones de ORIGEN construidas dos veces | AltaPanel.tsx:48 (`ORIGEN_OPCIONES` sin icono/descripción) vs EntrantePanel.tsx:72 (`ORIGEN_OPCIONES` con `ORIGEN_ESTILO`) | Oficial: la de EntrantPanel.tsx:72 (más rica); mover a `crmUi`/`contactoForm` como `ORIGEN_OPCIONES` único.
- DUP-UI-11: Bloque «Consultando SUNAT…» + `mensaje` + chip `badgeSunat` de `useConsultaRuc` renderizado a mano ×2 | AltaPanel.tsx:285-297 vs RucFaltante.tsx:107-125 | Oficial: ninguno; extraer `EstadoSunat` (ambos consumen `useConsultaRuc`).
- DUP-UI-12: Chips/píldoras de filtro con `aria-pressed` y clases `border-sky-500 bg-sky-50 text-sky-600` ×3 dentro de CrmInactivas | CrmInactivas.tsx:135-153 (fuente CRM/SIGLA), CrmInactivas.tsx:162-178 (estado), CrmInactivas.tsx:181-195 (antigüedad) | Oficial: ninguno; un `ChipFiltro` local (misma clase que `CrmCalendario.tsx:228` para fechas rápidas).
- DUP-UI-13: Lista de opciones «valor/etiqueta» con tres formas incompatibles | CrmSelect.tsx:8 (`OpcionSelect<T>`), FiltroDropdown.tsx:7 (`OpcionDropdown { valor; etiqueta }`), SectorSelect.tsx:60 (`<option>` desde `string[]`) | Oficial: `OpcionSelect<T>` (CrmSelect.tsx:8); `FiltroDropdown` y `SectorSelect` deberían aceptarla.
- DUP-UI-14: Botón primario secundario «inline-flex h-8 rounded-lg border … hover:bg-slate-100» redeclarado | CrmCard.tsx:61 (`BOTON_REGISTRAR`), CrmCard.tsx:67 (`BOTON_SUG`), CrmCalendario.tsx:291 (botón «Cerrar» inline), SectorSelect.tsx:104 (botón «Agregar sector» inline, no usa `BOTON_PRIMARIO`), DetallePanel.tsx:381 («Descartar cambios» inline) | Oficial: `crmUi.BOTON_PRIMARIO`/`BOTON_SECUNDARIO` (crmUi.ts:64/67) con variantes `!h-8`/peligro.

Total componentes: 32

---

## 2. Hooks y helpers de presentación

*Rutas relativas a `src/features/crm/presentation/components/`. "Uso" lista los importadores actuales (sin tests).* Convención de retorno de los hooks de carga: `datos`/`vista` se conservan ante un fallo; el error viaja en un campo aparte.

### `DatosAlertas`, `useAlertasDia` — `useAlertasDia.ts:7`, `:25`
Qué: alertas pendientes del panel "Tu día"; refetch por `reloadKey` (tablero mutó) o botón de reintento. Estado interno no exportado (`EstadoHook` :12). GET `/api/crm/alertas`; valida `success`, `alertas[]` y `resumen` antes de guardar.
Firma: `export interface DatosAlertas { alertas: AlertaCrm[]; resumen: ResumenAlertas }` · `export function useAlertasDia(reloadKey: number): EstadoHook` → `{ datos: DatosAlertas | null; error: boolean; recargar: () => void }`
Ejemplo:
```ts
const { datos, error, recargar } = useAlertasDia(reloadKey);
if (error) return <BotonReintentar onClick={recargar} />;
```
Uso: PanelDia.tsx:45 (mencionado como patrón en useInactivasCompletas.ts:80 y useConfigApifacturacion.ts:11) | Dup: DUP-HK-1

### `EstadoAltaSigla`, `useAltaDesdeSigla` — `useAltaDesdeSigla.ts:9`, `:30`
Qué: puente "Solo en SIGLA" → alta prefilled (S11). `abrir` GET `/api/crm/sectores`; `crear` POST `/api/crm/empresas` y luego PATCH `/api/crm/empresas/{id}/relacion` `{relacion:'cliente'}` (si falla, la ficha queda como prospecto + `toast.error`); `crearSector` POST `/api/crm/sectores`; `crearOportunidad` POST `/api/crm/oportunidades`.
Firma: `export function useAltaDesdeSigla(onCreada: () => void): EstadoAltaSigla` → `{ fila: ClienteSiglaSinFicha | null; sectores: string[]; abrir: (fila: ClienteSiglaSinFicha) => Promise<void>; cerrar: () => void; crear: (cuerpo: Record<string, unknown>) => Promise<Empresa | { error: string }>; crearSector: (nombre: string) => Promise<string | { error: string }>; crearOportunidad: (idEmpresa: string, cuerpo: Record<string, unknown>) => Promise<unknown | { error: string }> }`
Ejemplo:
```ts
const alta = useAltaDesdeSigla(() => setRecargas((k) => k + 1));
await alta.abrir(filaSigla);
const r = await alta.crear(cuerpo); // {error} | Empresa
```
Uso: CrmVistas.tsx:28 | Dup: DUP-HK-1, DUP-HK-3

### `EstadoConsultaRuc`, `ConsultaRuc`, `useConsultaRuc` — `useConsultaRuc.ts:8`, `:16`, `:95`
Qué: consulta SUNAT compartida (T5/T6) con debounce 500 ms y `AbortController`; solo dispara con 11 dígitos. GET `/api/crm/ruc/{ruc}` → mapea 404→`no-encontrada`, 503→`no-configurada`, resto/red/cuerpo inusable→`error`. El estado visible se deriva en render (`useMemo`) asociando cada respuesta al RUC al que pertenece.
Firma: `export type EstadoConsultaRuc = { tipo: 'idle' } | { tipo: 'cargando' } | { tipo: 'encontrada'; datos: DatosSunat } | { tipo: 'no-encontrada'; mensaje: string } | { tipo: 'no-configurada'; mensaje: string } | { tipo: 'error'; mensaje: string }` · `export function useConsultaRuc(ruc: string): ConsultaRuc` → `{ estado: EstadoConsultaRuc; resetear: () => void }`
Ejemplo:
```ts
const { estado, resetear } = useConsultaRuc(ruc);
if (estado.tipo === 'encontrada') chip = badgeSunat(estado.datos);
```
Uso: AltaPanel.tsx, RucFaltante.tsx | Dup: DUP-HK-1 (modelo a seguir), DUP-HK-3

### `badgeSunat` — `useConsultaRuc.ts:65`
Qué: chip `"ACTIVO · HABIDO"`; verde si todo es positivo, rojo si algo es BAJA/SUSPENDIDO, neutro si no; `null` sin valores.
Firma: `export function badgeSunat(datos: DatosSunat): { texto: string; clase: string } | null`
Ejemplo:
```ts
const chip = badgeSunat(datos);
chip && <span className={chip.clase}>{chip.texto}</span>
```
Uso: AltaPanel.tsx, RucFaltante.tsx | Dup: —

### `EntranteGuardado`, `useEntrante` — `useEntrante.ts:10`, `:52`
Qué: registra un contacto entrante (POST `/api/crm/entrantes`) con bloqueo de doble envío (`enCurso` ref) y `toast.error`; resuelve `null` tras el fallo. Guards privados `esEmpresa`/`esOportunidad` (:18/:21) y `registrarEntrante` (:25) toleran cuerpo no-JSON.
Firma: `export interface EntranteGuardado { empresa: Empresa; oportunidad: Oportunidad; existente: boolean }` · `export function useEntrante()` → `{ guardando: boolean; registrar: (cuerpo: Record<string, unknown>) => Promise<EntranteGuardado | null> }`
Ejemplo:
```ts
const { guardando, registrar } = useEntrante();
const r = await registrar(cuerpoEntrante(form, destino));
if (r) onGuardado(r.empresa, r.oportunidad);
```
Uso: EntrantePanel.tsx | Dup: DUP-HK-1, DUP-HK-2, DUP-HK-14

### `EstadoHistorial`, `useHistorial` — `historial/presentation/useHistorial.ts:7`, `:23` (entrada pública: `@/features/crm/historial`)
Qué: historial de contactos de una empresa; refetch cuando cambia `version` (updatedAt), `versionOportunidades` o `reintentar`. GET `/api/crm/empresas/{idEmpresa}/historial`; cada resultado guarda su `clave` para no mostrar uno obsoleto.
Firma: `export type EstadoHistorial = { estado: 'cargando' } | { estado: 'error' } | { estado: 'listo'; interacciones: Interaccion[] }` · `export function useHistorial(idEmpresa: string, version: string, versionOportunidades = ''): EstadoHistorial & { reintentar: () => void }`
Ejemplo:
```ts
const { reintentar, ...historial } = useHistorial(id, empresa.updatedAt, versionOportunidades);
if (historial.estado === 'listo') <Lista items={historial.interacciones} />;
```
Uso: HistorialContactos.tsx, DetallePanel.tsx:146, DetalleVista.tsx | Dup: DUP-HK-1 (modelo a seguir)

### `SegmentoCrm`, `SegmentoSigla`, `EstadoInactivasCompletas`, `useInactivasCompletas` — `useInactivasCompletas.ts:28`, `:37`, `:44`, `:87`
Qué: carga ambas fuentes de la vista Inactivas (dos efectos :123/:152, cada uno con `viva` y clave `JSON.stringify(opciones)`); `reloadKey` refresca ambas, `recargarCrm`/`recargarSigla` solo una. GET `/api/crm/empresas/inactivas?{qs}` y `/api/crm/empresas/inactivas?fuente=sigla&{qs}` (serializador privado `opcionesAQuery` :61, sin `?` inicial).
Firma: `export function useInactivasCompletas(reloadKey: number, opcionesCrm: OpcionesInactivas, opcionesSigla: OpcionesInactivas): EstadoInactivasCompletas` → `{ crm: SegmentoCrm; cargandoCrm: boolean; errorCrm: string | null; sigla: SegmentoSigla; cargandoSigla: boolean; errorSigla: string | null; recargarCrm: () => void; recargarSigla: () => void }` (SegmentoCrm = `{ filas: EmpresaInactiva[]; sinInformacion: number; total: number; totalFuente: number; paginas: number; sectores: string[] }`; SegmentoSigla = `{ filas: ClienteSiglaSinFicha[]; total: number; totalFuente: number; paginas: number }`)
Ejemplo:
```ts
const inactivas = useInactivasCompletas(reloadKey, opcionesCrm, opcionesSigla);
const { crm, cargandoCrm, errorCrm, recargarCrm } = inactivas;
```
Uso: CrmInactivas.tsx:110 | Dup: DUP-HK-1

### `EstadoRegistro`, `useRegistroDesdeInactivas` — `useRegistroDesdeInactivas.ts:17`, `:33`
Qué: abre `RegistrarContactoPanel` desde Inactivas cargando en paralelo GET `/api/crm/empresas` + `/api/crm/oportunidades` (valida `success`); fija `hoy` con `hoyEnLima()`. Fallos → `toast.error`. Tipo interno `RegistroListo` :11.
Firma: `export function useRegistroDesdeInactivas(onGuardado: () => void): EstadoRegistro` → `{ listo: { empresa: Empresa; empresas: Empresa[]; oportunidades: Oportunidad[]; hoy: string } | null; abrir: (idEmpresa: string) => Promise<void>; cerrar: () => void; guardado: () => void }`
Ejemplo:
```ts
const registro = useRegistroDesdeInactivas(() => setRecargas((k) => k + 1));
await registro.abrir(idEmpresa); // luego <RegistrarContactoPanel {...registro.listo} />
```
Uso: CrmVistas.tsx:27 | Dup: DUP-HK-1, DUP-HK-4, DUP-HK-13

### `VistaApifacturacionUi`, `ResultadoPruebaUi`, `useConfigApifacturacion` — `configuracion/useConfigApifacturacion.ts:16`, `:23`, `:55`
Qué: toda la interacción de la pestaña consulta-sunat: GET y PUT `/api/crm/configuracion/apifacturacion` (`{url}` o `{token: string|null}`), POST `.../probar` (prueba de pago). Tras cada escritura sube `recargaKey` y recarga. Guard `esVista` :30; `leerError` :42.
Firma: `export function useConfigApifacturacion()` → `{ vista: VistaApifacturacionUi | null; vistaSecreto: VistaSecreto; cargando: boolean; errorCarga: string | null; urlBorrador: string; setUrlBorrador: Dispatch<SetStateAction<string>>; guardandoUrl: boolean; avisoUrl: string | null; errorUrl: string | null; guardarUrl: () => Promise<void>; guardandoToken: boolean; errorToken: string | null; guardarToken: (valor: string | null) => Promise<boolean>; probando: boolean; prueba: ResultadoPruebaUi | null; errorPrueba: string | null; probar: () => Promise<void> }` (VistaApifacturacionUi = `{ configurado: boolean; tokenMascarado: string | null; url: string; fuente: 'db' | 'env' | 'ninguna' }`; ResultadoPruebaUi = `{ ok: boolean; mensaje: string }`)
Ejemplo:
```ts
const cfg = useConfigApifacturacion();
const ok = await cfg.guardarToken(token); // string reemplaza, null elimina
cfg.probar(); // → cfg.prueba / cfg.errorPrueba
```
Uso: configuracion/PanelApifacturacion.tsx | Dup: DUP-HK-1, DUP-HK-3, DUP-HK-9

### Hooks internos de componentes (no exportados; solo firma)
- `function useAtencion(idEmpresa: string, version: string)` — `DetallePanel.tsx:64` (señal de atención SIGLA, clave `${idEmpresa}|${version}`; uso en :147).
- `function useRegistrarActividad()` — `RegistrarContactoPanel.tsx:107` → `{ guardando, registrar }`; mismo patrón que `useEntrante` (uso en :149). | Dup: DUP-HK-14

### Constantes de clase y mapas de etiquetas — `crmUi.ts`
`ETAPA_PUNTO: Record<EtapaOportunidad, string>` (:41) · `INPUT: string` (:50) · `INPUT_VALIDABLE: string` (:54, añade `aria-invalid:border-red-500…`) · `LEYENDA: string` (:57) · `ETIQUETA_CAMPO: string` (:59) · `ERROR_CAMPO: string` (:62) · `BOTON_PRIMARIO: string` (:64) · `BOTON_SECUNDARIO: string` (:67) · `ALERTA: string` (:70) · `MEDIO_ESTILO: Record<Medio, { icono: LucideIcon; chip: string; casilla: string }>` (:74) · `ACCION_ESTILO: Record<AccionTipo | 'ninguna', { icono: LucideIcon; descripcion: string }>` (:98) · `ORIGEN_ESTILO: Record<Origen, { icono: LucideIcon; descripcion: string }>` (:110) · `ICONO_SECTOR_ESTILO: Record<IconoSector, LucideIcon>` (:118) · `CAMPO_ELEGIBLE: { base; vacio; elegido; invalido; abierto }` `as const` (:187, control cerrado de menú/calendario).
Qué: sistema visual del tablero (tips Board). Todo string de Tailwind con variante `dark:`.
Ejemplo:
```ts
<Input className={INPUT_VALIDABLE} aria-invalid={!!fallos.resumen} />
<p className={ERROR_CAMPO}>{fallos.resumen}</p>
const Icono = MEDIO_ESTILO[medio].icono;
```
Uso: INPUT → MotivoDialog, DetalleForm, ContactoFields, SectorSelect, RucFaltante, AltaPanel · INPUT_VALIDABLE → ProximaAccionCampos, RegistrarContactoPanel, MedioPills, NuevoSectorBox, EntrantePanel · ALERTA → MotivoDialog, DetallePanel, ImportarEmpresas, RucFaltante, AltaPanel, MedioDialog · BOTON_* → MotivoDialog, RegistrarContactoPanel, ImportarEmpresas, NuevoSectorBox, SectorSelect, AltaPanel, MedioDialog, RucFaltante, DetallePanel, EntrantePanel · LEYENDA/ETIQUETA_CAMPO/ERROR_CAMPO → ProximaAccionCampos, RegistrarContactoPanel, MedioPills, EntrantePanel (+NuevoSectorBox, AltaPanel) · LEYENDA además en evaluacion-osteomuscular (3 páginas) · ETAPA_PUNTO → CrmBoard, DetalleVista · MEDIO_ESTILO → CrmCard, HistorialContactos, MedioPills, DetalleVista, MedioDialog · ACCION_ESTILO → ProximaAccionCampos · ORIGEN_ESTILO → EntrantePanel · CAMPO_ELEGIBLE → CrmSelect, CrmCalendario | Dup: DUP-HK-15

### `iconoDeSector`, `colorDeSector`, `lineasDeMotivo`, `textoMonto` — `crmUi.ts:134`, `:156`, `:167`, `:179`
Qué: icono Lucide del sector (`Tag` neutro si no tiene); color por posición en `SECTORES_INICIALES` o hash estable del nombre (`COLOR_INICIALES` :139, `COLOR_NUEVOS` :149); líneas "Ofrecimos: S/ 7,000" desde `MOTIVO_CAMPOS`; monto `es-PE`.
Firma: `export function iconoDeSector(icono: IconoSector | null): LucideIcon` · `export function colorDeSector(sector: string | null): string` · `export function lineasDeMotivo(o: Oportunidad): string[]` · `export function textoMonto(monto: number): string`
Ejemplo:
```ts
<span className={colorDeSector(e.sector)}><Icon className="h-3" />{e.sector}</span>; // Icon = iconoDeSector(e.icono)
lineasDeMotivo(o).map((l) => <p key={l}>{l}</p>); textoMonto(o.montoEstimado) // "S/ 12,000"
```
Uso: iconoDeSector → NuevoSectorBox, EntrantePanel · colorDeSector → CrmCard, DetalleVista · lineasDeMotivo → CrmCard, DetalleVista · textoMonto → CrmCard | Dup: —

### `cerrarOtrosPopups`, `escucharCierre` — `crmUi.ts:199`, `:207`
Qué: coordinación de popups (select, calendario) vía `CustomEvent 'crm:popup-abierto'` (`EVENTO_POPUP` :196) + `pointerdown` fuera de `raiz`; devuelve el cleanup del efecto.
Firma: `export function cerrarOtrosPopups(id: string): void` · `export function escucharCierre(id: string, raiz: { current: HTMLElement | null }, cerrar: () => void): () => void`
Ejemplo:
```ts
useEffect(() => escucharCierre(id, raizRef, () => setAbierto(false)), [id]);
// al abrir: cerrarOtrosPopups(id);
```
Uso: CrmSelect, CrmCalendario | Dup: —

### Constantes y aritmética de días — `fechas.ts`
`MESES_LARGOS: readonly string[]` (:11) · `DIAS_SEMANA: readonly ['lu','ma','mi','ju','vi','sá','do']` (:27, lunes primero) · `sumarDias(dia: string, n: number): string` (:38) · `sumarDiasHabiles(dia: string, n: number): string` (:50) · `esFinDeSemana: (dia: string) => boolean` (:60) · `primerDiaHabil(dia: string): string` (:63) · `diasEntre(desde: string, hasta: string): number` (:70) · `sumarMesesADia(dia: string, n: number): string` (:75, recorta a fin de mes) · `esPasada: (dia: string, hoy: string) => boolean` (:87, comparación lexicográfica).
Qué: los días viajan como `YYYY-MM-DD` y los meses como `YYYY-MM`; **toda la aritmética corre en UTC** (`aFecha` :29 con `Date.UTC`, `aTexto` :34 con `toISOString`) para que la zona local nunca corra un día. Ninguna lee el reloj: el llamador pasa `hoy`/`ahora`.
Ejemplo:
```ts
const vence = sumarDiasHabiles(hoy, 3);           // salta sáb y dom
const atraso = diasEntre(o.proximaAccion.fecha, hoy); // días enteros, negativo si futuro
```
Uso: CrmCalendario (todas) · sumarDiasHabiles → contactoForm.ts · diasEntre → HistorialContactos (+ application/calcularAlertas.ts copia propia) | Dup: DUP-HK-5, DUP-HK-8

### `hoyEnZona` — `fechas.ts:83`
Qué: día calendario de un instante en una zona IANA (`America/Lima` por defecto); única función que traduce instante→día. La noche tardía en Lima sigue siendo "hoy" de Lima (test `fechas.test.ts:83-88`: `2026-11-01T02:30Z` → `2026-10-31`). Semántica: el resto del módulo es UTC puro; Lima solo entra aquí (y en `hoyEnLima` de application).
Firma: `export function hoyEnZona(ahora: Date, zona = 'America/Lima'): string`
Ejemplo:
```ts
const hoy = hoyEnZona(new Date());          // hoy en Lima
const hoyUtc = hoyEnZona(new Date(), 'UTC');
```
Uso: HistorialContactos, CrmBoard | Dup: DUP-HK-4

### Formato — `fechas.ts`
`formatoCorto(dia: string): string` (:90, "sáb 31 oct") · `formatoLargo(dia: string): string` (:96, "sábado 31 de octubre de 2026", aria) · `formatoRelativo(iso: string, ahora: Date): string` (:103, "hace 25 min"/"hace 3 h"/"hace 2 d", usa instantes) · `nombreDelMes(mes: string): string` (:120, "noviembre 2026").
Ejemplo:
```ts
<time dateTime={dia} aria-label={formatoLargo(dia)}>{formatoCorto(dia)}</time>
<span>{formatoRelativo(o.faltaResponderDesde, ahora)}</span>
```
Uso: formatoCorto → CrmCard, HistorialContactos, CrmCalendario, CrmInactivas · formatoRelativo → etiquetas.ts, CrmInactivas · formatoLargo/nombreDelMes → CrmCalendario | Dup: DUP-HK-8

### Meses y semanas — `fechas.ts`
`mesDe: (dia: string) => string` (:112, `YYYY-MM`) · `sumarMeses(mes: string, n: number): string` (:114) · `semanasDelMes(mes: string): (string | null)[][]` (:126, lunes primero, `null` rellena) · `inicioDeSemana(dia: string): string` (:139, lunes).
Ejemplo:
```ts
const semanas = semanasDelMes(sumarMeses(mesDe(hoy), 1));
const lunes = inicioDeSemana(dia);
```
Uso: CrmCalendario | Dup: —

### Tipos y constantes de vuelo — `vuelo.ts`
`EASE = 'cubic-bezier(0.4, 0, 0.2, 1)'` (:2) · `Foco = { tipo: 'tarjeta' } | { tipo: 'flecha'; mover: string } | null` (:4) · `Captura` (:7: `{ id; origen: DOMRect; clon: HTMLElement | null; vecinas: Map<string, DOMRect>; foco: Foco; anima: boolean }`) · `Registro = Map<string, (conFoco: boolean) => void>` (:20, viajes en curso por id de empresa; cada entrada fuerza su fin).
Uso: CrmBoard.tsx:35, :118-121 | Dup: —

### `movimientoReducido`, `tarjetaDe`, `focoEnTarjeta`, `capturar`, `reproducir` — `vuelo.ts:22`, `:26`, `:35`, `:48`, `:106`
Qué: API FLIP del tablero. **Contrato DOM**: tarjeta = `[data-empresa-id]` (contiene el *idOportunidad*, ver CrmCard.tsx:103); columna = `section[data-etapa]`; flechas = `[data-mover="<etapa>"]` (también objetivo de foco); parpadeo = `data-destello="normal" | "reducido"` que el CSS anima y se retira en `animationend`; el clon viajero lleva `data-testid="crm-ghost" aria-hidden inert`. Flujo: `capturar(id, etapaDestino, focoPrevio?)` justo antes de reemplazar la lista (fotografía tarjeta y vecinas de ambas columnas, clona sin `data-empresa-id/tabindex/aria-current/draggable/data-destello`; `anima=false` con `prefers-reduced-motion` o sin `Element.animate`) → tras el render `reproducir(captura, registro)`: desliza vecinas (320 ms), esconde la tarjeta real, vuela el clon 380–760 ms (escala 1.04 al 50 %), y al terminar borra del registro, `destellar`, restaura foco (`restaurarFoco` :76). Sin animación solo parpadea en modo `'reducido'`.
Firma: `export function movimientoReducido(): boolean` · `export function tarjetaDe(id: string): HTMLElement | null` · `export function focoEnTarjeta(id: string): Foco` · `export function capturar(id: string, destino: string, focoPrevio?: Foco): Captura | null` · `export function reproducir(c: Captura, registro: Registro): void`
Ejemplo:
```ts
pendienteVuelo.current = capturar(id, nueva.etapa, focoPrevio); // antes de setOportunidades
// en el efecto posterior al render:
if (pendienteVuelo.current) reproducir(pendienteVuelo.current, vuelos.current);
```
Uso: CrmBoard.tsx:35, :172, :523 | Dup: —

### `TipoEtiqueta`, `EtiquetaTarjeta`, `etiquetaDeTarjeta` — `etiquetas.ts:4`, `:6`, `:20`
Qué: etiqueta de seguimiento de la tarjeta (S2) desde la oportunidad: `falta_responder` gana siempre (salvo perdida); en `contactado` → `sin_respuesta · n` o `conversamos`; otras abiertas solo cuentan intentos.
Firma: `export type TipoEtiqueta = 'conversamos' | 'sin_respuesta' | 'falta_responder' | 'intentos'` · `export interface EtiquetaTarjeta { tipo: TipoEtiqueta; texto: string }` · `export function etiquetaDeTarjeta(o: Oportunidad, ahora: Date): EtiquetaTarjeta | null`
Ejemplo:
```ts
const etiqueta = etiquetaDeTarjeta(o, ahora);
etiqueta && <span data-tipo={etiqueta.tipo}>{etiqueta.texto}</span>
```
Uso: CrmCard | Dup: —

### `sugerenciaVisible`, `textoSugerencia` — `etiquetas.ts:35`, `:39`
Qué: sugerencia "Pasar a Perdida" (≥ `UMBRAL_INTENTOS`, no cerrada, no descartada en ese mismo conteo) y su texto.
Firma: `export function sugerenciaVisible(o: Oportunidad): boolean` · `export const textoSugerencia = (o: Oportunidad): string => …`
Ejemplo:
```ts
{sugerenciaVisible(o) && <button>{textoSugerencia(o)}</button>}
```
Uso: CrmCard | Dup: DUP-HK-10

### `EstadoProximaAccion`, `estadoProximaAccion`, `faltaRuc` — `etiquetas.ts:42`, `:44`, `:51`
Qué: `ninguna | vencida | hoy | futura` comparando `proximaAccion.fecha` con `hoy` (cualquier etapa no cerrada, incluida `por_contactar`); `faltaRuc` lee `ruc === null` del join.
Firma: `export type EstadoProximaAccion = 'ninguna' | 'vencida' | 'hoy' | 'futura'` · `export function estadoProximaAccion(o: Oportunidad, hoy: string): EstadoProximaAccion` · `export const faltaRuc = (e: Empresa): boolean => e.ruc === null`
Ejemplo:
```ts
const st = estadoProximaAccion(o, hoy); // 'vencida' → borde rojo
faltaRuc(e) && <Chip>Falta RUC</Chip>
```
Uso: estadoProximaAccion → CrmCard · faltaRuc → CrmCard, DetalleVista | Dup: DUP-HK-6

### Tipos de formulario — `contactoForm.ts:19`, `:20`, `:39`, `:80`, `:109`, `:112`, `:223`
`CampoContacto = 'razon' | 'ruc' | 'otro' | 'dato' | 'resumen' | 'accion' | 'accionDetalle' | 'fecha'` · `Fallos = Partial<Record<CampoContacto, string>>` · `AccionForm { tipo: AccionTipo | 'ninguna' | null; detalle: string; fecha: string | null }` (`ninguna` = "Sin próxima acción", `null` = sin elegir) · `EntradaAgenda { idOportunidad; nombreOportunidad; nombreEmpresa: string }` · `ResultadoSaliente = 'conversamos' | 'no_contesto' | 'deje_mensaje'` · `RegistroForm { direccion; medio; medioOtro; resultado: ResultadoSaliente; respondido: boolean; resumen; accion: AccionForm }` · `EntranteForm { razonSocial; ruc; medio; medioOtro; persona; dato; necesita: string; origen: Origen | null; sector: string; accion: AccionForm }`.
Ejemplo:
```ts
const [form, setForm] = useState<RegistroForm>(() => registroInicial(o, direccion, hoy));
const [fallos, setFallos] = useState<Fallos>({});
```
Uso: CampoContacto/Fallos → RegistrarContactoPanel, EntrantePanel, ProximaAccionCampos · AccionForm → ProximaAccionCampos · EntradaAgenda → ProximaAccionCampos, RegistrarContactoPanel, CrmCalendario, EntrantePanel · RegistroForm/ResultadoSaliente → RegistrarContactoPanel · EntranteForm → EntrantePanel | Dup: —

### `primerFallo`, `mensajeDe` — `contactoForm.ts:23`, `:28`
Qué: primer campo rechazado según el orden del formulario; ejecuta un validador del servidor y devuelve su `DatosEmpresaInvalidosError.message` (re-propaga otros errores).
Firma: `export function primerFallo(fallos: Fallos, orden: readonly CampoContacto[]): CampoContacto | undefined` · `export function mensajeDe(comprobar: () => unknown): string | null`
Ejemplo:
```ts
const primero = primerFallo(fallos, ORDEN_REGISTRO); // → focus del DOM id
const ruc = mensajeDe(() => validarRuc(f.ruc));      // null si pasa
```
Uso: primerFallo → RegistrarContactoPanel, EntrantePanel · mensajeDe → interno | Dup: —

### Próxima acción — `contactoForm.ts:47`, `:52`, `:61`, `:73`, `:92`, `:193`
`accionRequerida(o: Oportunidad | null): boolean` (vinculada y no cerrada) · `accionInicialDe(o: Oportunidad | null, hoy: string): AccionForm` (la guardada si no venció; si no, vacía con fecha `sumarDiasHabiles(hoy, 1)`) · `validarAccion(a: AccionForm, hoy: string): Fallos` (pregunta a `validarProximaAccion` por tipo/detalle y luego por fecha; reparte a `accion`, `accionDetalle`, `fecha`) · `accionACuerpo(a: AccionForm): Record<string, string> | null` (cuerpo `proximaAccion`) · `agendaDe(oportunidades: Oportunidad[], nombreDeEmpresa: (idEmpresa: string) => string, excluirEmpresaId: string | null): Record<string, EntradaAgenda[]>` (acciones de tratos abiertos de *otras* empresas, por fecha) · `ORDEN_REGISTRO: readonly CampoContacto[]` (:193, `['otro','resumen','accion','accionDetalle','fecha']`).
Ejemplo:
```ts
const accion = accionInicialDe(o, hoy);
const fallos = validarAccion(form.accion, hoy);
body.proximaAccion = accionACuerpo(form.accion);
const agenda = agendaDe(oportunidades, (id) => nombreDe(id), empresa?.idEmpresa ?? null);
```
Uso: accionRequerida, ORDEN_REGISTRO → RegistrarContactoPanel · agendaDe → RegistrarContactoPanel, EntrantePanel · accionInicialDe/validarAccion/accionACuerpo → internos | Dup: —

### Registro de actividad — `contactoForm.ts:123`, `:136`, `:145`, `:152`, `:188`, `:200`, `:209`
`registroInicial(o: Oportunidad | null, direccion: Direccion, hoy: string): RegistroForm` · `resultadoDe(f: RegistroForm): Resultado` (saliente → `f.resultado`; entrante → `'respondido' | 'pendiente'`) · `etiquetaResumen(f: RegistroForm): { texto: string; opcional: boolean }` · `previaActividad(empresa: Empresa, o: Oportunidad | null, f: Pick<RegistroForm, 'direccion' | 'resultado' | 'respondido'>): string` (vista previa de lo que hará el guardado) · `validarMedio(medio: Medio, medioOtro: string): Fallos` (envuelve `validarMedioContacto`) · `validarRegistro(f: RegistroForm, o: Oportunidad | null, hoy: string): Fallos` · `cuerpoRegistro(f: RegistroForm, idOportunidad: string | null): Record<string, unknown>` (body de `POST /api/crm/empresas/[id]/actividades`).
Ejemplo:
```ts
const fallos = validarRegistro(form, oportunidad, hoy);
if (Object.keys(fallos).length === 0) await registrar(cuerpoRegistro(form, o?.idOportunidad ?? null));
<p>{previaActividad(empresa, o, form)}</p> <label>{etiquetaResumen(form).texto}</label>
```
Uso: todos → RegistrarContactoPanel (validarMedio interno) | Dup: DUP-HK-7; colisión de nombre con `application/validar.ts:112 validarMedio(valor: unknown): Medio`

### Entrante — `contactoForm.ts:238`, `:254`, `:257`, `:268`, `:274`, `:281`, `:311`, `:328`
`entranteInicial(hoy: string): EntranteForm` (medio `whatsapp`, origen `nose`, acción `responder` hoy) · `claveNombre = (nombre: string) => string` (trim, colapsa espacios, minúsculas; acentos intactos) · `empresaCoincidente(empresas: Empresa[], razonSocial: string, ruc: string): Empresa | null` (por nombre o RUC de 11 dígitos) · `partirDato(dato: string): { telefono?: string; correo?: string }` (`@` → correo) · `ORDEN_ENTRANTE: readonly CampoContacto[]` (:274) · `validarEntrante(f: EntranteForm, hoy: string): Fallos` (razón obligatoria; RUC solo si se tecleó; dato = teléfono de 9 dígitos o `isValidCorreo`; acción siempre requerida) · `cuerpoEntrante(f: EntranteForm, destino: Empresa | null = null): Record<string, unknown>` (body de `POST /api/crm/entrantes`; `sector` solo para ficha nueva) · `previaEntrante(destino: Empresa | null, ruc: string): string`.
Ejemplo:
```ts
const destino = empresaCoincidente(empresas, f.razonSocial, f.ruc);
const fallos = validarEntrante(f, hoy);
const r = await registrar(cuerpoEntrante(f, destino)); // useEntrante
```
Uso: todos → EntrantePanel (claveNombre, partirDato internos) | Dup: DUP-HK-12

### Tipos y claves de borrador — `detalleBorrador.ts:3`, `:11`, `:19`, `:28`, `:30`, `:32`, `:36`, `:61`
`ContactoBorrador { clave: number; nombre; telefono; correo: string }` · `Borrador { razonSocial; ruc; sector; notas: string; contactos: ContactoBorrador[] }` · `FalloDeValidacion { mensaje: string; campo: string }` (id DOM a enfocar) · `nuevaClave = (): number => contador++` (clave estable para inputs) · `idCampo = (clave: number, campo: 'nombre' | 'telefono' | 'correo') => string` (`det-c{clave}-{campo}`) · `contactoVacio(): ContactoBorrador` · `desdeEmpresa(e: Empresa): Borrador` · `estaSucio = (b: Borrador, e: Empresa) => boolean` (compara sin claves).
Ejemplo:
```ts
const [borrador, setBorrador] = useState<Borrador | null>(null);
setBorrador(desdeEmpresa(empresa)); // contactoVacio() para añadir; idCampo(c.clave,'nombre') para focus
{estaSucio(borrador, empresa) && <Guardar />}
```
Uso: Borrador/ContactoBorrador → DetalleForm · idCampo, contactoVacio, desdeEmpresa, estaSucio → DetallePanel | Dup: —

### `validar`, `aCuerpo` — `detalleBorrador.ts:64`, `:92`
Qué: validación de la ficha con los mensajes del servidor (razón, RUC 11 dígitos y único, 1–`MAX_CONTACTOS` contactos, teléfono 9 dígitos si se tecleó, correo `EMAIL_RE` :25) devolviendo el primer fallo; `aCuerpo` arma el body de `PATCH /api/crm/empresas/[id]` omitiendo vacíos (`ruc: null` si vacío).
Firma: `export function validar(b: Borrador, empresas: Empresa[], idActual: string): FalloDeValidacion | null` · `export function aCuerpo(b: Borrador): Record<string, unknown>`
Ejemplo:
```ts
const fallo = validar(borrador, empresas, empresa.idEmpresa);
if (fallo) { setFallo(fallo); document.getElementById(fallo.campo)?.focus(); return; }
await patch(`/api/crm/empresas/${empresa.idEmpresa}`, aCuerpo(borrador));
```
Uso: DetallePanel.tsx:274 (aCuerpo interno) | Dup: DUP-HK-11

### Constantes de la pestaña configuración — `configuracion/estilos.ts:13-39`
`CLASES_INPUT: string` (:13, con `aria-[invalid=true]`, `read-only`, `disabled`) · `CLASES_BOTON_PRIMARIO` (:16) · `CLASES_BOTON_SECUNDARIO` (:18) · `CLASES_BOTON_PELIGRO` (:20) · `CLASES_TARJETA` (:22) · `CLASES_ETIQUETA` (:25) · `CLASES_AYUDA` (:27) · `CLASES_ERROR_CAMPO` (:29) · `CLASES_AVISO_ERROR` (:31) · `CLASES_AVISO_OK` (:34) · `CLASES_AVISO_ADVERTENCIA` (:37). Todas `string`; anillo de foco común `ANILLO_FOCO` :9 y `motion-reduce:transition-none`.
Ejemplo:
```ts
<input className={CLASES_INPUT} aria-invalid={!!error} />
<button className={CLASES_BOTON_PRIMARIO} disabled={guardando}>Guardar</button>
<p className={CLASES_AVISO_ERROR} role="alert">{error}</p>
```
Uso: CampoSecreto, PanelApifacturacion (todos salvo PRIMARIO/SECUNDARIO/PELIGRO que solo usa CampoSecreto + PRIMARIO/TARJETA/AYUDA/AVISOS solo Panel) | Dup: DUP-HK-15

#### Duplicados en hooks/helpers (y cuál debe ser el oficial)
- DUP-HK-1: esqueleto fetch+loading+error con flag `viva`/`cancelled` y clave de recarga | useAlertasDia.ts:35 · useInactivasCompletas.ts:123 y :152 · useHistorial.ts:34 · useEntrante.ts:25 · useRegistroDesdeInactivas.ts:36 · useAltaDesdeSigla.ts:44/:93/:107 · useConfigApifacturacion.ts:70/:101/:122/:142 · CrmBoard.tsx:124-145 | Oficial: un `useCarga<T>(clave, fetcher)` que devuelva la **unión discriminada** de `useHistorial`/`useConsultaRuc` (`{estado:'cargando'|'error'|'listo', datos, reintentar}`) y guarde `clave` para descartar respuestas obsoletas; `datos` previos se conservan.
- DUP-HK-2: lectura de respuesta CRM `{ok, error, empresa, oportunidad}` + guards | CrmBoard.tsx:44 (def), :61, :74, :469, :490 · useEntrante.ts:25-48 · guards `esEmpresa`/`esOportunidad` useEntrante.ts:18/:21 ≡ RegistrarContactoPanel.tsx:103/:71 | Oficial: `useEntrante.ts` (guards con type predicate, cuerpo no-JSON tolerado); extraer a `presentation/http/leerRespuesta.ts`.
- DUP-HK-3: extraer `error` del cuerpo con texto de respaldo | useConfigApifacturacion.ts:42 `leerError` · ImportarEmpresas.tsx:37 `mensajeDeError` · inline useConsultaRuc.ts:132-134 · `body.error ?? …` useAltaDesdeSigla.ts:57/:96, useInactivasCompletas.ts:126/:160 | Oficial: `leerError(res, alternativa)` (valida tipo y no-vacío).
- DUP-HK-4: día calendario en Lima | fechas.ts:83 `hoyEnZona` · application/validar.ts:208 `hoyEnLima` (usado por useRegistroDesdeInactivas.ts:56) | Oficial: `hoyEnZona` (zona e instante parametrizados, testeado); `hoyEnLima` debería delegar.
- DUP-HK-5: `diasEntre` | fechas.ts:70 · application/calcularAlertas.ts:57 | Oficial: fechas.ts (exportado y testeado); si la capa application→presentation está vetada, mover ambos a un módulo neutro de fechas de dominio.
- DUP-HK-6: estado de la próxima acción | etiquetas.ts:44 (`!ETAPAS_CERRADAS`, incluye `por_contactar`) · calcularAlertas.ts:80-89 (`ETAPAS_ABIERTAS`, excluye `por_contactar`; `atraso === 0 ? 'accion_hoy' : 'accion_vencida'`) | Oficial: una función pura única en application (`estadoProximaAccion`) consumida por ambos; hay que decidir el caso `por_contactar`.
- DUP-HK-7: regla de intentos/etapa tras una actividad | contactoForm.ts:152 `previaActividad` · application/registrarActividad.ts:101 (por_contactar→contactado), :111 (`fallido ? n+1 : 0`), :114-117 (`faltaResponderDesde`) · registrarEntrante.ts:124 | Oficial: `calcularActividad` (application); la vista previa debe derivarse de un "prever" puro exportado por application, no re-implementarse.
- DUP-HK-8: listas de nombres de día | fechas.ts:8 `DIAS` (cortas, domingo primero) · fechas.ts:98 inline largas en `formatoLargo` · CrmCalendario.tsx:40 `NOMBRES_DIA` (largas, lunes primero) | Oficial: fechas.ts — exportar `DIAS_LARGOS` junto a `DIAS` e importar desde CrmCalendario.
- DUP-HK-9: estado como N `useState` vs unión discriminada | useConfigApifacturacion.ts:56-68 (13 `useState`) · useConsultaRuc.ts:8 / useHistorial.ts:7 | Oficial: unión discriminada por operación (`carga`, `guardarUrl`, `guardarToken`, `probar`).
- DUP-HK-10: visibilidad de la sugerencia "Pasar a Perdida" | application/resolverSugerencia.ts:9 `sugerenciaVisible` · etiquetas.ts:35 (idéntica, sin `Pick`) | Oficial: resolverSugerencia.ts (authority); etiquetas.ts debe re-exportarla.
- DUP-HK-11: regex de correo | detalleBorrador.ts:25 `EMAIL_RE` · AltaPanel.tsx:42 `EMAIL_RE` · auth/domain/correo.ts:12 `CORREO_PATTERN` (vía `isValidCorreo` en contactoForm.ts:295 y application) | Oficial: `isValidCorreo` (además exige `CORREO_MAX_LENGTH`).
- DUP-HK-12: clave de nombre (trim, espacios colapsados, minúsculas) | contactoForm.ts:254 `claveNombre` · application/registrarEntrante.ts:36 `clave` | Oficial: registrarEntrante.ts (el servidor decide coincidencias); exportar y consumir desde contactoForm.
- DUP-HK-13: carga paralela de listas `GET /api/crm/empresas` + `/api/crm/oportunidades` | CrmBoard.tsx:129-137 (lee `{empresas}` directo) · useRegistroDesdeInactivas.ts:38-52 (exige `success`) | Oficial: un helper compartido con la forma más estricta (valida `success` y arrays).
- DUP-HK-14: hook de guardado con `guardando` + ref `enCurso` + `toast.error` | useEntrante.ts:52 · RegistrarContactoPanel.tsx:107 `useRegistrarActividad` | Oficial: genérico `useGuardar(url, guards)` del que ambos sean casos.
- DUP-HK-15: dos sistemas de clases (board vs pestaña configuración) | crmUi.ts:50-72 (`INPUT`, `ERROR_CAMPO`, `ALERTA`, `BOTON_*`) · configuracion/estilos.ts:13-39 (`CLASES_*`, portado de agente-ia-crm; `rounded-lg`, anillo `focus-visible`) | Oficial: crmUi.ts para el CRM; estilos.ts es un legado a converger (ambos con `dark:`).
- Colisión de nombre (no duplicado): `validarMedio` contactoForm.ts:188 (form-level, `Fallos`) vs application/validar.ts:112 (`validarMedio(valor: unknown): Medio`, rechaza `'otro'` en cambios de etapa). Renombrar el de presentation a `validarMedioForm`.

Total exports catalogados: 127

---

## 3. Funciones de negocio (domain + application)

Bloque agrupado (tipos/constantes, cubiertos por otro explorador): `entities.ts` exporta las listas `ETAPAS_OPORTUNIDAD`, `RELACIONES`, `MEDIOS`, `DIRECCIONES`, `RESULTADOS`, `ACCIONES`, `ORIGENES`, `MOTIVO_CATEGORIAS`, `SECTORES_INICIALES`, `ICONOS_SECTOR`, `ICONOS_INICIALES`, sus `*_LABELS`, `ETAPAS_ABIERTAS`, `ETAPAS_CERRADAS`, `UMBRAL_MESES_INACTIVIDAD`, `UMBRAL_INTENTOS`, `MAX_CONTACTOS`, `MAX_NOMBRE_OPORTUNIDAD`, `MAX_SERVICIO_OPORTUNIDAD`, `MONTO_MAXIMO`, `MOTIVO_CAMPOS` y las interfaces `Motivo*`, `Contacto*`, `ProximaAccion`, `Interaccion`, `NuevaInteraccion`, `Empresa`, `CrearEmpresaDatos`, `EditarEmpresaDatos`, `MotivoDatos`, `DatosEmpresa`, `NuevaEmpresa`, `DatosOportunidad`, `NuevaOportunidad`, `EstadoOportunidad`, `SeguimientoOportunidad`, `Oportunidad`, `EntradaConfigCrm`, `AuditoriaConfigCrm`, `DatosSunat`, `Sector`; `actividadServicios.ts` exporta `ESTADOS_ATENCION`, `EstadoAtencion`, `ESTADO_ATENCION_LABELS`, `ActividadServicios`.

`application/validar.ts` (reglas cubiertas por otro explorador): `opcional(valor: string | null | undefined): string | null`; `validarDatosEmpresa(datos: CrearEmpresaDatos, repo: ICrmEmpresaRepository, excluirId?: string): Promise<DatosEmpresa>`; `validarDireccion(valor: string | null | undefined): string | null`; `validarMedio(valor: unknown): Medio`; `validarMedioContacto(medio: unknown, medioOtro: string | null | undefined): { medio: Medio; medioOtro: string | null }`; `validarResumen(valor: string | null | undefined, requerido: boolean): string | null`; `validarOrigen(valor: unknown): Origen | null`; `validarProximaAccion(o: unknown, opciones: { requerida: boolean; hoy: string }): ProximaAccion | null`; `hoyEnLima(now?: Date): string`; `validarRuc(valor: string | null | undefined): string`; `validarMotivo(raw: MotivoDatos | null | undefined): Motivo`; `validarNombreOportunidad(valor: unknown): string`; `validarServicioOportunidad(valor: unknown): string | null`; `validarMontoEstimado(valor: unknown): number | null`; `validarResponsable(...)`; `validarDatosOportunidad(datos: DatosOportunidadEntrada): DatosOportunidad`; tipo `DatosOportunidadEntrada`.

### `estadoActividadServicios` — `src/features/crm/domain/actividadServicios.ts:43`
Qué: deriva el estado de actividad de servicios desde SIGLA (nunca de llamadas/correos): no-cliente o sin RUC → `sin_informacion`; cliente con RUC sin atenciones → `pendiente_primera` (nunca "inactiva"); con atenciones, `sin_actividad` si `mesesEntre(ultimaAtencion, hoy) >= UMBRAL_MESES_INACTIVIDAD` (4), si no `reciente`. No lanza errores.
Firma: `(relacion: Relacion, actividad: ActividadServicios, hoy: Date): EstadoAtencion`
Ejemplo:
```ts
const estado = estadoActividadServicios(
  'cliente',
  { ultimaAtencion: '2025-01-15', ruc: '20512345678' },
  new Date('2026-10-31T00:00:00Z'),
); // 'sin_actividad'
```
Uso: `consultarAtencion.ts:36`, `listarEmpresasInactivas.ts:192,245` | Dup: —

### `mesesEntre` — `src/features/crm/domain/actividadServicios.ts:60`
Qué: meses completos entre `desde` y `hasta` en UTC (resta 1 si el día de `hasta` es menor); negativo si `hasta` es anterior.
Firma: `(desde: Date, hasta: Date): number`
Ejemplo:
```ts
mesesEntre(new Date('2026-06-10T00:00:00Z'), new Date('2026-10-31T00:00:00Z')); // 4
mesesEntre(new Date('2026-06-10T00:00:00Z'), new Date('2026-10-05T00:00:00Z')); // 3
```
Uso: `actividadServicios.ts:57`, `listarEmpresasInactivas.ts:200,256` | Dup: DUP-BIZ-7

### `esIconoSector` — `src/features/crm/domain/entities.ts:200`
Qué: type guard de la lista cerrada `ICONOS_SECTOR` (única función runtime en `entities.ts`).
Firma: `(valor: unknown): valor is IconoSector`
Ejemplo:
```ts
if (icono !== null && !esIconoSector(icono)) throw new Error('Ícono desconocido');
```
Uso: `sectores.ts:28` (CrearSectorUseCase) | Dup: —

### `CrearEmpresaUseCase` — `src/features/crm/application/crearEmpresa.ts:13`
Qué: crea solo la ficha (nunca una oportunidad); `relacion` por defecto `prospecto`, validada contra `RELACIONES`. Lanza `DatosEmpresaInvalidosError` (relación invocada o la que lance `validarDatosEmpresa`: campos, `RucDuplicadoError`).
Firma: `constructor(repo: ICrmEmpresaRepository)`; `execute(datos: CrearEmpresaDatos, opciones?: { relacion?: string }): Promise<Empresa>`
Ejemplo:
```ts
const repo = await getCrmDb();
const empresa = await new CrearEmpresaUseCase(repo).execute(
  { razonSocial: 'ACME SAC', ruc: '20512345678', contactos: [{ nombre: 'Ana', telefono: '987654321' }] },
  { relacion: 'cliente' },
);
```
Uso: `app/api/crm/empresas/route.ts:34` | Dup: —

### `ActualizarEmpresaUseCase` — `src/features/crm/application/actualizarEmpresa.ts:10`
Qué: edita ficha y reemplaza contactos; etapa/medio/motivo intactos. Lanza `EmpresaNotFoundError(id)` si no existe, luego errores de `validarDatosEmpresa`.
Firma: `constructor(repo: ICrmEmpresaRepository)`; `execute(id: string, datos: EditarEmpresaDatos): Promise<Empresa>`
Ejemplo:
```ts
const empresa = await new ActualizarEmpresaUseCase(await getCrmDb())
  .execute(id, { razonSocial: 'ACME SAC', ruc: null, contactos: [{ nombre: 'Ana' }] });
```
Uso: `app/api/crm/empresas/[id]/route.ts:24` | Dup: DUP-BIZ-1

### `ListarEmpresasUseCase` — `src/features/crm/application/listarEmpresas.ts:4`
Qué: delega en `repo.list()`; sin reglas.
Firma: `constructor(repo: ICrmEmpresaRepository)`; `execute(): Promise<Empresa[]>`
Ejemplo:
```ts
const empresas = await new ListarEmpresasUseCase(await getCrmDb()).execute();
```
Uso: `app/api/crm/empresas/route.ts:14` | Dup: —

### `ListarHistorialUseCase` — `src/features/crm/historial/application/listarHistorial.ts:7` (entrada pública: `@/features/crm/historial`; depende de `IHistorialRepository = Pick<ICrmEmpresaRepository, 'getById' | 'listInteracciones'>`, `historial/domain/ports.ts:9`)
Qué: historial de interacciones de la empresa, las más nuevas primero; lanza `EmpresaNotFoundError`.
Firma: `constructor(repo: ICrmEmpresaRepository)`; `execute(idEmpresa: string): Promise<Interaccion[]>`
Ejemplo:
```ts
const interacciones = await new ListarHistorialUseCase(await getCrmDb()).execute(idEmpresa);
```
Uso: `app/api/crm/empresas/[id]/historial/route.ts:17` | Dup: DUP-BIZ-1

### `CompletarRucUseCase` — `src/features/crm/application/completarRuc.ts:24`
Qué: añade RUC a ficha "Falta RUC". RUC libre → `update`; RUC de otra empresa con `unir:false` → `RucDeOtraEmpresaError`; con `unir:true` → `repo.fusionar` (origen desaparece, notas anexadas), rechazado antes de escribir si supera `MAX_CONTACTOS`. Lanza `DatosEmpresaInvalidosError` (validarRuc, límite de contactos) y `EmpresaNotFoundError`.
Firma: `constructor(repo: ICrmEmpresaRepository)`; `execute(idEmpresa: string, ruc: string, opciones: { unir: boolean }): Promise<Empresa>`
Ejemplo:
```ts
const empresa = await new CompletarRucUseCase(await getCrmDb())
  .execute(idEmpresa, '20512345678', { unir: false });
```
Uso: `app/api/crm/empresas/[id]/ruc/route.ts:27` | Dup: DUP-BIZ-1

### `ConsultarRucUseCase` — `src/features/crm/application/consultarRuc.ts:12`
Qué: valida el RUC primero (`validarRuc` → `DatosEmpresaInvalidosError`, evita el pago de una consulta) y delega en el servicio SUNAT; los errores del servicio (503/404/502) se propagan tal cual.
Firma: `constructor(servicio: IConsultaRucServicio)`; `execute(ruc: string): Promise<DatosSunat>`
Ejemplo:
```ts
const servicio = new ApiFacturacionCliente(...); // infraestructura
const datos = await new ConsultarRucUseCase(servicio).execute('20512345678');
```
Uso: `app/api/crm/ruc/[ruc]/route.ts:46` | Dup: —

### `CrearOportunidadUseCase` — `src/features/crm/application/crearOportunidad.ts:28`
Qué: crea un trato de una empresa EXISTENTE sin tocar su `relacion`. Valida datos antes que la existencia; etapa por defecto `por_contactar` (`EtapaInvalidaError` si no está en `ETAPAS_OPORTUNIDAD`); si inicia más adelante exige medio vía `validarMedioContacto`; lanza `EmpresaNotFoundError`. No lanza `OportunidadNotFoundError`.
Firma: `constructor(empresas: ICrmEmpresaRepository, oportunidades: ICrmOportunidadRepository)`; `execute(idEmpresa: string, datos: CrearOportunidadDatos): Promise<Oportunidad>`
Ejemplo:
```ts
const o = await new CrearOportunidadUseCase(await getCrmDb(), await getCrmOportunidadesDb())
  .execute(idEmpresa, { nombre: 'Chequeo anual', etapa: 'contactado', medio: 'llamada' });
```
Uso: `app/api/crm/oportunidades/route.ts:35` | Dup: DUP-BIZ-1

### `EditarOportunidadUseCase` — `src/features/crm/application/editarOportunidad.ts:13`
Qué: edita nombre/responsable/origen/servicio/monto; etapa, medio, motivo y seguimiento intactos. Valida primero; `OportunidadNotFoundError` lo lanza el repo en `updateDatos`.
Firma: `constructor(repo: ICrmOportunidadRepository)`; `execute(idOportunidad: string, datos: EditarOportunidadDatos): Promise<Oportunidad>`
Ejemplo:
```ts
const o = await new EditarOportunidadUseCase(await getCrmOportunidadesDb())
  .execute(idOportunidad, { nombre: 'Chequeo anual 2026' });
```
Uso: `app/api/crm/oportunidades/[id]/route.ts:23` | Dup: —

### `ListarOportunidadesUseCase` — `src/features/crm/application/listarOportunidades.ts:5`
Qué: delega en `repo.list()` (fuente del Kanban); sin reglas.
Firma: `constructor(repo: ICrmOportunidadRepository)`; `execute(): Promise<Oportunidad[]>`
Ejemplo:
```ts
const oportunidades = await new ListarOportunidadesUseCase(await getCrmOportunidadesDb()).execute();
```
Uso: `app/api/crm/oportunidades/route.ts:14` | Dup: —

### `seguimientoDe` — `src/features/crm/application/seguimiento.ts:3`
Qué: proyecta la oportunidad al shape `SeguimientoOportunidad` que exige `updateSeguimiento`, normalizando `medioOtro` a `null` si `medio !== 'otro'`.
Firma: `(o: Oportunidad): SeguimientoOportunidad`
Ejemplo:
```ts
const base = seguimientoDe(actual); // {...base, etapa: destino}
```
Uso: `actualizarSeguimiento.ts:41`, `moverOportunidad.ts:52`, `resolverSugerencia.ts:40` | Dup: DUP-BIZ-2

### `MoverOportunidadUseCase` — `src/features/crm/application/moverOportunidad.ts:31`
Qué: mueve la tarjeta a otra etapa coherente: `EtapaInvalidaError`, `OportunidadNotFoundError`; `perdida` exige `validarMotivo` (si no, motivo `null`); `por_contactar` limpia medio; `contactado` exige medio (`DatosEmpresaInvalidosError`); `ganada`/`perdida` limpian `proximaAccion`. Escribe por `updateSeguimiento` sin interacción.
Firma: `constructor(repo: ICrmOportunidadRepository)`; `execute(idOportunidad: string, etapa: string, extras?: MoverExtras): Promise<Oportunidad>`
Ejemplo:
```ts
const o = await new MoverOportunidadUseCase(await getCrmOportunidadesDb())
  .execute(id, 'perdida', { motivo: { categoria: 'precio', detalle1: 'S/ 7000' } });
```
Uso: `app/api/crm/oportunidades/[id]/etapa/route.ts:29` | Dup: DUP-BIZ-1, DUP-BIZ-2

### `ActualizarSeguimientoOportunidadUseCase` — `src/features/crm/application/actualizarSeguimiento.ts:13`
Qué: edita medio y/o motivo sin mover la tarjeta. Nada que tocar, medio en `por_contactar`, o motivo fuera de `perdida` → `DatosEmpresaInvalidosError`; `OportunidadNotFoundError` si no existe.
Firma: `constructor(repo: ICrmOportunidadRepository)`; `execute(idOportunidad: string, cambio: CambioSeguimiento): Promise<Oportunidad>`
Ejemplo:
```ts
const o = await new ActualizarSeguimientoOportunidadUseCase(await getCrmOportunidadesDb())
  .execute(id, { medio: 'whatsapp' });
```
Uso: `app/api/crm/oportunidades/[id]/seguimiento/route.ts:24` | Dup: DUP-BIZ-1, DUP-BIZ-2

### `sugerenciaVisible` — `src/features/crm/application/resolverSugerencia.ts:9`
Qué: `true` cuando `intentosSinRespuesta >= UMBRAL_INTENTOS` (3), etapa no cerrada y el conteo actual no fue descartado.
Firma: `(o: Pick<Oportunidad,'etapa'|'intentosSinRespuesta'|'sugerenciaDescartadaEn'>): boolean`
Ejemplo:
```ts
if (sugerenciaVisible(oportunidad)) mostrarBoton();
```
Uso: `resolverSugerencia.ts:36` | Dup: DUP-BIZ-12

### `ResolverSugerenciaUseCase` — `src/features/crm/application/resolverSugerencia.ts:28`
Qué: responde la sugerencia "3 intentos": acción distinta de `perder`/`seguir` → `DatosEmpresaInvalidosError`; `OportunidadNotFoundError`; también error si la sugerencia ya no corresponde. `perder` → `perdida` con motivo `no_contestan`, sin próxima acción ni falta responder; `seguir` → guarda `sugerenciaDescartadaEn`. Nunca escribe historial.
Firma: `constructor(repo: ICrmOportunidadRepository)`; `execute(idOportunidad: string, accion: string): Promise<Oportunidad>`
Ejemplo:
```ts
const o = await new ResolverSugerenciaUseCase(await getCrmOportunidadesDb()).execute(id, 'seguir');
```
Uso: `app/api/crm/oportunidades/[id]/sugerencia/route.ts:23` | Dup: DUP-BIZ-1

### `calcularAlertas` — `src/features/crm/application/calcularAlertas.ts:74`
Qué: alertas vivas por oportunidad: `accion_vencida`/`accion_hoy` si `proximaAccion.fecha <= hoy` en `ETAPAS_ABIERTAS`; `sin_responder` si `faltaResponderDesde` ≥ `HORAS_SIN_RESPONDER` (48 h) y etapa no cerrada. Descarta tratos sin empresa en la lista; orden vencidas (día más antiguo) → hoy (nombre) → sin responder (espera mayor). Sin errores.
Firma: `(oportunidades: Oportunidad[], empresas: Empresa[], hoy: string, ahora: Date): AlertaCrm[]`
Ejemplo:
```ts
const alertas = calcularAlertas(oportunidades, empresas, hoyEnLima(), new Date());
const resumen = resumenDeAlertas(alertas); // { vencidas, hoy, sinResponder }
```
Uso: `app/api/crm/alertas/route.ts:21` | Dup: DUP-BIZ-7 (diasEntre interno :57)

### `resumenDeAlertas` — `src/features/crm/application/calcularAlertas.ts:130`
Qué: cuenta alertas por clase en `ResumenAlertas` (`vencidas`, `hoy`, `sinResponder`).
Firma: `(alertas: AlertaCrm[]): ResumenAlertas`
Ejemplo:
```ts
resumenDeAlertas([{ clase: 'accion_hoy', ... }, { clase: 'sin_responder', ... }]); // {0,1,1}
```
Uso: `app/api/crm/alertas/route.ts:22` | Dup: —

### `calcularActividad` — `src/features/crm/application/registrarActividad.ts:90`
Qué: máquina de estados pura de una actividad ligada a un trato: rechaza `perdida`; `por_contactar` pasa a `contactado`; próxima acción requerida si la etapa queda abierta; resultado fallido (`no_contesto`/`deje_mensaje`) suma `intentosSinRespuesta`, conserva `faltaResponderDesde` y `sugerenciaDescartadaEn`; `pendiente` fija `faltaResponderDesde = now`; el resto limpia. Lanza `DatosEmpresaInvalidosError` (vía `validarActividad`, `validarMedioContacto`, `validarResumen`, `validarProximaAccion`).
Firma: `(previo: EstadoPrevio, datos: RegistrarActividadDatos, usuario: UsuarioSesion, hoy: string, now: Date): ActividadCalculada`
Ejemplo:
```ts
const { seguimiento, interaccion } = calcularActividad(
  oportunidad, { direccion: 'saliente', medio: 'llamada', resultado: 'no_contesto' },
  { sub: 'u1', nombre: 'Ana' }, hoy, new Date(),
);
```
Uso: `registrarActividad.ts:179` | Dup: —

### `RegistrarActividadUseCase` — `src/features/crm/application/registrarActividad.ts:157`
Qué: registra una actividad. Con `idOportunidad`: `OportunidadNotFoundError`, `OportunidadDeOtraEmpresaError` si no pertenece a la empresa, `EmpresaNotFoundError`, luego `calcularActividad` y UN `updateSeguimiento` (estado + historial atómicos). Con `null`: actividad general solo en historial (`addInteraccion`), sin próxima acción. Usa `RESULTADOS_POR_DIRECCION` (`:40`, saliente: conversamos/no_contesto/deje_mensaje; entrante: pendiente/respondido) y `validarActividad` (`:62`, private).
Firma: `constructor(empresas: ICrmEmpresaRepository, oportunidades: ICrmOportunidadRepository)`; `execute(idEmpresa: string, idOportunidad: string | null, datos: RegistrarActividadDatos, usuario: UsuarioSesion, hoy: string, now?: Date): Promise<ResultadoActividad>`
Ejemplo:
```ts
const r = await new RegistrarActividadUseCase(await getCrmDb(), await getCrmOportunidadesDb())
  .execute(idEmpresa, null, { direccion: 'saliente', medio: 'correo', resultado: 'conversamos', resumen: 'Envió cotización' },
    { sub: 'u1', nombre: 'Ana' }, hoyEnLima());
```
Uso: `app/api/crm/empresas/[id]/actividades/route.ts:24` | Dup: DUP-BIZ-1

### `RegistrarEntranteUseCase` — `src/features/crm/application/registrarEntrante.ts:58`
Qué: contacto entrante: razón social obligatoria, teléfono o correo (9 dígitos / `isValidCorreo`), RUC opcional validado; busca empresa por RUC o nombre (`clave`, `:36`) y crea el trato en `contactado` con `faltaResponderDesde`, primera interacción `pendiente` y próxima acción obligatoria. Sector solo si la ficha es nueva (desconocido → `DatosEmpresaInvalidosError`). Lanza `DatosEmpresaInvalidosError`; no atómico (2–3 escrituras).
Firma: `constructor(empresas: ICrmEmpresaRepository, oportunidades: ICrmOportunidadRepository)`; `execute(datos: RegistrarEntranteDatos, usuario: UsuarioSesion, hoy: string, now?: Date): Promise<ResultadoEntrante>`
Ejemplo:
```ts
const r = await new RegistrarEntranteUseCase(await getCrmDb(), await getCrmOportunidadesDb())
  .execute({ razonSocial: 'ACME SAC', medio: 'whatsapp', telefono: '987654321', necesita: 'Chequeo anual',
    proximaAccion: { tipo: 'llamar', fecha: hoy } }, { sub: 'u1', nombre: 'Ana' }, hoy);
```
Uso: `app/api/crm/entrantes/route.ts:25` | Dup: DUP-BIZ-5, DUP-BIZ-11

### `ListarSectoresUseCase` — `src/features/crm/application/sectores.ts:5`
Qué: delega en `repo.listSectores()`; sin reglas.
Firma: `constructor(repo: ICrmEmpresaRepository)`; `execute(): Promise<Sector[]>`
Ejemplo:
```ts
const sectores = await new ListarSectoresUseCase(await getCrmDb()).execute();
```
Uso: `app/api/crm/sectores/route.ts:12` | Dup: —

### `limpiarSector` — `src/features/crm/application/sectores.ts:16`
Qué: trim y colapsa espacios internos; forma canónica de un nombre de sector.
Firma: `(nombre: string): string`
Ejemplo:
```ts
limpiarSector('  Minería   y Energía '); // 'Minería y Energía'
```
Uso: `sectores.ts:25`, `importarEmpresas.ts:49,74,100–114` | Dup: —

### `CrearSectorUseCase` — `src/features/crm/application/sectores.ts:21`
Qué: crea sector con ícono opcional: vacío o > `MAX_SECTOR` (50) → `DatosEmpresaInvalidosError`; ícono fuera de `ICONOS_SECTOR` → `DatosEmpresaInvalidosError`; duplicados los rechaza el repo.
Firma: `constructor(repo: ICrmEmpresaRepository)`; `execute(nombre: string, icono?: string | null): Promise<Sector>`
Ejemplo:
```ts
const s = await new CrearSectorUseCase(await getCrmDb()).execute('Minería y Energía', 'casco');
```
Uso: `app/api/crm/sectores/route.ts:31`, `importarEmpresas.ts:104` | Dup: —

### `problemaDeFila` — `src/features/crm/application/importarEmpresas.ts:35`
Qué: primer defecto de una fila Excel en orden de columnas (`Falta …`, RUC ≠ 11 dígitos, teléfono ≠ 9 dígitos, correo inválido, sector > 50); `null` si está bien.
Firma: `(f: FilaExcelEmpresa): string | null`
Ejemplo:
```ts
problemaDeFila({ fila: 2, razonSocial: 'ACME', ruc: '2051234567', sector: 'Minería', contacto: 'Ana', telefono: '987654321', correo: '' }); // 'El RUC debe tener 11 dígitos'
```
Uso: `importarEmpresas.ts:66` | Dup: DUP-BIZ-5, DUP-BIZ-11

### `evaluarImportacion` — `src/features/crm/application/importarEmpresas.ts:57`
Qué: evalúa cada fila solo lectura: `err` (problemaDeFila), `dup` (RUC ya en CRM o repetido en el archivo, con el número de fila), `ok` con `sectorNuevo` si el sector no existe. Sin errores.
Firma: `(filas: readonly FilaExcelEmpresa[], repo: ICrmEmpresaRepository): Promise<{ filas: FilaEvaluada[]; resumen: ResumenImportacion }>`
Ejemplo:
```ts
const { filas, resumen } = await evaluarImportacion(filas, await getCrmDb());
// resumen: { leidas, listas, errores, repetidas }
```
Uso: `app/api/crm/importar/vista-previa/route.ts:16`, `importarEmpresas.ts:94` | Dup: —

### `ImportarEmpresasUseCase` — `src/features/crm/application/importarEmpresas.ts:90`
Qué: importa las filas `ok` como fichas `prospecto` con un contacto principal; crea antes los sectores nuevos vía `CrearSectorUseCase`; nunca genera oportunidades; ignora `RucDuplicadoError` por carrera. Propaga cualquier otro error del repo.
Firma: `constructor(repo: ICrmEmpresaRepository)`; `execute(filas: readonly FilaExcelEmpresa[]): Promise<ResultadoImportacion>`
Ejemplo:
```ts
const r = await new ImportarEmpresasUseCase(await getCrmDb()).execute(filas);
// { importadas, sectoresNuevos, omitidas }
```
Uso: `app/api/crm/importar/route.ts:19` | Dup: —

### `ConsultarAtencionUseCase` — `src/features/crm/application/consultarAtencion.ts:23`
Qué: "Última atención" leída en vivo de SIGLA por el puerto; sin RUC no consulta y devuelve nulls; lanza `EmpresaNotFoundError`.
Firma: `constructor(empresas: ICrmEmpresaRepository, atenciones: IAtencionesServicio)`; `execute(idEmpresa: string, hoy: string): Promise<AtencionEmpresa>`
Ejemplo:
```ts
const atencion = await new ConsultarAtencionUseCase(await getCrmDb(), await getCrmAtenciones())
  .execute(idEmpresa, hoyEnLima());
```
Uso: `app/api/crm/empresas/[id]/atencion/route.ts:23` | Dup: DUP-BIZ-1, DUP-BIZ-3

### `ListarEmpresasInactivasUseCase` — `src/features/crm/application/listarEmpresasInactivas.ts:173`
Qué: `execute`: clientes con RUC cuyo estado es `sin_actividad` o `pendiente_primera` (lectura bulk `ultimaAtencionPorRucs`), con `ultimoContactoCrm` bulk (`ultimaInteraccionPorEmpresas`), clientes sin RUC solo contados (`sinInformacion`), facetas `sectores`. `executeSigla`: clientes SIGLA dormidos sin ficha (`clientesConActividad`), mismos estados y orden. Sin errores propios. Helpers privados: `textoCoincide` (`:82`, substring en razón social/RUC/contacto), `pasaFiltros` (`:92`, estado/sector/contacto/mesesMin–Max excluye filas sin meses/q), `comparadorAbandonoBase` (`:107`, sin_actividad arriba, atención más antigua, nombre), `nulosPrimeroEnAsc` (`:117`), `comparar` (`:126`, orden `razonSocial`/`ultimaAtencion`/`ultimoContacto`/`abandono` con dirección), `paginar` (`:155`, `TAMANO_PAGINA` = 50). Tipos: `OpcionesInactivas`, `EmpresaInactiva`, `ListadoEmpresasInactivas`, `ClienteSiglaSinFicha`, `ListadoSiglaSinFicha`.
Firma: `constructor(empresas: ICrmEmpresaRepository, atenciones: IAtencionesServicio)`; `execute(hoy: string, opciones?: OpcionesInactivas): Promise<ListadoEmpresasInactivas>`; `executeSigla(hoy: string, opciones?: OpcionesInactivas): Promise<ListadoSiglaSinFicha>`
Ejemplo:
```ts
const uc = new ListarEmpresasInactivasUseCase(await getCrmDb(), await getCrmAtenciones());
const pagina = await uc.execute(hoyEnLima(), { estado: 'sin_actividad', orden: 'abandono', pagina: 1 });
const soloSigla = await uc.executeSigla(hoyEnLima());
```
Uso: `app/api/crm/empresas/inactivas/route.ts:57` | Dup: DUP-BIZ-3, DUP-BIZ-4

### `ConfigApifacturacion` (tipos y constantes) — `src/features/crm/application/configuracion/configApifacturacion.ts:20-35,46-58,162-185,274-279`
Qué: constantes `PREFIJO_CONFIG_APIFACTURACION`, `CLAVE_CONFIG_APIFACTURACION_TOKEN/URL`, `URL_APIFACTURACION_POR_DEFECTO`, `RUC_DE_PRUEBA` (`:35`), tipos `FuenteApifacturacion`, `ConfigApifacturacion`, `VistaApifacturacion`, `CampoApifacturacion`, `CambiosConfigApifacturacion`, `ResolverConfigApifacturacionDeps`, `GuardarConfigApifacturacionDeps`, `ResultadoPruebaApifacturacion`, `DepsPruebaApifacturacion`, `VariablesEntorno` (privado). **Alerta:** el archivo importa valores de infraestructura (`cifrarSecreto`, `descifrarSecreto`, `enmascararSecreto` de `infrastructure/config/cifradoSecretos`) y contiene un cliente HTTP propio.
Firma: `type VariablesEntorno = Record<string, string | undefined>`; `interface ResolverConfigApifacturacionDeps { config: Pick<ConfigCrmRepository,'listar'> }`; `interface GuardarConfigApifacturacionDeps { config: Pick<ConfigCrmRepository,'guardar'|'eliminar'>; env?: VariablesEntorno }`
Ejemplo:
```ts
const deps: ResolverConfigApifacturacionDeps = { config: await getCrmConfigRepository() };
```
Uso: rutas `configuracion/apifacturacion/**`, `ruc/[ruc]/route.ts:44` | Dup: —

### `codigoErrorConfig` — `src/features/crm/application/configuracion/configApifacturacion.ts:60`
Qué: nombre de clase del error para logs sin exponer mensajes (`'ERROR_DESCONOCIDO'` si no es `Error`).
Firma: `(error: unknown): string`
Ejemplo:
```ts
console.warn('falló', { error: codigoErrorConfig(err) });
```
Uso: interno del archivo | Dup: —

### `resolverDesdeFilas` — `src/features/crm/application/configuracion/configApifacturacion.ts:74`
Qué: token: fila secreta legible → `db`; ilegible → `null` SIN caer a env (estricto, warn); sin fila → `APIFACTURACION_TOKEN` → `env`; nada → `ninguna`. URL: fila no secreta no vacía, si no `URL_APIFACTURACION_POR_DEFECTO`. No lanza.
Firma: `(filas: EntradaConfigCrm[], env: VariablesEntorno): ConfigApifacturacion` (privado)
Ejemplo:
```ts
resolverDesdeFilas([{ clave: 'apifacturacion.url', valor: 'https://api.qa.example.com', esSecreto: false, actualizadoPor: 'u', actualizadoEn: new Date() }], {});
// { token: null, url: 'https://api.qa.example.com', fuente: 'ninguna' }
```
Uso: `resolverConfigApifacturacion` | Dup: —

### `resolverConfigApifacturacion` — `src/features/crm/application/configuracion/configApifacturacion.ts:115`
Qué: lee filas `apifacturacion.*` con `config.listar`; si la lectura falla, degrada a solo env con warn. Nunca lanza por token ausente.
Firma: `(deps: ResolverConfigApifacturacionDeps, env?: VariablesEntorno): Promise<ConfigApifacturacion>`
Ejemplo:
```ts
const config = await resolverConfigApifacturacion({ config: await getCrmConfigRepository() });
```
Uso: `app/api/crm/configuracion/apifacturacion/probar/route.ts:33`, `app/api/crm/ruc/[ruc]/route.ts:44` | Dup: —

### `vistaDeConfigApifacturacion` — `src/features/crm/application/configuracion/configApifacturacion.ts:132`
Qué: vista segura para el admin: `configurado`, `tokenMascarado` (nunca el valor), `url`, `fuente`.
Firma: `(config: ConfigApifacturacion): VistaApifacturacion`
Ejemplo:
```ts
vistaDeConfigApifacturacion({ token: 'abc', url: 'https://x', fuente: 'db' }); // { configurado: true, tokenMascarado: '…', url, fuente }
```
Uso: interno | Dup: —

### `leerVistaApifacturacion` — `src/features/crm/application/configuracion/configApifacturacion.ts:141`
Qué: compone `resolverConfigApifacturacion` + `vistaDeConfigApifacturacion`.
Firma: `(deps: ResolverConfigApifacturacionDeps, env?: VariablesEntorno): Promise<VistaApifacturacion>`
Ejemplo:
```ts
const vista = await leerVistaApifacturacion({ config: await getCrmConfigRepository() });
```
Uso: `app/api/crm/configuracion/apifacturacion/route.ts:39` | Dup: —

### `esUrlHttpValida` — `src/features/crm/application/configuracion/configApifacturacion.ts:179`
Qué: `true` solo si `new URL()` parsea y el protocolo es `http:` o `https:`.
Firma: `(valor: string): boolean`
Ejemplo:
```ts
esUrlHttpValida('https://api.apifacturacion.com'); // true
```
Uso: `GuardarConfigApifacturacionUseCase` | Dup: —

### `ErrorConfigApifacturacionInvalida` — `src/features/crm/application/configuracion/configApifacturacion.ts:157`
Qué: error de validación de config con `campo: 'url' | 'token'` y `name` propio.
Firma: `constructor(readonly campo: CampoApifacturacion, mensaje: string)`
Ejemplo:
```ts
throw new ErrorConfigApifacturacionInvalida('url', 'La URL debe ser una URL http(s) válida');
```
Uso: `GuardarConfigApifacturacionUseCase` | Dup: —

### `GuardarConfigApifacturacionUseCase` — `src/features/crm/application/configuracion/configApifacturacion.ts:188`
Qué: URL `undefined` conserva, vacía aplica la default, > 500 o inválida → `ErrorConfigApifacturacionInvalida`. Token: `''`/omitted conserva, `null` elimina la clave, en blanco → error, > 500 → error; se cifra ANTES de escribir (sin clave maestra no persiste nada). Escribe `config.guardar`/`eliminar`.
Firma: `constructor(deps: GuardarConfigApifacturacionDeps)`; `guardar(cambios: CambiosConfigApifacturacion, usuario: string): Promise<void>`
Ejemplo:
```ts
await new GuardarConfigApifacturacionUseCase({ config: await getCrmConfigRepository() })
  .guardar({ url: 'https://api.apifacturacion.com', token: 'nuevo-token' }, 'admin');
```
Uso: `app/api/crm/configuracion/apifacturacion/route.ts:75` | Dup: DUP-BIZ-8, DUP-BIZ-10

### `probarApifacturacion` — `src/features/crm/application/configuracion/configApifacturacion.ts:291`
Qué: UNA consulta real (de pago) `POST {url}/ruc/{RUC_DE_PRUEBA}` con token en form, timeout `min(timeoutMs, 10 s)` vía `AbortController`; sin token → `ok:false` sin llamar; 401/403, HTTP ≠ 2xx, JSON sin `razon_social`, timeout y fallo de red devuelven mensajes genéricos (el token nunca sale). **Alerta:** segundo cliente HTTP, con `esTimeout` (`:283`) y `esObjetoCrudo` (`:287`) privados.
Firma: `(config: ConfigApifacturacion, deps?: DepsPruebaApifacturacion): Promise<ResultadoPruebaApifacturacion>`
Ejemplo:
```ts
const res: ResultadoPruebaApifacturacion = await probarApifacturacion(
  { token: 'abc', url: 'https://api.apifacturacion.com', fuente: 'db' }, { timeoutMs: 2000 });
// { ok: true, mensaje: 'Consulta de prueba correcta: "…"' }
```
Uso: `app/api/crm/configuracion/apifacturacion/probar/route.ts:34` | Dup: DUP-BIZ-8, DUP-BIZ-9, DUP-BIZ-10

#### Duplicados en funciones de negocio (y cuál debe ser el oficial)
- DUP-BIZ-1: guarda `if (!(await repo.getById(id))) throw new XNotFoundError(id)` repetida por caso de uso | `actualizarEmpresa.ts:14`, `listarHistorial.ts:10`, `completarRuc.ts:29`, `consultarAtencion.ts:31`, `crearOportunidad.ts:44`, `moverOportunidad.ts:34`, `actualizarSeguimiento.ts:23`, `resolverSugerencia.ts:35`, `registrarActividad.ts:174,177,194` | Oficial: ninguno hoy; los repos SQL (`sqlServerCrmEmpresaRepository.ts:265-410`, `sqlServerCrmOportunidadRepository.ts:250-309`) ya lanzan lo mismo en update, así que el patrón en application sobra en los casos que escriben y solo es necesario en los de solo lectura (`listarHistorial`, `consultarAtencion`, `registrarGeneral`).
- DUP-BIZ-2: `medioOtro: medio === 'otro' ? actual.medioOtro : null` | `seguimiento.ts:7`, `actualizarSeguimiento.ts:41`, `moverOportunidad.ts:53` | Oficial: `seguimientoDe` (`seguimiento.ts:3`); los otros dos ya parten de `...seguimientoDe(actual)` y vuelven a calcular el mismo campo.
- DUP-BIZ-3: `new Date(\`${x}T00:00:00Z\`)` para anclar día Lima | `consultarAtencion.ts:36`, `listarEmpresasInactivas.ts:180,200,238,256`, `actividadServicios.ts:57` | Oficial: `aFecha` en `presentation/components/fechas.ts:31` (privado); exponerlo en domain y reutilizarlo.
- DUP-BIZ-4: comparadores de fecha con `?? ''` | `listarEmpresasInactivas.ts:111-112` (comparadorAbandonoBase), `:136` (ultimaAtencion), `:139-141` (ultimoContacto, con `a! < b!`) | Oficial: `comparadorAbandonoBase`; los otros dos casos de `comparar` pueden delegar en un único comparador de ISO strings con `nulosPrimeroEnAsc`.
- DUP-BIZ-5: validaciones de teléfono/correo/RUC reimplantadas en la importación | `importarEmpresas.ts:32,45-47` (RUC_RE, 9 dígitos, isValidCorreo) vs `validar.ts:217-223` y `registrarEntrante.ts:74-79` (mismas reglas con `DatosEmpresaInvalidosError`) | Oficial: `validar.ts`; extraer `esRucValido`/`esTelefonoValido` puras y que `problemaDeFila` las use para generar la nota.
- DUP-BIZ-6: día de hoy en Lima | `validar.ts:208` (`hoyEnLima`, Intl) vs `presentation/components/fechas.ts:83` (`hoyEnZona`, referencia) | Oficial: `hoyEnLima` para application (sin `use client`); la de presentation debería delegar en ella.
- DUP-BIZ-7: aritmética de fechas | `calcularAlertas.ts:57` (`diasEntre` privado), `actividadServicios.ts:60` (`mesesEntre`), `presentation/components/fechas.ts:70` (`diasEntre`, referencia) | Oficial: `diasEntre` de `fechas.ts:70` es idéntico; moverlo a domain (`actividadServicios.ts` o un `domain/fechas.ts`) y borrar el de calcularAlertas.
- DUP-BIZ-8: type guard de objeto plano | `configApifacturacion.ts:287` (`esObjetoCrudo`), `infrastructure/apifacturacion/clienteApifacturacion.ts:39` (`esObjetoCrudo`), `app/api/crm/_lib/http.ts:73` (`esObjeto`, referencia) | Oficial: `esObjeto` de `_lib/http.ts`; application no debería importar de app/, así que el destino es un utilitario compartido en `src/features/crm/domain`.
- DUP-BIZ-9: `esTimeout` + timeout 10 s | `configApifacturacion.ts:281-285` (`PROBE_TIMEOUT_MS`, `esTimeout`) vs `infrastructure/apifacturacion/clienteApifacturacion.ts:24,35-36` (`TIMEOUT_MS`, `esTimeout`) | Oficial: `clienteApifacturacion.ts` (referencia); la sonda debería reutilizar el cliente inyectándole un `fetch` de prueba en vez de reimplementar la llamada.
- DUP-BIZ-10: dos clientes HTTP para apifacturacion | `configApifacturacion.ts:303-335` (`probarApifacturacion`, POST `/ruc/{RUC_DE_PRUEBA}`) vs `infrastructure/apifacturacion/clienteApifacturacion.ts:58-93` (`ApiFacturacionCliente`, referencia, mismo POST `/ruc/{ruc}`) | Oficial: `ApiFacturacionCliente`; `probarApifacturacion` viola la dependencia application→infrastructure (importa `cifradoSecretos` y hace HTTP) y debería vivir en infrastructure o recibir un `IConsultaRucServicio`.
- DUP-BIZ-11: regex RUC `^\d{11}$` | `importarEmpresas.ts:32` (`RUC_RE`), `validar.ts:27` (`RUC_RE`) y `validar.ts:217` (`RUC_OPCIONAL_RE`, referencia) | Oficial: `validar.ts`; tres copias de la misma expresión.
- DUP-BIZ-12: `sugerenciaVisible` | `resolverSugerencia.ts:9` vs `presentation/components/etiquetas.ts:35` (misma regla con `cerrada` local, referencia) | Oficial: `resolverSugerencia.ts:9`; presentation debería importarla (CrmCard.tsx:214 usa la de application, etiquetas.ts la suya).

Total exports catalogados: 46

---

## 4. Validaciones, tipos y errores

### `opcional` — `src/features/crm/application/validar.ts:29`
Regla: recorta y normaliza a `string | null`; vacío/`undefined` → `null`. No lanza nada.
Firma: `export function opcional(valor: string | null | undefined): string | null`
Ejemplo:
```ts
const ruc = opcional(datos.ruc); // '' | undefined | null → null
if (ruc !== null && !RUC_RE.test(ruc)) throw new DatosEmpresaInvalidosError('El RUC debe tener 11 dígitos');
```
Uso: `validarDatosEmpresa`, `validarDireccion`, `validarMedioContacto`, `validarResumen`, `validarProximaAccion`, `validarMotivo`, `validarServicioOportunidad`, `validarResponsable`, `registrarEntrante.ts:70-86,142`, `importarEmpresas.ts:47,115` | Dup: DUP-TY-5

### `validarDatosEmpresa` — `src/features/crm/application/validar.ts:68`
Regla: razón social obligatoria; RUC opcional pero si se escribe debe pasar `^\d{11}$` (`RUC_RE` :27); 1..`MAX_CONTACTOS` (10) contactos con nombre obligatorio, teléfono opcional de 9 dígitos y correo `isValidCorreo`; sector opcional resuelto case-insensitive contra `repo.listSectores()`; `findByRuc` libre o perteneciente a `excluirId`; dirección vía `validarDireccion` (≤300). Lanza `DatosEmpresaInvalidosError` y `RucDuplicadoError` (:89).
Firma: `export async function validarDatosEmpresa(datos: CrearEmpresaDatos, repo: ICrmEmpresaRepository, excluirId?: string): Promise<DatosEmpresa>`
Ejemplo:
```ts
const validos = await validarDatosEmpresa(body, repo, id);
await repo.update(id, validos);
```
Uso: `crearEmpresa.ts:23`, `actualizarEmpresa.ts:15` | Dup: DUP-TY-1/2/3/4

### `validarDireccion` — `src/features/crm/application/validar.ts:97`
Regla: dirección fiscal opcional, recortada, `MAX_DIRECCION = 300` caracteres; lanza `DatosEmpresaInvalidosError`.
Firma: `export function validarDireccion(valor: string | null | undefined): string | null`
Ejemplo:
```ts
const direccion = validarDireccion('Av. Las Lomas 120, San Isidro           ');
```
Uso: `validarDatosEmpresa` (:91) | Dup: —

### `validarMedio` — `src/features/crm/application/validar.ts:112`
Regla: medio de un cambio de etapa/edición: `string` ∈ `MEDIOS` salvo `'otro'`; lanza `DatosEmpresaInvalidosError(MENSAJE_MEDIO)`.
Firma: `export function validarMedio(valor: unknown): Medio`
Ejemplo:
```ts
if (cambio.medio !== undefined) medio = validarMedio(cambio.medio);
```
Uso: `moverOportunidad.ts:41`, `actualizarSeguimiento.ts:31` | Dup: —

### `validarMedioContacto` — `src/features/crm/application/validar.ts:122`
Regla: medio de un contacto: `string` ∈ `MEDIOS` (4 valores, `'otro'` permitido); con `'otro'` exige «¿Cuál?» y lo limita a `MAX_MEDIO_OTRO = 40`; los demás fuerzan `medioOtro = null`. Lanza `DatosEmpresaInvalidosError`.
Firma: `export function validarMedioContacto(medio: unknown, medioOtro: string | null | undefined): { medio: Medio; medioOtro: string | null }`
Ejemplo:
```ts
const { medio, medioOtro } = validarMedioContacto(datos.medio, datos.medioOtro);
```
Uso: `registrarEntrante.ts:72`, `registrarActividad.ts:77`, `crearOportunidad.ts:43`, `contactoForm.ts:14` (cliente) | Dup: —

### `validarResumen` — `src/features/crm/application/validar.ts:141`
Regla: resumen opcional, recortado, ≤ `MAX_RESUMEN = 1000`; si `requerido` y vacío lanza `DatosEmpresaInvalidosError('Escribe un resumen de la conversación.')`.
Firma: `export function validarResumen(valor: string | null | undefined, requerido: boolean): string | null`
Ejemplo:
```ts
const resumen = validarResumen(datos.resumen, conversacion);
```
Uso: `registrarActividad.ts:79`, `registrarEntrante.ts:88`, `contactoForm.ts:14` | Dup: —

### `validarOrigen` — `src/features/crm/application/validar.ts:154`
Regla: `undefined | null | ''` → `null`; si no, `string` ∈ `ORIGENES` (4 valores) o lanza `DatosEmpresaInvalidosError('Elige cómo nos conoció.')`.
Firma: `export function validarOrigen(valor: unknown): Origen | null`
Ejemplo:
```ts
origen: validarOrigen(datos.origen),
```
Uso: `validarDatosOportunidad` (:326), `registrarEntrante.ts:87` | Dup: —

### `validarProximaAccion` — `src/features/crm/application/validar.ts:176`
Regla: `undefined | null` → `null` o, si `requerida`, lanza; si no, objeto con `tipo` ∈ `ACCIONES` (7), `detalle` opcional ≤ `MAX_DETALLE_ACCION = 80` y obligatorio cuando `tipo === 'otro'`, `fecha` día real `YYYY-MM-DD` (`FECHA_RE` + `esDiaReal`) ≥ `opciones.hoy` (comparación lexicográfica). Lanza `DatosEmpresaInvalidosError`.
Firma: `export function validarProximaAccion(raw: unknown, opciones: { requerida: boolean; hoy: string }): ProximaAccion | null`
Ejemplo:
```ts
const proximaAccion = validarProximaAccion(datos.proximaAccion, { requerida: abierta, hoy });
```
Uso: `registrarActividad.ts:103`, `registrarEntrante.ts:89`, `contactoForm.ts:14` | Dup: —

### `hoyEnLima` — `src/features/crm/application/validar.ts:208`
Regla: día calendario `YYYY-MM-DD` en `America/Lima` (`Intl.DateTimeFormat('en-CA')`). No lanza.
Firma: `export function hoyEnLima(now: Date = new Date()): string`
Ejemplo:
```ts
const alertas = calcularAlertas(oportunidades, empresas, hoyEnLima(), new Date());
```
Uso: rutas `alertas`, `empresas/[id]/atencion`, `empresas/[id]/actividades`, `entrantes`, `empresas/inactivas`; `useRegistroDesdeInactivas.ts:6`, `contactoForm.ts` | Dup: —

### `validarRuc` — `src/features/crm/application/validar.ts:220`
Regla: RUC digitado por el usuario: recortado y `RUC_OPCIONAL_RE = ^\d{11}$` (:217); lanza `DatosEmpresaInvalidosError('El RUC debe tener 11 dígitos.')`. Obligatorio en quien lo llama (vacío falla).
Firma: `export function validarRuc(valor: string | null | undefined): string`
Ejemplo:
```ts
const ruc = rucTxt === null ? null : validarRuc(rucTxt);
```
Uso: `consultarRuc.ts:17`, `completarRuc.ts:27`, `registrarEntrante.ts:86`, `contactoForm.ts:286` | Dup: DUP-TY-1 (oficial)

### `validarMotivo` — `src/features/crm/application/validar.ts:227`
Regla: objeto con `categoria` ∈ `MOTIVO_CATEGORIAS` (5); `detalle1/detalle2` ≤ 200 y obligatorios cuando `MOTIVO_CAMPOS[categoria].detalleX.requerido`; `notas` ≤ 300. Lanza `DatosEmpresaInvalidosError`.
Firma: `export function validarMotivo(raw: MotivoDatos | null | undefined): Motivo`
Ejemplo:
```ts
const motivo = destino === 'perdida' ? validarMotivo(extras.motivo) : null;
```
Uso: `moverOportunidad.ts:36`, `actualizarSeguimiento.ts:37` | Dup: DUP-TY-6 (guard `esMotivo`)

### `DatosOportunidadEntrada` — `src/features/crm/application/validar.ts:260`
Regla: interfaz (no valida): cuerpo crudo de oportunidad, todos los campos `unknown`.
Firma: `export interface DatosOportunidadEntrada { nombre: unknown; servicio?: unknown; responsableId?: unknown; responsableNombre?: unknown; origen?: unknown; montoEstimado?: unknown }`
Ejemplo:
```ts
const datos: DatosOportunidadEntrada = body as DatosOportunidadEntrada;
```
Uso: `validarDatosOportunidad`, `editarOportunidad.ts:4,7` (`EditarOportunidadDatos` = alias) | Dup: —

### `validarNombreOportunidad` — `src/features/crm/application/validar.ts:270`
Regla: nombre de trato obligatorio, recortado, ≤ `MAX_NOMBRE_OPORTUNIDAD = 120`; lanza `DatosEmpresaInvalidosError`.
Firma: `export function validarNombreOportunidad(valor: unknown): string`
Ejemplo:
```ts
nombre: validarNombreOportunidad(datos.nombre),
```
Uso: `validarDatosOportunidad` (:323) | Dup: —

### `validarServicioOportunidad` — `src/features/crm/application/validar.ts:280`
Regla: servicio de interés opcional (solo `string`), ≤ `MAX_SERVICIO_OPORTUNIDAD = 120`; lanza `DatosEmpresaInvalidosError`.
Firma: `export function validarServicioOportunidad(valor: unknown): string | null`
Ejemplo:
```ts
servicio: validarServicioOportunidad(datos.servicio),
```
Uso: `validarDatosOportunidad` (:327) | Dup: —

### `validarMontoEstimado` — `src/features/crm/application/validar.ts:289`
Regla: `undefined | null | ''` → `null`; si no, `number` finito > 0 y ≤ `MONTO_MAXIMO = 99_999_999`; lanza `DatosEmpresaInvalidosError`.
Firma: `export function validarMontoEstimado(valor: unknown): number | null`
Ejemplo:
```ts
montoEstimado: validarMontoEstimado(datos.montoEstimado),
```
Uso: `validarDatosOportunidad` (:328) | Dup: DUP-TY-12 (copia cliente en `AltaPanel.tsx:129-133`)

### `validarResponsable` — `src/features/crm/application/validar.ts:304`
Regla: `responsableId` y `responsableNombre` siempre juntos o siempre ausentes; lanza `DatosEmpresaInvalidosError('El responsable necesita id y nombre.')`.
Firma: `export function validarResponsable(id: unknown, nombre: unknown): { responsableId: string | null; responsableNombre: string | null }`
Ejemplo:
```ts
const { responsableId, responsableNombre } = validarResponsable(datos.responsableId, datos.responsableNombre);
```
Uso: `validarDatosOportunidad` (:321) | Dup: —

### `validarDatosOportunidad` — `src/features/crm/application/validar.ts:320`
Regla: compone responsable + nombre + origen + servicio + monto; pura (no lee repositorio). Lanza `DatosEmpresaInvalidosError`.
Firma: `export function validarDatosOportunidad(datos: DatosOportunidadEntrada): DatosOportunidad`
Ejemplo:
```ts
const base = validarDatosOportunidad(datos);
await this.repo.create(idEmpresa, { ...base, etapa, medio, medioOtro });
```
Uso: `crearOportunidad.ts:34`, `editarOportunidad.ts:19` | Dup: —

### Tipos

**`src/features/crm/domain/entities.ts`**
- `ETAPAS_OPORTUNIDAD` — :2 — 6 ids snake_case en orden de tablero: `por_contactar, contactado, en_seguimiento, cotizado, ganada, perdida`.
- `EtapaOportunidad` — :10 — unión derivada de `ETAPAS_OPORTUNIDAD`.
- `ETAPA_OPORTUNIDAD_LABELS` — :12 — `Record<EtapaOportunidad, string>` (Por contactar, Contactado, En seguimiento, Cotizado, Ganada, Perdida).
- `ETAPAS_ABIERTAS` — :22 — `readonly EtapaOportunidad[]` = contactado, en_seguimiento, cotizado.
- `ETAPAS_CERRADAS` — :25 — `readonly EtapaOportunidad[]` = ganada, perdida.
- `RELACIONES` — :28 — `prospecto | cliente` (2).
- `Relacion` — :29 — unión de `RELACIONES`.
- `RELACION_LABELS` — :31 — `Record<Relacion, string>` (Prospecto, Cliente).
- `UMBRAL_MESES_INACTIVIDAD` — :37 — `4` meses sin servicio → «Sin actividad reciente».
- `MEDIOS` — :40 — `llamada, correo, whatsapp, otro` (4).
- `Medio` — :41 — unión de `MEDIOS`.
- `MEDIO_LABELS` — :43 — `Record<Medio, string>`.
- `DIRECCIONES` — :51 — `saliente, entrante` (2).
- `Direccion` — :52 — unión de `DIRECCIONES`.
- `DIRECCION_LABELS` — :54 — `Record<Direccion, string>` (Nosotros contactamos / Nos contactaron).
- `RESULTADOS` — :60 — `conversamos, no_contesto, deje_mensaje, pendiente, respondido` (5).
- `Resultado` — :61 — unión de `RESULTADOS`.
- `RESULTADO_LABELS` — :63 — `Record<Resultado, string>`.
- `UMBRAL_INTENTOS` — :72 — `3` intentos fallidos seguidos → sugerencia de Perdido.
- `ACCIONES` — :75 — `responder, llamar, cotizar, info, whatsapp, reunion, otro` (7).
- `AccionTipo` — :76 — unión de `ACCIONES`.
- `ACCION_LABELS` — :78 — `Record<AccionTipo, string>`.
- `ORIGENES` — :89 — `nose, referido, conocia, internet` (4).
- `Origen` — :90 — unión de `ORIGENES`.
- `ORIGEN_LABELS` — :92 — `Record<Origen, string>`.
- `MAX_CONTACTOS` — :100 — `10` contactos por empresa.
- `MOTIVO_CATEGORIAS` — :103 — `precio, proveedor, sin_interes, no_contestan, otro` (5).
- `MotivoCategoria` — :110 — unión de `MOTIVO_CATEGORIAS`.
- `MOTIVO_LABELS` — :112 — `Record<MotivoCategoria, string>`.
- `MotivoCampo` — :120 — `{ label; resumen; requerido }` de un campo de detalle.
- `MOTIVO_CAMPOS` — :129 — `Record<MotivoCategoria, { detalle1?: MotivoCampo; detalle2?: MotivoCampo }>`: precio (2 campos, detalle1 requerido), proveedor (2 opcionales), sin_interes/no_contestan (ninguno), otro (detalle1 requerido).
- `SECTORES_INICIALES` — :146 — 6: Construcción, Minería y Energía, Fábrica y Producción, Transporte y Almacén, Comercio y Tiendas, Oficinas y Servicios.
- `ICONOS_SECTOR` — :156 — 12 claves: edificio, casco, pico, fabrica, camion, tienda, maletin, salud, agro, educacion, tecnologia, alimentos.
- `IconoSector` — :170 — unión de `ICONOS_SECTOR`.
- `ICONO_SECTOR_LABELS` — :172 — `Record<IconoSector, string>`.
- `ICONOS_INICIALES` — :188 — `readonly IconoSector[]` en orden de `SECTORES_INICIALES`: casco, pico, fabrica, camion, tienda, maletin.
- `Sector` — :191 — `{ nombre: string; icono: IconoSector | null }`.
- `esIconoSector` — :196 — type-guard `unknown → IconoSector`.
- `Motivo` — :200 — `{ categoria; detalle1; detalle2; notas }` validado.
- `Contacto` — :207 — `{ nombre: string | null; telefono: string | null; correo: string | null }` almacenado.
- `ProximaAccion` — :215 — `{ tipo: AccionTipo; detalle: string | null; fecha: 'YYYY-MM-DD' }`.
- `Interaccion` — :223 — fila de historial (idInteraccion, idEmpresa, idOportunidad, fecha, idUsuario, nombreUsuario, direccion, medio, medioOtro, resultado, resumen).
- `NuevaInteraccion` — :241 — interacción validada lista para guardar.
- `Empresa` — :255 — ficha permanente (idEmpresa, razonSocial, ruc 11 dígitos | null, sector, contactos, notas, direccion, relacion, createdAt, updatedAt).
- `ContactoDatos` — :273 — contacto crudo del API (`telefono?`, `correo?`).
- `CrearEmpresaDatos` — :281 — cuerpo crudo de empresa (ruc?, sector?, notas?, direccion? opcionales).
- `EditarEmpresaDatos` — :293 — `= CrearEmpresaDatos`.
- `MotivoDatos` — :296 — motivo crudo (`categoria: string`).
- `DatosEmpresa` — :304 — empresa validada que recibe el repositorio.
- `NuevaEmpresa` — :315 — `DatosEmpresa & { relacion: Relacion }`.
- `MAX_NOMBRE_OPORTUNIDAD` — :326 — `120`.
- `MAX_SERVICIO_OPORTUNIDAD` — :327 — `120`.
- `MONTO_MAXIMO` — :329 — `99_999_999` soles.
- `DatosOportunidad` — :332 — datos editables validados (nombre, responsableId/Nombre, origen, servicio, montoEstimado).
- `NuevaOportunidad` — :345 — `DatosOportunidad & { etapa; medio; medioOtro }`.
- `EstadoOportunidad` — :353 — `{ etapa; medio; medioOtro; motivo }`.
- `SeguimientoOportunidad` — :361 — `EstadoOportunidad` + intentosSinRespuesta, faltaResponderDesde, proximaAccion, sugerenciaDescartadaEn.
- `Oportunidad` — :369 — tarjeta del tablero (todos los campos + `migrada`, timestamps).
- `EntradaConfigCrm` — :407 — fila CrmConfig (`clave, valor, esSecreto, actualizadoPor, actualizadoEn: Date`).
- `AuditoriaConfigCrm` — :416 — fila de auditoría (valores `null` para secretos).
- `DatosSunat` — :434 — `{ razonSocial; direccion | null; estado | null; condicion | null }`.

**`src/features/crm/domain/ports.ts`**
- `ICrmEmpresaRepository` — :20 — `getById(id): Promise<Empresa | null>` · `findByRuc(ruc: string | null): Promise<Empresa | null>` · `list(): Promise<Empresa[]>` · `create(input: NuevaEmpresa): Promise<Empresa>` (RucDuplicadoError) · `update(id, datos: DatosEmpresa): Promise<Empresa>` (EmpresaNotFound/RucDuplicado) · `updateRelacion(id, relacion): Promise<Empresa>` · `addInteraccion(idEmpresa, interaccion: NuevaInteraccion): Promise<Interaccion>` · `listInteracciones(idEmpresa): Promise<Interaccion[]>` · `ultimaInteraccionPorEmpresas(ids: string[]): Promise<Map<string, string | null>>` · `fusionar(idOrigen, idDestino): Promise<Empresa>` · `listSectores(): Promise<Sector[]>` · `createSector(nombre, icono: IconoSector | null): Promise<Sector>` (SectorDuplicadoError).
- `ICrmOportunidadRepository` — :58 — `getById(idOportunidad): Promise<Oportunidad | null>` · `list(): Promise<Oportunidad[]>` · `listByEmpresa(idEmpresa): Promise<Oportunidad[]>` · `create(idEmpresa, datos: NuevaOportunidad, migrada?: boolean): Promise<Oportunidad>` · `updateDatos(idOportunidad, datos: DatosOportunidad): Promise<Oportunidad>` · `updateSeguimiento(idOportunidad, seguimiento: SeguimientoOportunidad, interaccion: NuevaInteraccion | null): Promise<Oportunidad>`.
- `ClienteSiglaConActividad` — :87 — `{ razonSocial; ruc; telefono; contacto; correo; ultimaAtencion: string | null }`.
- `IAtencionesServicio` — :98 — `ultimaAtencion(ruc): Promise<string | null>` · `ultimaAtencionPorRucs(rucs: string[]): Promise<Map<string, string | null>>` · `clientesConActividad(): Promise<ClienteSiglaConActividad[]>`.
- `GuardarConfigInput` — :124 — `{ clave; valor; esSecreto; usuario }`.
- `EliminarConfigInput` — :131 — `{ clave; usuario }`.
- `ListarAuditoriaConfigInput` — :136 — `{ clave?; limite? }` (default 50, máx 200).
- `ConfigCrmRepository` — :143 — `obtener(clave): Promise<EntradaConfigCrm | null>` · `listar(prefijo): Promise<EntradaConfigCrm[]>` · `guardar(input: GuardarConfigInput): Promise<void>` · `eliminar(input: EliminarConfigInput): Promise<void>` · `listarAuditoria(input?: ListarAuditoriaConfigInput): Promise<AuditoriaConfigCrm[]>`.
- `IConsultaRucServicio` — :161 — `consultar(ruc: string): Promise<DatosSunat>` (ConsultaNoConfiguradaError / RucNoEncontradoError / ServicioConsultaError).

**`src/features/crm/application/validar.ts` (DTO)** — `DatosOportunidadEntrada` — :260 — cuerpo crudo de oportunidad (ver Parte A).

```ts
// Fake de un puerto (tests reemplazan el adaptador completo)
const servicio: IConsultaRucServicio = { consultar: async (ruc) => ({ razonSocial: 'ACME SAC', direccion: null, estado: 'ACTIVO', condicion: 'HABIDO', ruc: undefined } as DatosSunat) };
// Mapa de etiquetas: la clave es el tipo, así el compilador cubre todos los casos
const texto: string = ACCION_LABELS[accion.tipo]; // 'cotizar' → 'Enviar cotización'
const opciones = ACCIONES.map((a) => ({ value: a, label: ACCION_LABELS[a] }));
```

### Errores (`src/features/crm/domain/errors.ts`)
- `EmpresaNotFoundError` — :3 — repositorios (`sqlServerCrmEmpresaRepository.ts:265,272,286,288,314,405,406,410`, `sqlServerCrmOportunidadRepository.ts:224`), use cases (`consultarAtencion.ts:31`, `actualizarEmpresa.ts:14`, `completarRuc.ts:29`, `listarHistorial.ts:10`, `crearOportunidad.ts:44`, `registrarActividad.ts:177,194`) → 404 «Empresa no encontrada».
- `OportunidadNotFoundError` — :10 — `sqlServerCrmOportunidadRepository.ts:250,252,305,309`, `registrarActividad.ts:174`, `actualizarSeguimiento.ts:23`, `moverOportunidad.ts:34`, `resolverSugerencia.ts:35` → 404 «Oportunidad no encontrada».
- `OportunidadDeOtraEmpresaError` — :18 — `registrarActividad.ts:175` → 409 con mensaje fijo.
- `RucDuplicadoError` — :30 — `validar.ts:89`, `sqlServerCrmEmpresaRepository.ts:230,267` → 409.
- `RucDeOtraEmpresaError` — :38 — `completarRuc.ts:43` → 409 con cuerpo extendido `{ success, error, otra }` (`http.ts:64`, fuera de `POR_NOMBRE`).
- `SectorDuplicadoError` — :48 — `sqlServerCrmEmpresaRepository.ts:434` (violación UNIQUE) → 409.
- `EtapaInvalidaError` — :55 — `crearOportunidad.ts:37`, `moverOportunidad.ts:31` → 400.
- `DatosEmpresaInvalidosError` — :62 — `validar.ts` (33 sitios), `registrarEntrante.ts:71-83,145`, `registrarActividad.ts:67-98`, `crearEmpresa.ts:19`, `actualizarSeguimiento.ts:20-35`, `completarRuc.ts:52`, `sectores.ts:26-31`, `moverOportunidad.ts:44`, `resolverSugerencia.ts:32,37`, `sqlServerCrmEmpresaRepository.ts:364`, `contactoForm.ts:303` (cliente) → 400.
- `ArchivoImportacionInvalidoError` — :69 — `_lib/archivo.ts:17-32`, `leerExcelEmpresas.ts:67-94` → 400.
- `RucNoEncontradoError` — :77 — `clienteApifacturacion.ts:90` → no mapeado en `POR_NOMBRE`; `api/crm/ruc/[ruc]/route.ts:52` lo convierte a 404 por `instanceof`.
- `ConsultaNoConfiguradaError` — :85 — `clienteApifacturacion.ts:56` → no mapeado en `POR_NOMBRE`; la misma ruta lo convierte a 503 (`:51`).
- `ServicioConsultaError` — :95 — `clienteApifacturacion.ts:68,75,83` → no mapeado en `POR_NOMBRE`; la misma ruta lo convierte a 502 (`:53`). Cualquier otro error en `errorDeCrm` → 500 + `console.error`.

```ts
try {
  await repo.create({ ...nueva, ruc });
} catch (e) {
  if (e instanceof RucDuplicadoError) return buildError(e.message, 409);
  throw e;
}
```

#### Duplicados (y cuál debe ser el oficial)
- DUP-TY-1: regex RUC `^\d{11}$` ×8 | validar.ts:27 (`RUC_RE`), :217 (`RUC_OPCIONAL_RE`), importarEmpresas.ts:32, useConsultaRuc.ts:23, RucFaltante.tsx:56, AltaPanel.tsx:120, detalleBorrador.ts:68, contactoForm.ts:262 | Oficial: `validarRuc` (validar.ts:220) — único con mensaje de dominio y pruebas; los clientes deberían llamarlo vía `mensajeDe` como ya hace `contactoForm.ts:286`.
- DUP-TY-2: teléfono `replace(/\D/g,'').length !== 9` ×3 servidor + 2 cliente | validar.ts:52, registrarEntrante.ts:79, importarEmpresas.ts:46; detalleBorrador.ts:80, AltaPanel.tsx:123, contactoForm.ts:293 | Oficial: extraer `validarTelefono(valor): string | null` en validar.ts — hoy la regla vive inline dentro de `validarContactos`.
- DUP-TY-3: búsqueda de sector case-insensitive ×3 servidor + 2 cliente | validar.ts:83, registrarEntrante.ts:144, fakeRepo.ts:216; NuevoSectorBox.tsx:52, SectorSelect.tsx:45 (además crmUi.ts:159) | Oficial: validar.ts:83 — y `resolverSector` (registrarEntrante.ts:140) debería delegar en un helper compartido `resolverSectorExistente(sectorTxt, sectores)`; la BD garantiza además UNIQUE (`sqlServerCrmEmpresaRepository.ts:434`).
- DUP-TY-4: patrón de correo | `CORREO_PATTERN`/`isValidCorreo` (auth/domain/correo.ts:12,14) copiado sin `CORREO_MAX_LENGTH` en AltaPanel.tsx:42 (`EMAIL_RE`) y detalleBorrador.ts:25 (`EMAIL_RE`); contactoForm.ts:295, validar.ts:56, registrarEntrante.ts:82, importarEmpresas.ts:48 sí usan `isValidCorreo` | Oficial: `isValidCorreo` — las dos copias cliente aceptan correos > 200 que el servidor rechaza.
- DUP-TY-5: `obligatorio/opcional` (validar.ts:29,34, no exportado el primero) vs throw manual | registrarEntrante.ts:70-71, contactoForm.ts:302-305 (`opcionalObligatorio`) | Oficial: exportar `obligatorio` desde validar.ts y reutilizarlo.
- DUP-TY-6: shape guards en `src/app/api/crm/_lib/http.ts` (`esDatosEmpresa` :88, `esDatosOportunidad` :103, `esCambioEtapa` :120, `esActividad` :170, `esMotivo` :185) vs reglas de validar.ts | Oficial: mantener ambos por diseño (el guard comprueba forma → 400 genérico; la regla da el mensaje exacto) — documentar que `esDatosOportunidad` no valida `montoEstimado` (no aparece en el guard).
- DUP-TY-7: shape de usuario de sesión ×3 | `UsuarioCrm` http.ts:22, `UsuarioConfiguracion` guardia.ts:21, `UsuarioSesion` registrarActividad.ts:34 — idénticos `{ sub; nombre }` | Oficial: `UsuarioSesion` en domain (o `src/types/`), los otros dos deberían ser alias.
- DUP-TY-8: cuerpo de error ×2 | `ErrorResponse` http.ts:6 (no exportado), `ErrorBody` guardia.ts:8 (comentario admite la copia) | Oficial: exportar `ErrorResponse` desde http.ts (o moverlo a `src/types/`).
- DUP-TY-9: shape de contacto ×4 | `Contacto` entities.ts:207 (nullable), `ContactoForm` ContactoFields.tsx:5 (strings), `ContactoBorrador` detalleBorrador.ts:3 (strings + `clave`), `ContactoDatos` entities.ts:273 (opcionales) | Oficial: `Contacto` (dominio); `ContactoForm`/`ContactoBorrador` deberían ser `ContactoForm = ContactoBorrador` (misma forma) y derivarse de `Contacto` con `NonNullable`.
- DUP-TY-10: `ResultadoSector = Sector | { error: string; duplicado?: boolean }` NuevoSectorBox.tsx:10 — resultado discriminado ad-hoc; `CrmBoard.tsx:427` y `EntrantePanel.tsx:51` lo propagan | Oficial: mantener en NuevoSectorBox (es de presentación), pero el caso `duplicado` ya lo cubre `SectorDuplicadoError` del servidor — unificar mensajes.
- DUP-TY-11: tipos/interfaces fuera de `src/types/` y `domain/` — application/: `listarEmpresasInactivas.ts:6,25,39,54,65` (OpcionesInactivas, EmpresaInactiva, ListadoEmpresasInactivas, ClienteSiglaSinFicha, ListadoSiglaSinFicha), `registrarEntrante.ts:10,27`, `consultarAtencion.ts:5`, `calcularAlertas.ts:31,33,50`, `importarEmpresas.ts:8,11,19,26`, `registrarActividad.ts:24,34,46,51,134`, `actualizarSeguimiento.ts:7`, `crearOportunidad.ts:7`, `moverOportunidad.ts:7`, `editarOportunidad.ts:7`, `configuracion/configApifacturacion.ts:37,42,52,106,155,167,174,270,275`, `resolverSugerencia.ts:6`, `__tests__/fakeRepo.ts:20` — presentation/: `CrmViewTabs.tsx:6,8`, `useAltaDesdeSigla.ts:9`, `vuelo.ts:4,7,20`, `BusquedaDebounced.tsx:6`, `detalleBorrador.ts:3,11,19`, `etiquetas.ts:4,6,42`, `Paginador.tsx:6`, `useRegistroDesdeInactivas.ts:17`, `NuevoSectorBox.tsx:10`, `useConsultaRuc.ts:8,16`, `CrmSelect.tsx:8`, `FiltroDropdown.tsx:7,12`, `useEntrante.ts:10`, `useAlertasDia.ts:7`, `configuracion/useConfigApifacturacion.ts:16,23`, `configuracion/CampoSecreto.tsx:24`, `useHistorial.ts:7`, `contactoForm.ts:19,20,39,80,109,112,223`, `RucFaltante.tsx:10,18`, `CrmInactivas.tsx:15`, `DetallePanel.tsx:24`, `EncabezadoOrdenable.tsx:6`, `useInactivasCompletas.ts:28,37,44`, `ContactoFields.tsx:5` | Oficial: los DTO de application (`RegistrarEntranteDatos`, `CrearOportunidadDatos`, `CambioSeguimiento`, `MoverExtras`, `RegistrarActividadDatos`, `FilaEvaluada`/`ResultadoImportacion`) cruzan capa API→aplicación y deberían vivir en `domain/entities.ts`; los de presentation son locales y aceptables.
- DUP-TY-12: reglas de monto en cliente | AltaPanel.tsx:129-133 repite `validarMontoEstimado` (finito, > 0, ≤ `MONTO_MAXIMO`) | Oficial: `validarMontoEstimado` (validar.ts:289) — el panel ya importa de application/validar en `contactoForm.ts`.

Total exports catalogados: 67

---

## 5. Clientes de datos e infraestructura

### `getCrmDb` — `src/features/crm/infrastructure/getCrmDb.ts:44`
Qué: Getter perezoso (singleton por proceso) del repositorio de empresas; implementa `ICrmEmpresaRepository` vía `SqlServerCrmEmpresaRepository` sobre el pool HOLOMEDIC ya conectado y migrado (`getPoolMigrado`, línea 24: `getHolomedicPool()` → `pool.connect()` → `migrate(pool)` una sola vez por proceso; un fallo de conexión/migración no se cachea y el siguiente request reintenta).
Firma: `getCrmDb(): Promise<ICrmEmpresaRepository>`
Ejemplo:
```ts
import { getCrmDb } from '@/features/crm/infrastructure/getCrmDb';
const repo = await getCrmDb();
const empresa = await repo.getById(id);           // Empresa | null
const sectores = await repo.listSectores();
```
Uso: `src/app/api/crm/empresas/route.ts:2`, `empresas/[id]/route.ts:2`, `[id]/historial`, `[id]/relacion`, `[id]/ruc`, `[id]/atencion`, `[id]/actividades`, `empresas/inactivas`, `alertas`, `oportunidades/route.ts` | Dup: DUP-DATA-9

### `getCrmOportunidadesDb` — `src/features/crm/infrastructure/getCrmDb.ts:58`
Qué: Igual que `getCrmDb` pero para `ICrmOportunidadRepository` (`SqlServerCrmOportunidadRepository`), sobre el **mismo** pool migrado.
Firma: `getCrmOportunidadesDb(): Promise<ICrmOportunidadRepository>`
Ejemplo:
```ts
const repo = await getCrmOportunidadesDb();
const creada = await repo.create(idEmpresa, { nombre: 'Licencia anual', etapa: 'por_contactar', ... }, false);
await repo.updateSeguimiento(creada.idOportunidad, seguimiento, interaccion);
```
Uso: `alertas/route.ts:2`, `oportunidades/route.ts:2`, `oportunidades/[id]/sugerencia/route.ts:2`, `empresas/[id]/actividades/route.ts:2` | Dup: DUP-DATA-9

### `getCrmConfigRepository` — `src/features/crm/infrastructure/getCrmDb.ts:76`
Qué: Getter perezoso de `ConfigCrmRepository` (`SqlServerConfigRepository`) sobre el mismo pool migrado; misma semántica de reintento.
Firma: `getCrmConfigRepository(): Promise<ConfigCrmRepository>`
Ejemplo:
```ts
const config = await getCrmConfigRepository();
const entradas = await config.listar('apifacturacion.');   // prefijo literal (LIKE escapado)
await config.guardar({ clave: 'apifacturacion.url', valor: url, esSecreto: false, usuario: sub });
```
Uso: `src/app/api/crm/ruc/[ruc]/route.ts:13,44` | Dup: DUP-DATA-9

### `getCrmAtenciones` — `src/features/crm/infrastructure/getCrmDb.ts:95`
Qué: Getter perezoso de `IAtencionesServicio` (`SqlServerAtencionesRepository`), adaptador **solo lectura** sobre el pool SIGLA (`getPool()` de `@/lib/db`, prefijo `DB_*`); no aplica la migración CRM y un fallo de pool aparece en la consulta (la ruta lo mapea a 503).
Firma: `getCrmAtenciones(): Promise<IAtencionesServicio>`
Ejemplo:
```ts
const [empresas, atenciones] = await Promise.all([getCrmDb(), getCrmAtenciones()]);
const ultima = await atenciones.ultimaAtencion('20123456789'); // 'YYYY-MM-DD' Lima | null
```
Uso: `empresas/[id]/atencion/route.ts:2`, `empresas/inactivas/route.ts:2` | Dup: —

### `__setCrmDbForTests` / `__setCrmOportunidadesDbForTests` / `__setCrmAtencionesForTests` — `src/features/crm/infrastructure/getCrmDb.ts:101`, `:111`, `:115`
Qué: Puntos de inyección de mocks por test; `__setCrmDbForTests(null)` además reinicia `cachedOportunidades` y `cachedPool` para que una llamada posterior re-ejecute el arranque completo (idempotente).
Firma: `__setCrmDbForTests(repo: ICrmEmpresaRepository | null): void`; `__setCrmOportunidadesDbForTests(repo: ICrmOportunidadRepository | null): void`; `__setCrmAtencionesForTests(repo: IAtencionesServicio | null): void`
Ejemplo:
```ts
beforeEach(() => { __setCrmDbForTests(null); __setCrmOportunidadesDbForTests(null); });
it('…', async () => { __setCrmDbForTests(makeMockRepo({ list: vi.fn().mockResolvedValue([FILA]) })); });
```
Uso: `src/app/api/crm/**/__tests__/route.test.ts` (alertas, empresas, [id], historial, relacion, ruc, atencion, actividades, inactivas, oportunidades, [id]/sugerencia, etapa, seguimiento) | Dup: —

### `SqlServerCrmEmpresaRepository` (re-export en `sqlserver/index.ts:1`) — `src/features/crm/infrastructure/sqlserver/sqlServerCrmEmpresaRepository.ts:155`
Qué: Implementa `ICrmEmpresaRepository` sobre `dbo.CrmEmpresa/CrmContacto/CrmSector/CrmInteraccion/CrmOportunidad`. Lecturas en **dos recordsets** (empresas + contactos, `leer` privada, l.164). Escrituras multi-fila usan `SET XACT_ABORT ON; BEGIN TRAN … COMMIT` inline (create l.217, update l.251, fusionar l.371); `addInteraccion` usa `OUTPUT INSERTED.*` (l.313). Errores SQL mapeados por número: `UNIQUE_VIOLATION {2627,2601}`→`RucDuplicadoError`/`SectorDuplicadoError`, `NOT_FOUND 50404`/`NOT_FOUND_DESTINO 50405` (THROW propio)→`EmpresaNotFoundError`, `FK_VIOLATION 547` + regex `FK_CrmInteraccion_empresa`→`EmpresaNotFoundError`. `ultimaInteraccionPorEmpresas` trocea en lotes de 500 ids (`CHUNK_IDS`, l.336) y rellena `null` para ids sin interacción.
Firma: `constructor(pool: mssql.ConnectionPool)`; `getById(id: string): Promise<Empresa | null>`; `findByRuc(ruc: string | null): Promise<Empresa | null>`; `list(): Promise<Empresa[]>`; `create(input: NuevaEmpresa): Promise<Empresa>`; `update(id: string, datos: DatosEmpresa): Promise<Empresa>`; `updateRelacion(id: string, relacion: Relacion): Promise<Empresa>`; `addInteraccion(idEmpresa: string, interaccion: NuevaInteraccion): Promise<Interaccion>`; `listInteracciones(idEmpresa: string): Promise<Interaccion[]>`; `ultimaInteraccionPorEmpresas(ids: string[]): Promise<Map<string, string | null>>`; `fusionar(idOrigen: string, idDestino: string): Promise<Empresa>`; `listSectores(): Promise<Sector[]>`; `createSector(nombre: string, icono: IconoSector | null): Promise<Sector>`
Ejemplo:
```ts
const repo = await getCrmDb();
try {
  await repo.update(id, { razonSocial, ruc, sector, notas, direccion, contactos: [{ nombre: 'Ana', telefono, correo }] });
} catch (e) { /* RucDuplicadoError | EmpresaNotFoundError → errorDeCrm */ }
const ultimas = await repo.ultimaInteraccionPorEmpresas(ids);  // Map<idEmpresa, ISO | null>
```
Uso: `getCrmDb.ts:7` (vía `./sqlserver`), `__tests__/sqlServerCrmEmpresaRepository.test.ts:4` | Dup: DUP-DATA-1, 2, 3, 4, 5, 6, 7

### `SqlServerCrmOportunidadRepository` (re-export en `sqlserver/index.ts:2`) — `src/features/crm/infrastructure/sqlserver/sqlServerCrmOportunidadRepository.ts:163`
Qué: Implementa `ICrmOportunidadRepository` sobre `dbo.CrmOportunidad` (+ `CrmInteraccion` en `updateSeguimiento`). `montoEstimado` llega como string DECIMAL y se convierte con `Number` (l.118); `proximaAccionFecha` DATE → `toISOString().slice(0,10)` (l.110). `updateSeguimiento` es transaccional inline (l.286) e inserta la interacción derivando `idEmpresa` de la propia oportunidad (`INSERT_INTERACCION`, l.156). `create` mapea 547 `FOREIGN KEY`→`EmpresaNotFoundError`; `THROW 50404`→`OportunidadNotFoundError`.
Firma: `constructor(pool: mssql.ConnectionPool)`; `getById(idOportunidad: string): Promise<Oportunidad | null>`; `list(): Promise<Oportunidad[]>`; `listByEmpresa(idEmpresa: string): Promise<Oportunidad[]>`; `create(idEmpresa: string, datos: NuevaOportunidad, migrada = false): Promise<Oportunidad>`; `updateDatos(idOportunidad: string, datos: DatosOportunidad): Promise<Oportunidad>`; `updateSeguimiento(idOportunidad: string, seguimiento: SeguimientoOportunidad, interaccion: NuevaInteraccion | null): Promise<Oportunidad>`
Ejemplo:
```ts
const repo = await getCrmOportunidadesDb();
const op = await repo.create(idEmpresa, { nombre: 'Implantación', etapa: 'por_contactar', montoEstimado: 12000, ... });
await repo.updateSeguimiento(op.idOportunidad, { etapa: 'en_seguimiento', ... },
  { idUsuario: sub, nombreUsuario, direccion: 'saliente', medio: 'llamada', resultado: 'conversamos', resumen });
```
Uso: `getCrmDb.ts:8`, `__tests__/sqlServerCrmOportunidadRepository.test.ts` | Dup: DUP-DATA-1, 2, 3, 4, 5, 6

### `migrate` (re-export en `sqlserver/index.ts:3`) — `src/features/crm/infrastructure/sqlserver/migrate.ts:422`
Qué: Ejecuta `SCHEMA_SQL` (const **no exportada**, `migrate.ts:111`, batch atómico `SET XACT_ABORT ON; BEGIN TRAN … COMMIT` l.112) con `pool.request().batch(SCHEMA_SQL)` (l.423); idempotente, invocado por `getPoolMigrado()` en el primer acceso de cada proceso.
Firma: `migrate(pool: mssql.ConnectionPool): Promise<void>`
Ejemplo:
```ts
import { migrate } from '@/features/crm/infrastructure/sqlserver';
const pool = await getHolomedicPool(); await pool.connect(); await migrate(pool);
```
Uso: `getCrmDb.ts:7`, `sqlserver/__tests__/migrate.test.ts:3` | Dup: DUP-DATA-6 (sitio 5/5)

### `withCrmTransaction` — `src/features/crm/infrastructure/sqlserver/withCrmTransaction.ts:16`
Qué: Transacción node-mssql sobre el pool compartido: `pool.transaction()` → `begin` → `fn(tx)` → `commit`; en fallo `rollback` (error de rollback **deliberadamente tragado**) y relanza el error original.
Firma: `withCrmTransaction<T>(pool: mssql.ConnectionPool, fn: (tx: mssql.Transaction) => Promise<T>): Promise<T>`
Ejemplo:
```ts
import { withCrmTransaction } from './withCrmTransaction';
await withCrmTransaction(this.pool, async (tx) => {
  await new mssql.Request(tx).input('id', mssql.NVarChar(50), id).query('UPDATE dbo.CrmEmpresa SET … WHERE idEmpresa = @id');
  await new mssql.Request(tx).query('INSERT INTO dbo.CrmAuditoria …');
});
```
Uso: `sqlServerConfigRepository.ts:11` (único consumidor) | Dup: DUP-DATA-6 (oficial)

### `SqlServerConfigRepository` — `src/features/crm/infrastructure/sqlserver/sqlServerConfigRepository.ts:92`
Qué: Implementa `ConfigCrmRepository` sobre `dbo.CrmConfig` + `dbo.CrmConfigAuditoria`. `guardar`/`eliminar` corren dentro de `withCrmTransaction` con lectura previa `WITH (UPDLOCK, HOLDLOCK)` para que `valorAnterior` de la auditoría nunca esté obsoleto; filas `esSecreto` guardan `valorAnterior/valorNuevo` NULL en auditoría (l.196-197). `listar` escapa metacaracteres LIKE (`escaparLike`, l.76) y usa `ESCAPE '\\'`. Límites: clave ≤100, valor ≤2000, auditoría 1..200 (defecto 50). El cifrado es del caller.
Firma: `constructor(pool: mssql.ConnectionPool)`; `obtener(clave: string): Promise<EntradaConfigCrm | null>`; `listar(prefijo: string): Promise<EntradaConfigCrm[]>`; `guardar(input: GuardarConfigInput): Promise<void>`; `eliminar(input: EliminarConfigInput): Promise<void>`; `listarAuditoria(input: ListarAuditoriaConfigInput = {}): Promise<AuditoriaConfigCrm[]>`
Ejemplo:
```ts
const config = await getCrmConfigRepository();
await config.guardar({ clave: 'apifacturacion.token', valor: cifrarSecreto(token), esSecreto: true, usuario: sub });
const trail = await config.listarAuditoria({ clave: 'apifacturacion.token', limite: 20 });
```
Uso: `getCrmDb.ts:9`, `__tests__/sqlServerConfigRepository.test.ts:7` | Dup: —

### `SqlServerAtencionesRepository` — `src/features/crm/infrastructure/sqlserver/sqlServerAtencionesRepository.ts:13`
Qué: Implementa `IAtencionesServicio` (solo lectura SIGLA: `Cliente.NroRuc → Orden.CodCli → MAX(Orden.FecAte)`, `IndReg = 1`). Recibe un **factory** `getPool` (pool SIGLA no conectado) y llama `pool.connect()` en cada método. `ultimaAtencionPorRucs` trocea en lotes de 500 RUC (`CHUNK_RUCS`, l.42) + relleno `null`; `clientesConActividad` agrega por `NroRuc`. `null` = "sin información", nunca inactividad.
Firma: `constructor(getPool: () => Promise<mssql.ConnectionPool>)`; `ultimaAtencion(ruc: string): Promise<string | null>`; `ultimaAtencionPorRucs(rucs: string[]): Promise<Map<string, string | null>>`; `clientesConActividad(): Promise<ClienteSiglaConActividad[]>`
Ejemplo:
```ts
const atenciones = await getCrmAtenciones();
const mapa = await atenciones.ultimaAtencionPorRucs(['20123456789', '20445566780']);
```
Uso: `getCrmDb.ts:10,96`, `__tests__/sqlServerAtencionesRepository.test.ts:4` | Dup: DUP-DATA-7, 8

### `fechaLima` — `src/features/crm/infrastructure/sqlserver/sqlServerAtencionesRepository.ts:101`
Qué: Da formato `YYYY-MM-DD` (`en-CA`, `America/Lima`) a un `Date` de SQL Server.
Firma: `fechaLima(fecha: Date): string`
Ejemplo:
```ts
fechaLima(new Date('2026-06-16T04:00:00.000Z')); // '2026-06-15'
```
Uso: interno ×6 + `__tests__/sqlServerAtencionesRepository.test.ts:4,70,72` | Dup: DUP-DATA-14

### `ProveedorConfigApifacturacion` / `ApiFacturacionClienteDeps` — `src/features/crm/infrastructure/apifacturacion/clienteApifacturacion.ts:27`, `:29`
Qué: Tipos de wiring del cliente: proveedor asíncrono de `ConfigApifacturacion` (`{ token: string | null; url: string; fuente }`, definido en `application/configuracion/configApifacturacion.ts:42`) y `deps` con `fetch` inyectable.
Firma: `type ProveedorConfigApifacturacion = () => Promise<ConfigApifacturacion>`; `interface ApiFacturacionClienteDeps { config: ProveedorConfigApifacturacion; fetch?: typeof fetch }`
Ejemplo:
```ts
const servicio = new ApiFacturacionCliente({ config: async () => ({ token, url, fuente: 'db' }), fetch: fetchMock });
```
Uso: `app/api/crm/ruc/[ruc]/route.ts:43`, `__tests__/clienteApifacturacion.test.ts:38-39` | Dup: —

### `ApiFacturacionCliente` — `src/features/crm/infrastructure/apifacturacion/clienteApifacturacion.ts:47`
Qué: Implementa `IConsultaRucServicio` contra apifacturacion.com: `POST {url}/ruc/{ruc}` con el token en el body form-urlencoded, `AbortSignal.timeout(10_000)` (`TIMEOUT_MS`, l.24). Token `null`→`ConsultaNoConfiguradaError`; timeout/red/HTTP≠2xx/cuerpo no JSON→`ServicioConsultaError` (502 en la ruta); `razon_social` ausente/vacía→`RucNoEncontradoError`. El token nunca se registra.
Firma: `constructor(deps: ApiFacturacionClienteDeps)`; `consultar(ruc: string): Promise<DatosSunat>`
Ejemplo:
```ts
const servicio = new ApiFacturacionCliente({
  config: async () => resolverConfigApifacturacion({ config: await getCrmConfigRepository() }),
});
const datos = await servicio.consultar(ruc); // { razonSocial, direccion, estado, condicion }
```
Uso: `app/api/crm/ruc/[ruc]/route.ts:12,43`, `__tests__/clienteApifacturacion.test.ts:10` | Dup: DUP-DATA-12, 13

### `ENCABEZADOS_PLANTILLA` / `MAX_FILAS_IMPORTACION` — `src/features/crm/infrastructure/excel/leerExcelEmpresas.ts:6`, `:16`
Qué: Columnas exactas de la plantilla (`as const`, 6 valores: `Razón social *`, `RUC *`, `Sector *`, `Contacto *`, `Teléfono *`, `Correo (opcional)`) y tope propio de 1000 filas de datos.
Firma: `const ENCABEZADOS_PLANTILLA: readonly string[]` (tupla `as const`); `const MAX_FILAS_IMPORTACION = 1000`
Ejemplo:
```ts
if (!ENCABEZADOS_PLANTILLA.every((h, i) => normalizar(fila.getCell(i + 1).value) === h)) throw new ArchivoImportacionInvalidoError(…);
```
Uso: `plantillaEmpresas.ts:3`, `app/api/crm/_lib/__tests__/importacion.ts:3`, `importar/plantilla/__tests__/route.test.ts:5` | Dup: —

### `FilaExcelEmpresa` — `src/features/crm/infrastructure/excel/leerExcelEmpresas.ts:19`
Qué: Una fila de datos tal cual está en la hoja (solo texto, nada validado); `fila` es el número de fila Excel (encabezado = 1).
Firma: `interface FilaExcelEmpresa { fila: number; razonSocial: string; ruc: string; sector: string; contacto: string; telefono: string; correo: string }`
Ejemplo:
```ts
const fila: FilaExcelEmpresa = { fila: 2, razonSocial: 'ACME SAC', ruc: '20123456789', sector: 'Salud', contacto: 'Ana', telefono: '987654321', correo: '' };
```
Uso: `application/importarEmpresas.ts:3,11,35,58,93`, `application/__tests__/importarEmpresas.test.ts:4` | Dup: —

### `leerExcelEmpresas` — `src/features/crm/infrastructure/excel/leerExcelEmpresas.ts:62`
Qué: Lee la **primera hoja** de un `.xlsx` (ExcelJS) como `FilaExcelEmpresa[]`; pura (sin almacenamiento ni reglas de RUC/teléfono). Valida encabezados normalizados (mayús./minusc., `*`, `(opcional)`), omite filas en blanco, rechaza 0 filas y >`MAX_FILAS_IMPORTACION`; todo fallo → `ArchivoImportacionInvalidoError` con mensaje de usuario.
Firma: `leerExcelEmpresas(buffer: Buffer): Promise<FilaExcelEmpresa[]>`
Ejemplo:
```ts
const filas = await leerExcelEmpresas(await leerArchivoSubido(request));
```
Uso: `app/api/crm/importar/route.ts:4,17`, `importar/vista-previa/route.ts:4,14` | Dup: —

### `generarPlantillaEmpresas` — `src/features/crm/infrastructure/excel/plantillaEmpresas.ts:12`
Qué: Genera el `.xlsx` vacío descargable: hoja `Empresas`, 6 encabezados en negrita, ancho fijo (`ANCHOS`), columnas RUC/Teléfono con `numFmt '@'` (texto), fila 1 congelada; sin filas de datos.
Firma: `generarPlantillaEmpresas(): Promise<Buffer>`
Ejemplo:
```ts
const libro = await generarPlantillaEmpresas();
return new NextResponse(libro, { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' } });
```
Uso: `app/api/crm/importar/plantilla/route.ts:2,12` | Dup: —

### `CodigoErrorCifrado` / `ErrorCifradoConfig` — `src/features/crm/infrastructure/config/cifradoSecretos.ts:16`, `:23`
Qué: Unión de códigos (`CLAVE_NO_CONFIGURADA | CLAVE_INVALIDA | SECRETO_VACIO | FORMATO_INVALIDO | DESCIFRADO_FALLIDO`) y error con `codigo` readonly; los mensajes nunca incluyen texto plano, cifrado ni clave.
Firma: `class ErrorCifradoConfig extends Error { constructor(readonly codigo: CodigoErrorCifrado, mensaje: string) }`
Ejemplo:
```ts
try { token = descifrarSecreto(fila.valor, env); }
catch (e) { if (e instanceof ErrorCifradoConfig) return buildError(e.message, 400); throw e; }
```
Uso: `app/api/crm/configuracion/apifacturacion/route.ts:4,86`, `__tests__/cifradoSecretos.test.ts:6`, `application/configuracion/__tests__/configApifacturacion.test.ts:311` | Dup: —

### `cifrarSecreto` / `descifrarSecreto` / `enmascararSecreto` — `src/features/crm/infrastructure/config/cifradoSecretos.ts:67`, `:88`, `:122`
Qué: AES-256-GCM (`ALGORITMO`, l.35) con clave maestra `CRM_CONFIG_KEY` (32 bytes, base64 o 64 hex; `BYTES_CLAVE 32`, IV 12, tag 16), *fail-closed* sin fallback en claro. Parámetro `env: Record<string, string | undefined> = process.env` (inyectable en tests). Payload `v1:<iv b64>:<authTag b64>:<cifrado b64>` (`VERSION 'v1'` reserva rotación). `enmascararSecreto`: `''` si vacío, `••••••••` si <12 chars, si no `••••••••` + últimos 4.
Firma: `cifrarSecreto(textoPlano: string, env?: EntornoCifrado): string`; `descifrarSecreto(payload: string, env?: EntornoCifrado): string`; `enmascararSecreto(secreto: string | null | undefined): string`
Ejemplo:
```ts
const env = { CRM_CONFIG_KEY: process.env.CRM_CONFIG_KEY };
const payload = cifrarSecreto('sk-mi-token-123', env);      // 'v1:…:…:…'
descifrarSecreto(payload, env);                              // 'sk-mi-token-123'
enmascararSecreto('sk-1234567890abcd');                      // '••••••••abcd'
```
Uso: `application/configuracion/configApifacturacion.ts:5-7,83,135,240`, `app/api/crm/configuracion/apifacturacion/__tests__/route.test.ts:11`, `__tests__/cifradoSecretos.test.ts` | Dup: —

### `buildError` / `exigirCrm` / `usuarioCrm` / `leerJson` / `errorDeCrm` / `POR_NOMBRE` / `ErrorResponse` / `UsuarioCrm` — `src/app/api/crm/_lib/http.ts:11`, `:16`, `:28`, `:35`, `:59`, `:47`, `:5`, `:22`
Qué: Helpers HTTP del CRM. `ErrorResponse` (`success: false; error: string`, **no exportada**) y `buildError` la materializan. `exigirCrm` exige sesión + permiso `'crm'` y devuelve el 401 (`'No autorizado'`) o `null`; `usuarioCrm` devuelve `{ sub, nombre }` o `denegado`. `leerJson` → `undefined` si el cuerpo no es JSON. `errorDeCrm` mapea `RucDeOtraEmpresaError`→409 con `otra`, y por `error.name` vía `POR_NOMBRE` (no exportada): `DatosEmpresaInvalidosError 400`, `ArchivoImportacionInvalidoError 400`, `EtapaInvalidaError 400`, `RucDuplicadoError 409`, `SectorDuplicadoError 409`, `EmpresaNotFoundError 404 'Empresa no encontrada'`, `OportunidadNotFoundError 404 'Oportunidad no encontrada'`, `OportunidadDeOtraEmpresaError 409 'La oportunidad no pertenece a esta empresa'`; el resto → `console.error` + 500 con `fallo`.
Firma: `buildError(error: string, status: number): NextResponse<ErrorResponse>`; `exigirCrm(): Promise<NextResponse<ErrorResponse> | null>`; `usuarioCrm(): Promise<{ usuario: UsuarioCrm } | { denegado: NextResponse<ErrorResponse> }>`; `leerJson(request: Request): Promise<unknown | undefined>`; `errorDeCrm(error: unknown, contexto: string, fallo: string): NextResponse<ErrorResponse | ErrorRucDeOtra>`
Ejemplo:
```ts
export async function POST(request: Request) {
  const denegado = await exigirCrm(); if (denegado) return denegado;
  const body = await leerJson(request);
  if (body === undefined) return buildError('El cuerpo debe ser JSON válido', 400);
  if (!esDatosEmpresa(body)) return buildError('Cuerpo inválido. Requiere: {razonSocial, contactos: [{nombre}]}', 400);
  try { return NextResponse.json({ success: true, data: await crearEmpresa.execute(body) }); }
  catch (error) { return errorDeCrm(error, 'POST /api/crm/empresas', 'Error al crear la empresa'); }
}
```
Uso: ~27 rutas bajo `src/app/api/crm/**` (empresas, empresas/[id]/{historial,relacion,ruc,atencion,actividades}, inactivas, alertas, oportunidades y [id]/{etapa,seguimiento,sugerencia}, sectores, entrantes, importar{,/plantilla,/vista-previa}, ruc/[ruc], configuracion/apifacturacion{,/probar}), `_lib/guardia.ts:3` | Dup: DUP-DATA-10, 11, 15

### `esObjeto` / `esTextoOpcional` / `esDatosEmpresa` / `esDatosOportunidad` / `esNuevaOportunidad` / `esCambioEtapa` / `esCambioSeguimiento` / `esActividad` / `esMotivo` — `src/app/api/crm/_lib/http.ts:73`, `:76`, `:89`, `:105`, `:117`, `:128`, `:143`, `:169`, `:183`
Qué: Guardas de forma de los cuerpos (las reglas de negocio viven en el caso de uso). Tipos acompañantes exportados: `CambioEtapaBody` (l.122: `etapa: string; medio?; medioOtro?; motivo?: MotivoDatos | null`), `CambioSeguimientoBody` (l.139: al menos una de `medio`/`motivo`), `ActividadBody` (l.160: `idOportunidad: string | null; direccion; medio; resultado; medioOtro?; resumen?; proximaAccion?: Record<string, unknown> | null`).
Firma: `esObjeto(v: unknown): v is Record<string, unknown>`; `esTextoOpcional(v: unknown): boolean`; `esDatosEmpresa(v: unknown): boolean`; `esDatosOportunidad(v: unknown): boolean`; `esNuevaOportunidad(v: unknown): boolean`; `esCambioEtapa(v: unknown): v is CambioEtapaBody`; `esCambioSeguimiento(v: unknown): v is CambioSeguimientoBody`; `esActividad(v: unknown): v is ActividadBody`; `esMotivo(v: unknown): boolean`
Ejemplo:
```ts
if (!esCambioEtapa(body)) return buildError('Cuerpo inválido. Requiere: {etapa, medio?, motivo?}', 400);
await moverEtapa.execute(id, params.sub, body.etapa, body.medio, body.medioOtro, body.motivo);
```
Uso: `empresas/route.ts:28`, `empresas/[id]/route.ts:19`, `[id]/relacion:19`, `[id]/ruc:19`, `[id]/actividades:19`, `entrantes:16,19`, `sectores:26`, `oportunidades:29`, `[id]:18`, `[id]/etapa:24`, `[id]/seguimiento:19`, `[id]/sugerencia:18`, `configuracion/apifacturacion/route.ts:64` | Dup: DUP-DATA-12

### `MAX_BYTES_IMPORTACION` / `leerArchivoSubido` — `src/app/api/crm/_lib/archivo.ts:4`, `:12`
Qué: Extrae el campo `archivo` de un `multipart/form-data` y valida sin abrirlo: es `File`, extensión `.xlsx` (`.xls` → mensaje de re-convertir), `size > 0`, `size ≤ 5 MB`; todo fallo → `ArchivoImportacionInvalidoError`. Devuelve los bytes para `leerExcelEmpresas`.
Firma: `const MAX_BYTES_IMPORTACION = 5 * 1024 * 1024`; `leerArchivoSubido(request: Request): Promise<Buffer>`
Ejemplo:
```ts
const bytes = await leerArchivoSubido(request);   // Buffer .xlsx ≤ 5 MB
const filas = await leerExcelEmpresas(bytes);
```
Uso: `importar/route.ts:5,17`, `importar/vista-previa/route.ts:5,14`, `_lib/__tests__/archivo.test.ts:5` | Dup: —

### `UsuarioConfiguracion` / `usuarioConPermiso` — `src/app/api/crm/configuracion/_lib/guardia.ts:21`, `:27`
Qué: Re-gate en ruta parametrizado por `Permiso` (doble compuerta: proxy + ruta). Anónimo → 401 `'No autenticado'`; autenticado sin permiso → 403 `'No autorizado'`; usa `ErrorBody` (l.8, no exportada, misma forma que `ErrorResponse`).
Firma: `usuarioConPermiso(permiso: Permiso): Promise<{ usuario: UsuarioConfiguracion } | { denegado: NextResponse<ErrorBody> }>`
Ejemplo:
```ts
const acceso = await usuarioConPermiso('crm_configuracion');
if ('denegado' in acceso) return acceso.denegado;
const { usuario } = acceso; // { sub, nombre }
```
Uso: `configuracion/apifacturacion/route.ts:14,44,60`, `configuracion/apifacturacion/probar/route.ts:11,28` | Dup: DUP-DATA-10 (oficial), 11

#### Duplicados en datos/infraestructura (y cuál debe ser el oficial)
- DUP-DATA-1: `InteraccionDbRow` + `rowToInteraccion` (idénticos campo a campo) | Empresa repo `:47-60`, `:75-89`; Oportunidad repo `:52-65`, `:75-89` | Oficial: extraer a `sqlserver/interaccionRow.ts` (única fuente de la fila compartida por `addInteraccion` y `updateSeguimiento`).
- DUP-DATA-2: `inputsInteraccion` + `INSERT_INTERACCION` (misma lista de parámetros; difieren solo en cómo se liga `idEmpresa`: `@idEmpresa` del caller vs subselect `@id`) | Empresa `:124-141`; Oportunidad `:145-161` | Oficial: misma unidad que DUP-DATA-1, con el `idEmpresa` como parámetro obligatorio.
- DUP-DATA-3: `numeroDeError` + constantes de número de error (`NOT_FOUND 50404`, `FK_VIOLATION 547`; `UNIQUE_VIOLATION {2627,2601}`, `NOT_FOUND_DESTINO 50405` solo en Empresa) | Empresa `:63-73`; Oportunidad `:67-73` | Oficial: `sqlserver/sqlErrors.ts` con `numeroDeError` + las 4 constantes.
- DUP-DATA-4: bloque `catch → numeroDeError → error de dominio → rethrow` (son **7** sitios, no 5) | Empresa `:228` (create), `:264` (update), `:311` (addInteraccion), `:404` (fusionar), `:433` (createSector); Oportunidad `:223` (create), `:305` (updateSeguimiento) | Oficial: helper `traducirErrorSql(error, { notFound, duplicado, fkEmpresa })` en la misma unidad de DUP-DATA-3.
- DUP-DATA-5: re-lectura tras escritura `const x = await this.getById(id); if (!x) throw …` | Empresa `:234-235`, `:271-272`, `:287-288`, `:409-410`; Oportunidad `:228-229`, `:251-252`, `:308-309` (7; `addInteraccion` `:313-320` ya usa `OUTPUT INSERTED.*`, la alternativa sin segunda ida) | Oficial: `OUTPUT INSERTED.*` generalizado o helper `releerOFallar(repo, id, Error)`.
- DUP-DATA-6: dos mecanismos transaccionales — inline `SET XACT_ABORT ON; BEGIN TRAN … COMMIT` | Empresa `:217`, `:251`, `:371`; Oportunidad `:286`; `migrate.ts:112` (5 sitios) vs `withCrmTransaction.ts:16` (solo `sqlServerConfigRepository.ts:11`) | Oficial: `withCrmTransaction` (rollback tipado, error original preservado); `migrate.ts` puede quedarse inline por ser un batch DDL atómico.
- DUP-DATA-7: troceado 500 + relleno `null` (`new Set`+`filter`, bucle `CHUNK`, `IN (@p0…)`), `resultado.set(id, null)` final | Empresa `:336-357` (`CHUNK_IDS`); Atenciones `:42-68` (`CHUNK_RUCS`) | Oficial: genérico `porLotes<T>(claves, 500, (lote) => …)`.
- DUP-DATA-8: `const pool = await this.getPool(); await pool.connect();` repetido | Atenciones `:22,26`, `:49,53`, `:77,78` | Oficial: método privado `conectado()` o conectar una vez en el constructor lazy.
- DUP-DATA-9: getters cacheados con `intento.catch(() => { if (cachedX === intento) cachedX = null })` | `getCrmDb.ts:44`, `:58`, `:76` (`:95` variante simple) | Oficial: factoría `cacheado<T>(() => Promise<T>)` y tres llamadas de una línea.
- DUP-DATA-10: guards de sesión ×3 — `exigirCrm` (`http.ts:16`, 401 siempre), `usuarioCrm` (`http.ts:28`, 401 siempre), `usuarioConPermiso` (`guardia.ts:27`, 401 anónimo / 403 sin permiso, permiso parametrizado) | Oficial: `usuarioConPermiso('crm')` — distingue 401/403 y evita el permiso hardcodeado; `exigirCrm`/`usuarioCrm` deberían delegar en ella.
- DUP-DATA-11: forma de cuerpo de error `{ success: false; error: string }` | `http.ts:5` (`ErrorResponse`, no exportada), `guardia.ts:8` (`ErrorBody`), inline en `ruc/[ruc]/route.ts:32`, `configuracion/apifacturacion/route.ts:43,59`, `probar/route.ts:27` | Oficial: exportar `ErrorResponse` desde `http.ts` y borrar `ErrorBody`.
- DUP-DATA-12: predicate de objeto plano | `http.ts:73` (`esObjeto`, exportado), `clienteApifacturacion.ts:39` (`esObjetoCrudo`, no exportado), `application/configuracion/configApifacturacion.ts:287` (`esObjetoCrudo`, referencia) | Oficial: `esObjeto` de `_lib/http.ts` (o mover a `src/lib/validacion.ts` para que infraestructura no importe de `app/api`).
- DUP-DATA-13: detección de timeout + constante 10 s | `clienteApifacturacion.ts:24,35` (`TIMEOUT_MS`, `esTimeout`), `application/configuracion/configApifacturacion.ts:281,283` (`PROBE_TIMEOUT_MS`, `esTimeout`, referencia a application) | Oficial: `esTimeout` único junto al cliente (infraestructura) y que la prueba de application lo reutilice.
- DUP-DATA-14: día calendario Lima `YYYY-MM-DD` vía `Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' })` | `sqlServerAtencionesRepository.ts:101-103` (`fechaLima`), `application/validar.ts:207-210`, `presentation/components/fechas.ts:83` (`hoyEnZona`) | Oficial: `fechaLima` en infraestructura es la referencia para fechas de BD; unificar con `fechas.ts` queda fuera de esta sección.
- DUP-DATA-15: literal de ruta `body === undefined → buildError('El cuerpo debe ser JSON válido', 400)` | 13 rutas: `empresas/route.ts:27`, `[id]/route.ts:18`, `[id]/relacion:17`, `[id]/ruc:17`, `[id]/actividades:18`, `oportunidades/route.ts:28`, `[id]/route.ts:17`, `[id]/etapa:23`, `[id]/seguimiento:18`, `[id]/sugerencia:17`, `sectores:25`, `entrantes:14` (+1 test) | Oficial: `leerJsonObligatorio(request): Promise<unknown | NextResponse>` en `_lib/http.ts`.

Total exports catalogados: 31

---

## 6. Duplicados: índice maestro y cruzados

### 6.1 Duplicados que cruzan capas (el mismo concepto en varias secciones)

| Concepto | Aparece en | Oficial | Por qué |
|---|---|---|---|
| Regex RUC `^\d{11}$` (×8: 2 en `validar.ts`, 1 en application, 5 en presentation) | DUP-TY-1, DUP-BIZ-11 | `validarRuc` (`application/validar.ts:220`) | Única regla con mensaje de usuario y trim; las copias en UI solo deben decidir *si consultar* (11 dígitos), no validar |
| Correo: `CORREO_PATTERN` copiado sin `CORREO_MAX_LENGTH` | DUP-TY-4, DUP-HK-11 | `isValidCorreo` (`src/features/auth/domain/correo.ts:14`) | Las copias de `AltaPanel.tsx:42` y `detalleBorrador.ts:25` aceptan correos que el servidor rechaza |
| Type guard de objeto plano (`esObjeto` / `esObjetoCrudo`) | DUP-BIZ-8, DUP-DATA-12 | `esObjeto` (`src/app/api/crm/_lib/http.ts`), a mover a `src/features/crm/domain` | Application e infraestructura no deben importar de `app/api` |
| `esTimeout` + timeout 10 s para apifacturacion | DUP-BIZ-9, DUP-DATA-13 | `clienteApifacturacion.ts` (`TIMEOUT_MS`, `esTimeout`) | La sonda (`probarApifacturacion`) debería inyectar un `fetch` de prueba al cliente, no reimplementarlo |
| Dos clientes HTTP para apifacturacion | DUP-BIZ-10, DUP-DATA-12/13 | `ApiFacturacionCliente` | `probarApifacturacion` (application) hace HTTP y importa `cifradoSecretos` — rompe la dependencia application→infrastructure |
| `sugerenciaVisible` (umbral 3 intentos) | DUP-BIZ-12, DUP-HK-10 | `application/resolverSugerencia.ts:9` | `etiquetas.ts:35` la repite con otra firma; `CrmCard` ya usa la de application |
| Día calendario Lima: `hoyEnLima` vs `hoyEnZona` vs `fechaLima` | DUP-HK-4, DUP-DATA-14 | `hoyEnZona` (`presentation/components/fechas.ts:83`) para UI; `hoyEnLima` (`application/validar.ts:208`) para servidor | Misma fórmula `Intl.DateTimeFormat('en-CA', {timeZone:'America/Lima'})` en 3 sitios; unificar en `domain` |
| `diasEntre` (`fechas.ts`) vs copia interna en `calcularAlertas` | DUP-HK-5, DUP-BIZ-7 | `fechas.ts:70` (a mover a `domain` para que application no importe de presentation) | Misma aritmética UTC |
| Guard de sesión ×3 (401 vs 401/403) | DUP-DATA-10 (ver también `docs/crm-diagnostico.md` §3.1) | `usuarioConPermiso` (`configuracion/_lib/guardia.ts:27`) | Único con 401 anónimo / 403 sin permiso, como define `AGENTS.md` |
| Cuerpo de error `{ success:false; error }` ×2 + inline ×3 | DUP-DATA-11 | exportar `ErrorResponse` de `http.ts` | `guardia.ts` duplica `ErrorBody` porque `ErrorResponse` no está exportado |
| «El cuerpo debe ser JSON válido» literal ×13 rutas | DUP-DATA-15 | `leerJsonObligatorio(request)` a crear en `_lib/http.ts` | Envolver `leerJson` + el `buildError` repetido |
| Carga paralela `GET /empresas` + `GET /oportunidades` desde el cliente | DUP-HK-13 | helper compartido que exija `success` y arrays | `CrmBoard` lee `{empresas}` directo; `useRegistroDesdeInactivas` exige `success` |
| Lista de opciones con 3 formas incompatibles | DUP-UI-13 | `OpcionSelect<T>` (`CrmSelect.tsx:8`) | `FiltroDropdown` (`OpcionDropdown`) y `SectorSelect` (`string[]`) deberían aceptarla |

### 6.2 Índice maestro (una fila por grupo, por sección)

| ID | Qué se duplica | Oficial designado | Sección |
|---|---|---|---|
| `DUP-TY-6` | shape guards de `http.ts` (`esDatosEmpresa`, `esDatosOportunidad`, `esCambioEtapa`, `esActividad`, `esMotivo`) vs reglas de `validar.ts` | Mantener ambos por diseño (guard = forma → 400 genérico; regla = mensaje exacto); documentar que `esDatosOportunidad` no valida `montoEstimado` | D |
| `DUP-TY-11` | Tipos/interfaces fuera de `src/types/` y `domain/` (application y presentation) | Los DTO de application que cruzan API→application (`RegistrarEntranteDatos`, `CrearOportunidadDatos`, `CambioSeguimiento`, `MoverExtras`, `RegistrarActividadDatos`, `FilaEvaluada`/`ResultadoImportacion`) a `domain/entities.ts`; los de presentation son locales y aceptables | D |
| `DUP-DATA-10` | Guards de sesión ×3 (`exigirCrm` 401, `usuarioCrm` 401, `usuarioConPermiso` 401/403) | `usuarioConPermiso('crm')` — distingue 401/403 y evita el permiso hardcodeado; `exigirCrm`/`usuarioCrm` deberían delegar en ella | E |
| `DUP-UI-1` | Constantes de etiqueta/título/leyenda idénticas redeclaradas por archivo, frente a `crmUi.ETIQUETA_CAMPO` (crmUi.ts:59) y `crmUi.LEYENDA` (crmUi.ts:57) | `crmUi.ETIQUETA_CAMPO` y `crmUi.LEYENDA` (`TITULO` es byte a byte `LEYENDA` sin `mb-0.5`); `DetalleVista.tsx:32` (`text-xs text-slate-500`) es otra cosa (`<dt>`), no duplicado. | A |
| `DUP-UI-2` | Shell de panel lateral (aside `fixed right-0 w-[420px]` + header con `h2`/`p` + botón × `aria-label="Cerrar panel"` + pie `sticky bottom-0` con Cancelar/acción) ×4, a propósito sin `ModalFrame` (no modal, `aria-modal="false"`) | ninguno hoy; extraer `PanelLateral` (header/pie con `data-pie-*`) en `crmUi` o un `.tsx` nuevo y adoptarlo en los cuatro. | A |
| `DUP-UI-3` | Shell de diálogo/popup ×3 | `ModalFrame` para modales; para popups no modales, `CrmSelect` (teclado completo) — `FiltroDropdown` debería reusar `CrmSelect` o al menos `escucharCierre`. | A |
| `DUP-UI-4` | Grupos de opción única (radio/píldoras/tiles) ×3+1 | `PildoraRadio` (MedioPills.tsx:25) como primitiva; los tiles de dirección y el radiogroup de íconos repiten su patrón «radio `absolute opacity-0` + `has-[:focus-visible]`». | A |
| `DUP-UI-5` | Bloque «label + input + error `role="alert"` con `aria-describedby`» ×5 | ninguno exportado; `Campo` (EntrantePanel.tsx:92) es el más completo — promoverlo a `Campo.tsx` y reusarlo en los demás. | A |
| `DUP-UI-6` | Dos contratos para crear un sector | `ResultadoSector` (NuevoSectorBox.tsx:10) — es el que sabe de duplicados y devuelve la entidad; `SectorSelect` debería aceptarlo. | A |
| `DUP-UI-7` | Insignia de estado «Configurado/Configurada» ×2 | `insigniaDe` (CampoSecreto.tsx:42) — extraer `InsigniaEstado` con prop `texto` para concordar género. | A |
| `DUP-UI-8` | Tabla de Inactivas con cabecera/vacío/carga/error/celdas duplicados por fuente (CRM vs SIGLA) | ninguno; extraer `TablaInactivas` con `columnas` parametrizadas (difiere solo en «Sector», «Último contacto» y el botón de acción). | A |
| `DUP-UI-9` | Input de búsqueda del tablero sin debounce ni clase `INPUT`, con `id` ausente | `BusquedaDebounced` (hacer `id` prop, hoy fijo `busqueda-inactivas`) — en el tablero el debounce es solo UX local, no red. | A |
| `DUP-UI-10` | Opciones de ORIGEN construidas dos veces | la de EntrantPanel.tsx:72 (más rica); mover a `crmUi`/`contactoForm` como `ORIGEN_OPCIONES` único. | A |
| `DUP-UI-11` | Bloque «Consultando SUNAT…» + `mensaje` + chip `badgeSunat` de `useConsultaRuc` renderizado a mano ×2 | ninguno; extraer `EstadoSunat` (ambos consumen `useConsultaRuc`). | A |
| `DUP-UI-12` | Chips/píldoras de filtro con `aria-pressed` y clases `border-sky-500 bg-sky-50 text-sky-600` ×3 dentro de CrmInactivas | ninguno; un `ChipFiltro` local (misma clase que `CrmCalendario.tsx:228` para fechas rápidas). | A |
| `DUP-UI-13` | Lista de opciones «valor/etiqueta» con tres formas incompatibles | `OpcionSelect<T>` (CrmSelect.tsx:8); `FiltroDropdown` y `SectorSelect` deberían aceptarla. | A |
| `DUP-UI-14` | Botón primario secundario «inline-flex h-8 rounded-lg border … hover:bg-slate-100» redeclarado | `crmUi.BOTON_PRIMARIO`/`BOTON_SECUNDARIO` (crmUi.ts:64/67) con variantes `!h-8`/peligro. | A |
| `DUP-HK-1` | esqueleto fetch+loading+error con flag `viva`/`cancelled` y clave de recarga | un `useCarga<T>(clave, fetcher)` que devuelva la **unión discriminada** de `useHistorial`/`useConsultaRuc` (`{estado:'cargando'/'error'/'listo', datos, reintentar}`) y guarde `clave` para descartar respuestas obsoletas; `datos` previos se conservan. | B |
| `DUP-HK-2` | lectura de respuesta CRM `{ok, error, empresa, oportunidad}` + guards | `useEntrante.ts` (guards con type predicate, cuerpo no-JSON tolerado); extraer a `presentation/http/leerRespuesta.ts`. | B |
| `DUP-HK-3` | extraer `error` del cuerpo con texto de respaldo | `leerError(res, alternativa)` (valida tipo y no-vacío). | B |
| `DUP-HK-4` | día calendario en Lima | `hoyEnZona` (zona e instante parametrizados, testeado); `hoyEnLima` debería delegar. | B |
| `DUP-HK-5` | `diasEntre` | fechas.ts (exportado y testeado); si la capa application→presentation está vetada, mover ambos a un módulo neutro de fechas de dominio. | B |
| `DUP-HK-6` | estado de la próxima acción | una función pura única en application (`estadoProximaAccion`) consumida por ambos; hay que decidir el caso `por_contactar`. | B |
| `DUP-HK-7` | regla de intentos/etapa tras una actividad | `calcularActividad` (application); la vista previa debe derivarse de un "prever" puro exportado por application, no re-implementarse. | B |
| `DUP-HK-8` | listas de nombres de día | fechas.ts — exportar `DIAS_LARGOS` junto a `DIAS` e importar desde CrmCalendario. | B |
| `DUP-HK-9` | estado como N `useState` vs unión discriminada | unión discriminada por operación (`carga`, `guardarUrl`, `guardarToken`, `probar`). | B |
| `DUP-HK-10` | visibilidad de la sugerencia "Pasar a Perdida" | resolverSugerencia.ts (authority); etiquetas.ts debe re-exportarla. | B |
| `DUP-HK-11` | regex de correo | `isValidCorreo` (además exige `CORREO_MAX_LENGTH`). | B |
| `DUP-HK-12` | clave de nombre (trim, espacios colapsados, minúsculas) | registrarEntrante.ts (el servidor decide coincidencias); exportar y consumir desde contactoForm. | B |
| `DUP-HK-13` | carga paralela de listas `GET /api/crm/empresas` + `/api/crm/oportunidades` | un helper compartido con la forma más estricta (valida `success` y arrays). | B |
| `DUP-HK-14` | hook de guardado con `guardando` + ref `enCurso` + `toast.error` | genérico `useGuardar(url, guards)` del que ambos sean casos. | B |
| `DUP-HK-15` | dos sistemas de clases (board vs pestaña configuración) | crmUi.ts para el CRM; estilos.ts es un legado a converger (ambos con `dark:`). | B |
| `DUP-BIZ-1` | guarda `if (!(await repo.getById(id))) throw new XNotFoundError(id)` repetida por caso de uso | ninguno hoy; los repos SQL (`sqlServerCrmEmpresaRepository.ts:265-410`, `sqlServerCrmOportunidadRepository.ts:250-309`) ya lanzan lo mismo en update, así que el patrón en application sobra en los casos que escriben y solo es necesario en los de solo lectura (`listarHistorial`, `consultarAtencion`, `registrarGeneral`). | C |
| `DUP-BIZ-2` | `medioOtro: medio === 'otro' ? actual.medioOtro : null` | `seguimientoDe` (`seguimiento.ts:3`); los otros dos ya parten de `...seguimientoDe(actual)` y vuelven a calcular el mismo campo. | C |
| `DUP-BIZ-3` | `new Date(\`${x}T00:00:00Z\`)` para anclar día Lima | `aFecha` en `presentation/components/fechas.ts:31` (privado); exponerlo en domain y reutilizarlo. | C |
| `DUP-BIZ-4` | comparadores de fecha con `?? ''` | `comparadorAbandonoBase`; los otros dos casos de `comparar` pueden delegar en un único comparador de ISO strings con `nulosPrimeroEnAsc`. | C |
| `DUP-BIZ-5` | validaciones de teléfono/correo/RUC reimplantadas en la importación | `validar.ts`; extraer `esRucValido`/`esTelefonoValido` puras y que `problemaDeFila` las use para generar la nota. | C |
| `DUP-BIZ-6` | día de hoy en Lima | `hoyEnLima` para application (sin `use client`); la de presentation debería delegar en ella. | C |
| `DUP-BIZ-7` | aritmética de fechas | `diasEntre` de `fechas.ts:70` es idéntico; moverlo a domain (`actividadServicios.ts` o un `domain/fechas.ts`) y borrar el de calcularAlertas. | C |
| `DUP-BIZ-8` | type guard de objeto plano | `esObjeto` de `_lib/http.ts`; application no debería importar de app/, así que el destino es un utilitario compartido en `src/features/crm/domain`. | C |
| `DUP-BIZ-9` | `esTimeout` + timeout 10 s | `clienteApifacturacion.ts` (referencia); la sonda debería reutilizar el cliente inyectándole un `fetch` de prueba en vez de reimplementar la llamada. | C |
| `DUP-BIZ-10` | dos clientes HTTP para apifacturacion | `ApiFacturacionCliente`; `probarApifacturacion` viola la dependencia application→infrastructure (importa `cifradoSecretos` y hace HTTP) y debería vivir en infrastructure o recibir un `IConsultaRucServicio`. | C |
| `DUP-BIZ-11` | regex RUC `^\d{11}$` | `validar.ts`; tres copias de la misma expresión. | C |
| `DUP-BIZ-12` | `sugerenciaVisible` | `resolverSugerencia.ts:9`; presentation debería importarla (CrmCard.tsx:214 usa la de application, etiquetas.ts la suya). | C |
| `DUP-TY-1` | regex RUC `^\d{11}$` ×8 | `validarRuc` (validar.ts:220) — único con mensaje de dominio y pruebas; los clientes deberían llamarlo vía `mensajeDe` como ya hace `contactoForm.ts:286`. | D |
| `DUP-TY-2` | teléfono `replace(/\D/g,'').length !== 9` ×3 servidor + 2 cliente | extraer `validarTelefono(valor): string / null` en validar.ts — hoy la regla vive inline dentro de `validarContactos`. | D |
| `DUP-TY-3` | búsqueda de sector case-insensitive ×3 servidor + 2 cliente | validar.ts:83 — y `resolverSector` (registrarEntrante.ts:140) debería delegar en un helper compartido `resolverSectorExistente(sectorTxt, sectores)`; la BD garantiza además UNIQUE (`sqlServerCrmEmpresaRepository.ts:434`). | D |
| `DUP-TY-4` | patrón de correo | `isValidCorreo` — las dos copias cliente aceptan correos > 200 que el servidor rechaza. | D |
| `DUP-TY-5` | `obligatorio/opcional` (validar.ts:29,34, no exportado el primero) vs throw manual | exportar `obligatorio` desde validar.ts y reutilizarlo. | D |
| `DUP-TY-7` | shape de usuario de sesión ×3 | `UsuarioSesion` en domain (o `src/types/`), los otros dos deberían ser alias. | D |
| `DUP-TY-8` | cuerpo de error ×2 | exportar `ErrorResponse` desde http.ts (o moverlo a `src/types/`). | D |
| `DUP-TY-9` | shape de contacto ×4 | `Contacto` (dominio); `ContactoForm`/`ContactoBorrador` deberían ser `ContactoForm = ContactoBorrador` (misma forma) y derivarse de `Contacto` con `NonNullable`. | D |
| `DUP-TY-10` | `ResultadoSector = Sector | mantener en NuevoSectorBox (es de presentación), pero el caso `duplicado` ya lo cubre `SectorDuplicadoError` del servidor — unificar mensajes. | D |
| `DUP-TY-12` | reglas de monto en cliente | `validarMontoEstimado` (validar.ts:289) — el panel ya importa de application/validar en `contactoForm.ts`. | D |
| `DUP-DATA-1` | `InteraccionDbRow` + `rowToInteraccion` (idénticos campo a campo) | extraer a `sqlserver/interaccionRow.ts` (única fuente de la fila compartida por `addInteraccion` y `updateSeguimiento`). | E |
| `DUP-DATA-2` | `inputsInteraccion` + `INSERT_INTERACCION` (misma lista de parámetros; difieren solo en cómo se liga `idEmpresa`: `@idEmpresa` del caller vs subselect `@id`) | misma unidad que DUP-DATA-1, con el `idEmpresa` como parámetro obligatorio. | E |
| `DUP-DATA-3` | `numeroDeError` + constantes de número de error (`NOT_FOUND 50404`, `FK_VIOLATION 547`; `UNIQUE_VIOLATION {2627,2601}`, `NOT_FOUND_DESTINO 50405` solo en Empresa) | `sqlserver/sqlErrors.ts` con `numeroDeError` + las 4 constantes. | E |
| `DUP-DATA-4` | bloque `catch → numeroDeError → error de dominio → rethrow` (son **7** sitios, no 5) | helper `traducirErrorSql(error, { notFound, duplicado, fkEmpresa })` en la misma unidad de DUP-DATA-3. | E |
| `DUP-DATA-5` | re-lectura tras escritura `const x = await this.getById(id); if (!x) throw …` | `OUTPUT INSERTED.*` generalizado o helper `releerOFallar(repo, id, Error)`. | E |
| `DUP-DATA-6` | dos mecanismos transaccionales — inline `SET XACT_ABORT ON; BEGIN TRAN … COMMIT` | `withCrmTransaction` (rollback tipado, error original preservado); `migrate.ts` puede quedarse inline por ser un batch DDL atómico. | E |
| `DUP-DATA-7` | troceado 500 + relleno `null` (`new Set`+`filter`, bucle `CHUNK`, `IN (@p0…)`), `resultado.set(id, null)` final | genérico `porLotes<T>(claves, 500, (lote) => …)`. | E |
| `DUP-DATA-8` | `const pool = await this.getPool(); await pool.connect();` repetido | método privado `conectado()` o conectar una vez en el constructor lazy. | E |
| `DUP-DATA-9` | getters cacheados con `intento.catch(() => { if (cachedX === intento) cachedX = null })` | factoría `cacheado<T>(() => Promise<T>)` y tres llamadas de una línea. | E |
| `DUP-DATA-11` | forma de cuerpo de error `{ success: false; error: string }` | exportar `ErrorResponse` desde `http.ts` y borrar `ErrorBody`. | E |
| `DUP-DATA-12` | predicate de objeto plano | `esObjeto` de `_lib/http.ts` (o mover a `src/lib/validacion.ts` para que infraestructura no importe de `app/api`). | E |
| `DUP-DATA-13` | detección de timeout + constante 10 s | `esTimeout` único junto al cliente (infraestructura) y que la prueba de application lo reutilice. | E |
| `DUP-DATA-14` | día calendario Lima `YYYY-MM-DD` vía `Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' })` | `fechaLima` en infraestructura es la referencia para fechas de BD; unificar con `fechas.ts` queda fuera de esta sección. | E |
| `DUP-DATA-15` | literal de ruta `body === undefined → buildError('El cuerpo debe ser JSON válido', 400)` | `leerJsonObligatorio(request): Promise<unknown / NextResponse>` en `_lib/http.ts`. | E |

---

## 7. Helpers de test reutilizables

Agregados por la feature `crm-tests-caracterizacion` (regla 8 de `AGENTS.md`): utilitarios de test que ya se usan en más de un archivo.

### `capturarRechazosNoManejados`, `asentar` — `src/features/crm/presentation/components/__tests__/crmTestUtils.ts:1`
Qué: `capturarRechazosNoManejados()` instala un listener `process.on('unhandledRejection')` acotado al test y devuelve `{ vistos: unknown[]; liberar(): void }` — sirve a los tests de caracterización que **prueban** que un componente no atrapa un rechazo (sin esto, vitest lo reporta como "Unhandled Rejection"); `asentar(iteraciones = 5)` drena microtasks dentro de `act`. Llamar `liberar()` en `finally`.
Firma: `export function capturarRechazosNoManejados(): { vistos: unknown[]; liberar: () => void }` · `export async function asentar(iteraciones?: number): Promise<void>`
Ejemplo:
```ts
const rechazos = capturarRechazosNoManejados();
try {
  fireEvent.click(botónGuardar); await asentar();
  expect(rechazos.vistos).toEqual([fallo]);          // el componente NO lo manejó
  expect(botónGuardar).toBeDisabled();                 // y `guardando` quedó en true
} finally { rechazos.liberar(); }
```
Uso: 10 archivos de `__tests__/` (RucFaltante.error, MotivoDialog, MedioDialog, SectorSelect, NuevoSectorBox, DetallePanel.error, AltaPanel, CrmBoard.entrante, CrmBoard.registrar) | Dup: —

#### Candidatos a consolidar (regla de tres ya cumplida; no hechos en esa pasada)
- `makeFakePool`/`errorSql` — 6 copias (`sqlserver/__tests__/{migrate,migrate.sql,sqlServerAtencionesRepository.sql,sqlServerCrmEmpresaRepository.sql}.test.ts`, `infrastructure/__tests__/{getCrmDb.arranque,sqlServerCrmOportunidadRepository.sql}.test.ts`) → oficial propuesto: `infrastructure/sqlserver/__tests__/fakePool.ts`.
- `stubFetch(...respuestas)` (cola guionizada por URL) — 3 copias (`__tests__/{useInactivasCompletas,useHistorial,useRegistroDesdeInactivas}.test.ts`) → oficial propuesto: `presentation/components/__tests__/stubFetch.ts`.

---

*Generado por análisis estático de solo lectura sobre `develop` @ `1823bff`. Las firmas fueron contrastadas con un volcado del compilador TypeScript del proyecto (409 exportaciones); los ejemplos de `SqlServerCrmOportunidadRepository` y `getCrmOportunidadesDb` se corrigieron respecto del informe original (usaban valores fuera de `ETAPAS_OPORTUNIDAD`/`RESULTADOS`).*
