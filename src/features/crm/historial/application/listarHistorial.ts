import { EmpresaNotFoundError } from '@/features/crm/domain/errors';
import type { Interaccion } from '@/features/crm/domain/entities';

import type { IHistorialRepository } from '../domain/ports';

/** Contact history of an empresa, newest first. */
export class ListarHistorialUseCase {
  constructor(private readonly repo: IHistorialRepository) {}

  async execute(idEmpresa: string): Promise<Interaccion[]> {
    if (!(await this.repo.getById(idEmpresa))) throw new EmpresaNotFoundError(idEmpresa);
    return this.repo.listInteracciones(idEmpresa);
  }
}
