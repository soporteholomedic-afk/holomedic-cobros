| | |
|---|---|
| **Base** | `edc4adf` · generado el 2026-12-01 |
| **Comando** | `pnpm check:hygiene` — knip ^6.49.0 (exports/archivos/dependencias sin usar) + jscpd ^5.4.3 (código duplicado; motor Rust, binario nativo con build para Windows) |
| **Alcance** | knip: `src/**/*.{ts,tsx,mts,css}` + `scripts/**` (entries: app router de Next 16, `src/proxy.ts`, configs, tests de Vitest). jscpd: `src` y `scripts`, **sin** `__tests__/**` ni `*.test.*`, umbral 50 tokens / 5 líneas. |
| **Línea base** | `docs/hygiene-baseline.json`: el comando solo falla si aparecen hallazgos **nuevos** respecto de ella. |

> Hallazgos medidos **sin corregir nada**: es deuda preexistente; se decide caso por caso en tareas separadas.

## 1. Resumen

| Herramienta | Categoría | Hallazgos |
|---|---|---|
| knip | Archivos sin usar | **2** |
| knip | Dependencias sin usar | **3** |
| knip | devDependencies sin usar | **2** |
| knip | Exports sin usar | **85** |
| knip | Tipos exportados sin usar | **113** |
| jscpd | Clones (pares duplicados) | **230** |
| jscpd | Líneas duplicadas | **3839** (5.23 % de 73444 en 550 archivos) |

### knip: exports + tipos sin usar, por carpeta (top 12)

| Carpeta | Hallazgos |
|---|---|
| `src/features/crm` | 36 |
| `src/features/envio-resultados` | 24 |
| `src/types/entrevista-osteomuscular.ts` | 21 |
| `src/features/valoraciones` | 20 |
| `src/features/musculoesqueletica-pdf` | 16 |
| `src/types/index.ts` | 13 |
| `src/types/evaluacion-osteomuscular.ts` | 12 |
| `src/app/api` | 10 |
| `src/features/asistencia-rrhh` | 8 |
| `src/features/plantillas-editor` | 8 |
| `src/features/entrevista-osteomuscular` | 6 |
| `src/features/firma-correo` | 5 |

Cómo leerlo: un export «sin usar» es uno que **ningún otro archivo** importa (knip no cuenta el uso dentro del propio archivo). Puede ser código muerto o un export innecesario (dejarlo no exportado lo resuelve).

## 2. jscpd — clones más grandes (top 30 por líneas)

