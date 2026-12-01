/**
 * Public entry of the historial feature (regla 5 de «Arquitectura CRM»):
 * consumers import only from here. Everything else in this folder is an
 * internal of the feature — see docs/crm-feature-plantilla.md.
 */
export { ListarHistorialUseCase } from './application/listarHistorial';
export { useHistorial, type EstadoHistorial } from './presentation/useHistorial';
export { HistorialContactos, fechaDeHistorial } from './presentation/HistorialContactos';
