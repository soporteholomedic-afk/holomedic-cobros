import { describe, expect, it } from 'vitest';

import { NOW, empresa, makeFakeRepo } from '@/features/crm/application/__tests__/fakeRepo';
import { ListarHistorialUseCase } from '@/features/crm/historial';

describe('ListarHistorialUseCase — historial con idOportunidad', () => {
  const filaRepo = (id: number, idEmpresa = 'e-1', idOportunidad: string | null = null) => ({
    idInteraccion: id, idEmpresa, idOportunidad, fecha: NOW, idUsuario: 'u-1', nombreUsuario: 'Scott',
    direccion: 'saliente' as const, medio: 'llamada' as const, medioOtro: null,
    resultado: 'conversamos' as const, resumen: `r${id}`,
  });

  it('returns the history of the empresa, newest first, carrying the linked oportunidad', async () => {
    const repo = makeFakeRepo(
      [empresa(), empresa({ idEmpresa: 'e-2', ruc: '20600000001' })],
      [filaRepo(1, 'e-1', 'o-1'), filaRepo(3, 'e-1'), filaRepo(2, 'e-1', 'o-2'), filaRepo(9, 'e-2')],
    );
    const lista = await new ListarHistorialUseCase(repo.empresaRepo).execute('e-1');
    expect(lista.map((i) => [i.idInteraccion, i.idOportunidad])).toEqual([[3, null], [2, 'o-2'], [1, 'o-1']]);
  });

  it('returns an empty list for an empresa without history', async () => {
    expect(await new ListarHistorialUseCase(makeFakeRepo([empresa()]).empresaRepo).execute('e-1')).toEqual([]);
  });

  it('throws EmpresaNotFoundError for an unknown empresa', async () => {
    await expect(new ListarHistorialUseCase(makeFakeRepo().empresaRepo).execute('nope')).rejects.toThrow(/Empresa not found/);
  });
});