| # | Líneas | Formato | Archivo A | Archivo B |
|---|---|---|---|---|
| 1 | 102 | tsx | `src/app/areas/medicina/jjc/page.tsx` | `src/app/areas/musculoesqueletica/jjc/page.tsx` |
| 2 | 81 | tsx | `src/features/valoraciones/presentation/components/ClienteAutocomplete.tsx` | `src/features/valoraciones/presentation/components/PacienteAutocomplete.tsx` |
| 3 | 70 | typescript | `src/app/api/areas/medicina/pacientes/route.ts` | `src/app/api/areas/musculoesqueletica/pacientes/route.ts` |
| 4 | 64 | tsx | `src/features/evaluacion-osteomuscular/presentation/components/EvaluacionFormPag2.tsx` | `src/features/evaluacion-osteomuscular/presentation/components/EvaluacionFormPag3.tsx` |
| 5 | 59 | tsx | `src/features/entrevista-osteomuscular/presentation/components/EntrevistaLayoutShell.tsx` | `src/features/evaluacion-osteomuscular/presentation/components/EvaluacionLayoutShell.tsx` |
| 6 | 57 | typescript | `src/app/api/files/download/route.ts` | `src/app/api/files/preview/route.ts` |
| 7 | 44 | tsx | `src/app/areas/medicina/jjc/page.tsx` | `src/app/areas/musculoesqueletica/jjc/page.tsx` |
| 8 | 43 | tsx | `src/app/areas/medicina/jjc/page.tsx` | `src/app/areas/musculoesqueletica/jjc/page.tsx` |
| 9 | 38 | tsx | `src/app/areas/medicina/jjc/page.tsx` | `src/app/consolidados/page.tsx` |
| 10 | 37 | tsx | `src/app/areas/medicina/jjc/page.tsx` | `src/app/areas/musculoesqueletica/jjc/page.tsx` |
| 11 | 37 | typescript | `src/features/envio-resultados/infrastructure/pdf/PdfImageCompressorAdapter.ts` | `src/features/envio-resultados/infrastructure/pdf/PdfLibCompressorAdapter.ts` |
| 12 | 37 | tsx | `src/features/envio-resultados/presentation/components/wizard/Step2Camo.tsx` | `src/features/envio-resultados/presentation/components/wizard/Step3Emo.tsx` |
| 13 | 37 | tsx | `src/features/evaluacion-osteomuscular/presentation/components/EvaluacionFormPag1.tsx` | `src/features/evaluacion-osteomuscular/presentation/components/EvaluacionFormPag2.tsx` |
| 14 | 36 | typescript | `src/features/cobranza/presentation/helpers/buildCobranzaInterpolationContext.ts` | `src/utils/buildEmailHtml.ts` |
| 15 | 36 | typescript | `src/features/firma-correo/infrastructure/sqlserver/sqlServerFirmaRepository.ts` | `src/features/plantillas-editor/infrastructure/sqlserver/sqlServerTemplateRepository.ts` |
| 16 | 34 | tsx | `src/features/entrevista-osteomuscular/presentation/components/Paginacion.tsx` | `src/features/evaluacion-osteomuscular/presentation/components/Paginacion.tsx` |
| 17 | 33 | typescript | `src/features/entrevista-osteomuscular/presentation/hooks/useEntrevistaOsteomuscular.ts` | `src/features/evaluacion-osteomuscular/presentation/hooks/useEvaluacionOsteomuscular.ts` |
| 18 | 32 | tsx | `src/features/envio-resultados/presentation/components/wizard/Step2Camo.tsx` | `src/features/envio-resultados/presentation/components/wizard/Step3Emo.tsx` |
| 19 | 30 | typescript | `src/app/api/areas/medicina/jjc/evaluaciones/route.ts` | `src/app/api/areas/musculoesqueletica/jjc/entrevista/route.ts` |
| 20 | 30 | typescript | `src/app/api/areas/medicina/jjc/evaluaciones/route.ts` | `src/app/api/areas/musculoesqueletica/jjc/evaluacion/route.ts` |
| 21 | 30 | typescript | `src/app/api/asistencia/comandos/[id]/confirmar/route.ts` | `src/app/api/usuarios/[id]/firma/route.ts` |
| 22 | 30 | typescript | `src/features/envio-resultados/presentation/helpers/tokenResolvers/tablaCobranzaResolver.ts` | `src/features/envio-resultados/presentation/helpers/tokenResolvers/tablaValoracionesResolver.ts` |
| 23 | 29 | typescript | `src/app/api/plantillas/[id]/route.ts` | `src/app/api/plantillas/[id]/versions/route.ts` |
| 24 | 29 | typescript | `src/features/entrevista-osteomuscular/presentation/hooks/useEntrevistaOsteomuscular.ts` | `src/features/musculoesqueletica-pdf/testing/sampleSource.ts` |
| 25 | 27 | typescript | `src/app/api/areas/[id]/route.ts` | `src/app/api/usuarios/[id]/route.ts` |
| 26 | 27 | typescript | `src/app/api/plantillas/[id]/clone/route.ts` | `src/app/api/plantillas/[id]/restore/route.ts` |
| 27 | 27 | tsx | `src/app/areas/medicina/jjc/page.tsx` | `src/app/areas/musculoesqueletica/jjc/page.tsx` |
| 28 | 27 | tsx | `src/features/cobranza/presentation/components/CobranzaEmailComposer.tsx` | `src/features/envio-resultados/presentation/components/EmailEditor.tsx` |
| 29 | 25 | typescript | `src/app/api/asistencia/heartbeat/route.ts` | `src/app/api/asistencia/marcaciones/route.ts` |
| 30 | 25 | typescript | `src/features/crm/infrastructure/sqlserver/sqlServerCrmEmpresaRepository.ts` | `src/features/crm/infrastructure/sqlserver/sqlServerCrmOportunidadRepository.ts` |

Clones con el mismo archivo a ambos lados = bloques repetidos dentro de un mismo componente. El motor (jscpd 5.x, Rust) ajusta los clones a unidades sintácticas completas.

