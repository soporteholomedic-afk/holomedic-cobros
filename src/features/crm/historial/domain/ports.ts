import type { ICrmEmpresaRepository } from '@/features/crm/domain/ports';

/**
 * Data the historial feature needs (regla 2: the use case depends on this
 * port, never on SQL Server). The shared SQL adapter of the CRM module
 * satisfies it structurally, and the API route injects it — the feature
 * owns no adapter of its own because the query is shared (regla 4).
 * A `Pick` cannot be an interface without an empty-body lint warning.
 */
export type IHistorialRepository = Pick<ICrmEmpresaRepository, 'getById' | 'listInteracciones'>;