## 3. knip — salida completa

<details>
<summary>knip (texto)</summary>

```
Unused files (2)
src/features/envio-resultados/infrastructure/sqlserver/index.ts
src/utils/emailTextUtils.ts                                    
Unused dependencies (3)
@dnd-kit/sortable  package.json:22:6
mammoth            package.json:30:6
pdf-parse          package.json:35:6
Unused devDependencies (2)
@tailwindcss/cli  package.json:44:6
@types/bcryptjs   package.json:51:6
Unused exports (85)
COMPOSITE_VIEWBOX                            src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:54:14               
LEFT_EAR_BAND_START                          src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:71:14               
LEFT_EAR_BAND_END                            src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:72:14               
FACE_BAND_START                              src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:73:14               
FACE_BAND_END                                src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:74:14               
RIGHT_EAR_BAND_START                         src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:75:14               
RIGHT_EAR_BAND_END                           src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:76:14               
EAR_Y_START                                  src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:79:14               
EAR_Y_END                                    src/app/api/areas/medicina/jjc/[idAten]/pdf/faceBox.ts:80:14               
esMotivo                           function  src/app/api/crm/_lib/http.ts:183:17                                        
validarCriterio                    function  src/features/asistencia-rrhh/application/buscarMarcacionesRaw.ts:30:17     
normalizarDatos                    function  src/features/asistencia-rrhh/application/completarFicha.ts:49:17           
ESTADOS_EMPLEADO                             src/features/asistencia-rrhh/domain/entities.ts:19:14                      
ESTADOS_COMANDO                              src/features/asistencia-rrhh/domain/entities.ts:27:14                      
TIPOS_COMANDO                                src/features/asistencia-rrhh/domain/entities.ts:31:14                      
TIPOS_ALERTA                                 src/features/asistencia-rrhh/domain/entities.ts:35:14                      
RUTAS_PROTEGIDAS                             src/features/auth/domain/routes.ts:9:14                                    
isUniqueViolation                            src/features/cobranza/infrastructure/sqlserver/index.ts:4:32               
RUC_DE_PRUEBA                                src/features/crm/application/configuracion/configApifacturacion.ts:35:14   
codigoErrorConfig                  function  src/features/crm/application/configuracion/configApifacturacion.ts:60:17   
esUrlHttpValida                    function  src/features/crm/application/configuracion/configApifacturacion.ts:179:17  
TAMANO_PAGINA                                src/features/crm/application/listarEmpresasInactivas.ts:22:14              
calcularActividad                  function  src/features/crm/application/registrarActividad.ts:90:17                   
sugerenciaVisible                  function  src/features/crm/application/resolverSugerencia.ts:9:17                    
DIRECCION_LABELS                             src/features/crm/domain/entities.ts:54:14                                  
RESULTADO_LABELS                             src/features/crm/domain/entities.ts:63:14                                  
SqlServerCrmOportunidadRepository            src/features/crm/infrastructure/sqlserver/index.ts:2:10                    
SECTORES                                     src/features/crm/presentation/components/__tests__/crmFixtures.ts:131:14   
mensajeDe                          function  src/features/crm/presentation/components/contactoForm.ts:28:17             
accionInicialDe                    function  src/features/crm/presentation/components/contactoForm.ts:52:17             
validarAccion                      function  src/features/crm/presentation/components/contactoForm.ts:61:17             
accionACuerpo                      function  src/features/crm/presentation/components/contactoForm.ts:73:17             
resultadoDe                        function  src/features/crm/presentation/components/contactoForm.ts:136:17            
validarMedio                       function  src/features/crm/presentation/components/contactoForm.ts:188:17            
claveNombre                                  src/features/crm/presentation/components/contactoForm.ts:254:14            
partirDato                         function  src/features/crm/presentation/components/contactoForm.ts:268:17            
nuevaClave                                   src/features/crm/presentation/components/detalleBorrador.ts:28:14          
MESES_LARGOS                                 src/features/crm/presentation/components/fechas.ts:11:14                   
EASE                                         src/features/crm/presentation/components/vuelo.ts:2:14                     
movimientoReducido                 function  src/features/crm/presentation/components/vuelo.ts:22:17                    
tarjetaDe                          function  src/features/crm/presentation/components/vuelo.ts:26:17                    
DETALLE_IRRADIACION_PATTERN                  src/features/entrevista-osteomuscular/domain/detalleIrradiacion.ts:14:14   
AREA_MUSCULOESQUELETICA                      …uscular/infrastructure/sqlserver/EntrevistaOsteomuscularRepository.ts:7:14
PAGINAS                                      …c/features/entrevista-osteomuscular/presentation/constants/paginas.ts:1:14
mergeEntrevista                    function  …ista-osteomuscular/presentation/hooks/useEntrevistaOsteomuscular.ts:356:17
entrevistaReducer                  function  …ista-osteomuscular/presentation/hooks/useEntrevistaOsteomuscular.ts:390:17
streamToBuffer                     function  src/features/envio-resultados/application/sendResults.ts:97:23             
__setEnvioHistoryDbForTests        function  src/features/envio-resultados/infrastructure/getEnvioHistoryDb.ts:43:17    
escapeLikePattern                  function  …sultados/infrastructure/sqlserver/SqlServerEnvioHistoryRepository.ts:31:17
computeSearchColumns               function  …sultados/infrastructure/sqlserver/SqlServerEnvioHistoryRepository.ts:43:17
AREA_MUSCULOESQUELETICA                      …nfrastructure/sqlserver/SqlServerEvaluacionOsteomuscularRepository.ts:7:14
PAGINAS_EVALUACION                           …c/features/evaluacion-osteomuscular/presentation/constants/paginas.ts:1:14
FIRMA_STORAGE_AREA                           src/features/firma-correo/infrastructure/sqlserver/index.ts:14:36          
PdfServiceError                    class     src/features/musculoesqueletica-pdf/domain/errors.ts:7:14                  
mimeForPath                        function  src/features/musculoesqueletica-pdf/infrastructure/assets.ts:18:17         
dataUriFromBytes                   function  src/features/musculoesqueletica-pdf/infrastructure/assets.ts:22:17         
PAGE_TEMPLATE_PATHS                          src/features/musculoesqueletica-pdf/infrastructure/templates/index.ts:36:14
PAGE_1_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page1.ts:4:14 
PAGE_2_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page2.ts:10:14
PAGE_3_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page3.ts:8:14 
PAGE_4_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page4.ts:8:14 
PAGE_5_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page5.ts:8:14 
PAGE_6_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page6.ts:8:14 
PAGE_7_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page7.ts:8:14 
PAGE_8_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page8.ts:8:14 
PAGE_9_TEMPLATE_PATH                         src/features/musculoesqueletica-pdf/infrastructure/templates/page9.ts:8:14 
sampleAtencion                               src/features/musculoesqueletica-pdf/testing/sampleSource.ts:8:14           
sampleEvaluacion                             src/features/musculoesqueletica-pdf/testing/sampleSource.ts:259:14         
importePorMoneda                   function  src/features/valoraciones/domain/agrupacion.ts:22:17                       
IDE_TCH_PREOCUPACIONAL                       src/features/valoraciones/domain/consolidado.ts:16:14                      
IDE_TCH_ADICIONALES                          src/features/valoraciones/domain/consolidado.ts:17:14                      
NOMBRE_HOJA                                  …eatures/valoraciones/infrastructure/excel/valoracionesExcelReport.ts:40:14
etiquetaCosto                      function  …eatures/valoraciones/infrastructure/excel/valoracionesExcelReport.ts:61:17
generarValoracionesExcelWorkbook   function  …atures/valoraciones/infrastructure/excel/valoracionesExcelReport.ts:368:17
REPFACTURACION_BINDS                         src/features/valoraciones/infrastructure/sqlserver/index.ts:3:3            
TIPOS_TRABAJADOR_FALLBACK                    src/features/valoraciones/infrastructure/sqlserver/index.ts:4:3            
escapeLike                                   src/features/valoraciones/infrastructure/sqlserver/index.ts:5:3            
rowToRepFacturacion                          src/features/valoraciones/infrastructure/sqlserver/index.ts:6:3            
rowToConsolidado                   function  …valoraciones/infrastructure/sqlserver/SiglaValoracionesRepository.ts:92:17
rowToConsolidadoAdicional          function  …aloraciones/infrastructure/sqlserver/SiglaValoracionesRepository.ts:109:17
TIPOS_TRABAJADOR_FALLBACK                    …aloraciones/infrastructure/sqlserver/SiglaValoracionesRepository.ts:127:14
escapeLike                         function  …aloraciones/infrastructure/sqlserver/SiglaValoracionesRepository.ts:137:17
rowToRepFacturacion                function  …aloraciones/infrastructure/sqlserver/SiglaValoracionesRepository.ts:194:17
LOOKUP_DEBOUNCE_MS                           src/features/valoraciones/presentation/hooks/useLookup.ts:18:14            
MissingSmtpCredsError              class     src/utils/sendEmail.ts:48:14                                               
Unused exported types (113)
ResolvedFirmaPage                        interface  src/app/admin/plantillas/[area]/firma/resolveFirmaPageData.ts:27:18 
FirmaPageNotFoundResult                  interface  src/app/admin/plantillas/[area]/firma/resolveFirmaPageData.ts:32:18 
ResolvedArea                             interface  src/app/admin/plantillas/[area]/resolveAreaAndTemplates.ts:38:18    
NotFoundResult                           interface  src/app/admin/plantillas/[area]/resolveAreaAndTemplates.ts:44:18    
EstadoEmpleado                           type       src/features/asistencia-rrhh/domain/entities.ts:20:13               
TipoAlerta                               type       src/features/asistencia-rrhh/domain/entities.ts:36:13               
Usuario                                  interface  src/features/auth/domain/entities.ts:42:18                          
CobranzaHistorialStatus                  type       …/features/cobranza/presentation/hooks/useCobranzaHistorial.ts:24:13
CompanyContactStatus                     type       src/features/cobranza/presentation/hooks/useCompanyContact.ts:30:13 
SaveContactPayload                       interface  src/features/cobranza/presentation/hooks/useCompanyContact.ts:33:18 
FuenteApifacturacion                     type       …eatures/crm/application/configuracion/configApifacturacion.ts:37:13
EstadoFila                               type       src/features/crm/application/importarEmpresas.ts:8:13               
EstadoPrevio                             type       src/features/crm/application/registrarActividad.ts:46:13            
ActividadCalculada                       interface  src/features/crm/application/registrarActividad.ts:51:18            
AccionSugerencia                         type       src/features/crm/application/resolverSugerencia.ts:6:13             
ContactoDatos                            interface  src/features/crm/domain/entities.ts:273:18                          
EstadoOportunidad                        interface  src/features/crm/domain/entities.ts:353:18                          
ProveedorConfigApifacturacion            type       …es/crm/infrastructure/apifacturacion/clienteApifacturacion.ts:27:13
OpcionDropdown                           interface  src/features/crm/presentation/components/FiltroDropdown.tsx:7:18    
DatosAlertas                             interface  src/features/crm/presentation/components/useAlertasDia.ts:7:18      
EstadoConsultaRuc                        type       src/features/crm/presentation/components/useConsultaRuc.ts:8:13     
SegmentoCrm                              interface  …features/crm/presentation/components/useInactivasCompletas.ts:28:18
SegmentoSigla                            interface  …features/crm/presentation/components/useInactivasCompletas.ts:37:18
EntrevistaAction                         type       …teomuscular/presentation/hooks/useEntrevistaOsteomuscular.ts:383:13
InsertFn                                 type       src/features/envio-resultados/application/__tests__/fakes.ts:21:13  
UpdateStatusFn                           type       src/features/envio-resultados/application/__tests__/fakes.ts:22:13  
SendResultsCode                          type       src/features/envio-resultados/application/sendResults.ts:53:13      
SendResultsContext                       interface  src/features/envio-resultados/application/sendResults.ts:82:18      
FileNodeKind                             type       …features/envio-resultados/domain/file-system/FileSystemNode.ts:9:13
FileNodeKind                             type       src/features/envio-resultados/domain/ports.ts:14:15                 
DctContent                               type       …ultados/infrastructure/pdf/__tests__/helpers/dctPdfBuilder.ts:48:13
DctColorspace                            type       …ultados/infrastructure/pdf/__tests__/helpers/dctPdfBuilder.ts:51:13
DctFilterForm                            type       …ultados/infrastructure/pdf/__tests__/helpers/dctPdfBuilder.ts:54:13
CompanyGroup                             type       …envio-resultados/presentation/components/CompanySelector.tsx:135:15
WizardStepNumber                         type       …o-resultados/presentation/components/wizard/WizardStepper.tsx:24:13
TablaValoracionesRow                     interface  …envio-resultados/presentation/helpers/tokenResolvers/types.ts:77:18
TokenResolver                            interface  …nvio-resultados/presentation/helpers/tokenResolvers/types.ts:165:18
QuickSlotKind                            type       …/envio-resultados/presentation/hooks/useAttachAllProyectos.ts:37:13
WizardStep                               type       …eatures/envio-resultados/presentation/hooks/useEnvioWizard.ts:22:13
GenerarPdfStatus                         type       …features/envio-resultados/presentation/hooks/useGenerarPdf.ts:19:13
InformeOrderState                        type       …atures/envio-resultados/presentation/hooks/useInformeOrder.ts:11:13
SelectedPatients                         interface  …c/features/envio-resultados/presentation/hooks/usePatients.ts:13:18
PlantillasState                          type       …features/envio-resultados/presentation/hooks/usePlantillas.ts:10:13
UseSpitchesStatus                        type       …c/features/envio-resultados/presentation/hooks/useSpitches.ts:31:13
SaveFirmaApiSuccess                      interface  src/features/firma-correo/presentation/helpers/saveFirmaApi.ts:18:18
SaveFirmaApiFailure                      interface  src/features/firma-correo/presentation/helpers/saveFirmaApi.ts:24:18
FirmaCorreoStatus                        type       src/features/firma-correo/presentation/hooks/useFirmaCorreo.ts:6:13 
FirmaFormStatus                          type       src/features/firma-correo/presentation/hooks/useFirmaForm.ts:10:13  
GetAtencionDetalleResult                 type       src/features/jjc-mapper/domain/ports.ts:23:13                       
SaveEvaluacionInput                      interface  src/features/jjc-mapper/domain/ports.ts:26:18                       
PdfServiceLoaders                        interface  src/features/musculoesqueletica-pdf/application/pdfService.ts:15:18 
TableColumn                              interface  …atures/plantillas-editor/infrastructure/areaConfigRegistry.ts:16:18
TokenCategory                            interface  …atures/plantillas-editor/infrastructure/areaConfigRegistry.ts:41:18
DocumentoPendienteMockRow                interface  …atures/plantillas-editor/infrastructure/areaConfigRegistry.ts:51:18
TablaCobranzaMockRow                     interface  …atures/plantillas-editor/infrastructure/areaConfigRegistry.ts:59:18
TablaValoracionesMockRow                 interface  …atures/plantillas-editor/infrastructure/areaConfigRegistry.ts:71:18
BlockLike                                interface  …illas-editor/presentation/helpers/documentWithTokensAsText.ts:22:18
OtherInlineContent                       type       …ntillas-editor/presentation/helpers/postProcessTokenBlocks.ts:29:13
AnyInlineContent                         type       …ntillas-editor/presentation/helpers/postProcessTokenBlocks.ts:35:13
Membrete                                 type       src/features/valoraciones/infrastructure/pdf/template.ts:10:15      
PrefillContactoStatus                    type       …ures/valoraciones/presentation/hooks/useEnviarValoraciones.ts:30:13
EnvioValoracionesStatus                  type       …ures/valoraciones/presentation/hooks/useEnviarValoraciones.ts:31:13
EnviarValoracionesPayload                interface  …ures/valoraciones/presentation/hooks/useEnviarValoraciones.ts:33:18
DxIxBool                                 interface  src/types/entrevista-osteomuscular.ts:1:18                          
MolestiasLeves                           interface  src/types/entrevista-osteomuscular.ts:36:18                         
SeccionHombro                            interface  src/types/entrevista-osteomuscular.ts:66:18                         
SeccionCodo                              interface  src/types/entrevista-osteomuscular.ts:74:18                         
SeccionManoMuneca                        interface  src/types/entrevista-osteomuscular.ts:82:18                         
ParestesiaNocturna                       interface  src/types/entrevista-osteomuscular.ts:146:18                        
ParestesiaDiurna                         interface  src/types/entrevista-osteomuscular.ts:155:18                        
MolestiaCervicalIrradiada                interface  src/types/entrevista-osteomuscular.ts:164:18                        
DiagnosticoTrastorno                     interface  src/types/entrevista-osteomuscular.ts:177:18                        
IrradiacionCervical                      interface  src/types/entrevista-osteomuscular.ts:191:18                        
IrradiacionDorsal                        interface  src/types/entrevista-osteomuscular.ts:197:18                        
IrradiacionLumboSacra                    interface  src/types/entrevista-osteomuscular.ts:205:18                        
SeccionColumna                           interface  src/types/entrevista-osteomuscular.ts:213:18                        
AreaDistribucionAnotacionesColumna       interface  src/types/entrevista-osteomuscular.ts:233:18                        
Columna                                  interface  src/types/entrevista-osteomuscular.ts:238:18                        
AusenciaYTrastornos                      interface  src/types/entrevista-osteomuscular.ts:245:18                        
MiembroDominante                         interface  src/types/entrevista-osteomuscular.ts:257:18                        
TipoExamen                               interface  src/types/entrevista-osteomuscular.ts:262:18                        
EpisodioUltimoAno                        interface  src/types/entrevista-osteomuscular.ts:285:18                        
HerniaDiscoLumboSacra                    interface  src/types/entrevista-osteomuscular.ts:301:18                        
MedicoEvaluador                          interface  src/types/entrevista-osteomuscular.ts:316:18                        
ExamenInstrumentalItem                   interface  src/types/evaluacion-osteomuscular.ts:33:18                         
DolorPresionPalpacionProximal            interface  src/types/evaluacion-osteomuscular.ts:162:18                        
DolorMovimientoProximal                  interface  src/types/evaluacion-osteomuscular.ts:169:18                        
MiembrosSuperioresEvaluacion             interface  src/types/evaluacion-osteomuscular.ts:230:18                        
CifosisDorsalObs                         interface  src/types/evaluacion-osteomuscular.ts:238:18                        
LordosisLumbarObs                        interface  src/types/evaluacion-osteomuscular.ts:244:18                        
PresenciaEscoliosisObs                   interface  src/types/evaluacion-osteomuscular.ts:250:18                        
RitmoLumboPelvicoObs                     interface  src/types/evaluacion-osteomuscular.ts:258:18                        
DorsoCurvoEstructuradoCifoEscoliosisObs  interface  src/types/evaluacion-osteomuscular.ts:264:18                        
ApofisisCervicalDetalle                  interface  src/types/evaluacion-osteomuscular.ts:278:18                        
SegmentoCervicalDetalle                  interface  src/types/evaluacion-osteomuscular.ts:283:18                        
MotilidadColumna                         interface  src/types/evaluacion-osteomuscular.ts:337:18                        
GeneratePdfsResponse                     interface  src/types/generate-pdfs.ts:15:18                                    
ExcelRow                                 interface  src/types/index.ts:1:18                                             
SpitchType                               type       src/types/index.ts:53:15                                            
Company                                  type       src/types/index.ts:55:3                                             
Patient                                  type       src/types/index.ts:56:3                                             
PatientFile                              type       src/types/index.ts:57:3                                             
Spitch                                   type       src/types/index.ts:58:3                                             
EmailAttachment                          type       src/types/index.ts:59:3                                             
SpResultRow                              type       src/types/index.ts:64:3                                             
WorkerRow                                type       src/types/index.ts:65:3                                             
CompanyGroup                             type       src/types/index.ts:66:3                                             
OrderRow                                 type       src/types/index.ts:67:3                                             
UnifiedFicha                             type       src/types/index.ts:68:3                                             
UnifiedPerson                            type       src/types/index.ts:69:3                                             
GenerarPdfSummary                        interface  src/types/informe.ts:89:18                                          
PreguntaConFecha                         interface  src/types/jjc.ts:49:18                                              
SendEmailErrorCode                       type       src/utils/sendEmail.ts:34:13
```

</details>

## 4. jscpd — salida completa

Reporte JSON: `temp/hygiene/jscpd/jscpd-report.json` y consola `temp/hygiene/jscpd.txt` (gitignored; se regeneran en cada corrida).

