import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Interaccion } from '@/features/crm/domain/entities';
import { useHistorial } from '@/features/crm/historial';

/** Only what the board suite (CrmBoard.historial.test.tsx) does not pin at the unit level. */

const URL_HISTORIAL = '/api/crm/empresas/e-1/historial';
const interaccion = (id: number): Interaccion => ({
  idInteraccion: id,
  idEmpresa: 'e-1',
  idOportunidad: null,
  fecha: '2026-10-31T15:00:00.000Z',
  idUsuario: 'u-1',
  nombreUsuario: 'Scott',
  direccion: 'saliente',
  medio: 'llamada',
  medioOtro: null,
  resultado: 'conversamos',
  resumen: null,
});

interface Pendiente {
  url: string;
  resolver: (r: { ok: boolean; status: number; json: () => Promise<unknown> }) => void;
  rechazar: (e: unknown) => void;
}

/** fetch stub whose answers the test resolves by hand, in the order it chooses. */
function stubFetch(): Pendiente[] {
  const pendientes: Pendiente[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (url: string) =>
        new Promise((resolver, rechazar) => {
          pendientes.push({ url: String(url), resolver, rechazar });
        }),
    ),
  );
  return pendientes;
}

const respuesta = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });

async function responder(p: Pendiente | undefined, status: number, body: unknown): Promise<void> {
  await act(async () => {
    p?.resolver(respuesta(status, body));
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useHistorial', () => {
  it('asks exactly /api/crm/empresas/{id}/historial on mount and lands on listo with the interacciones', async () => {
    const pendientes = stubFetch();
    const { result } = renderHook(() => useHistorial('e-1', 'v1'));
    expect(result.current.estado).toBe('cargando');
    expect(pendientes.map((p) => p.url)).toEqual([URL_HISTORIAL]);
    await responder(pendientes[0], 200, { success: true, interacciones: [interaccion(2), interaccion(1)] });
    expect(result.current).toMatchObject({ estado: 'listo', interacciones: [interaccion(2), interaccion(1)] });
  });

  it('answers error when the body carries no interacciones array', async () => {
    const pendientes = stubFetch();
    const { result } = renderHook(() => useHistorial('e-1', 'v1'));
    await responder(pendientes[0], 200, { success: true });
    expect(result.current.estado).toBe('error');
  });

  it('answers error when the network rejects the request', async () => {
    const pendientes = stubFetch();
    const { result } = renderHook(() => useHistorial('e-1', 'v1'));
    await act(async () => {
      pendientes[0]!.rechazar(new Error('offline'));
    });
    expect(result.current.estado).toBe('error');
  });

  it('never shows a stale answer: the history of the previous version is discarded once the key changed', async () => {
    const pendientes = stubFetch();
    const { result, rerender } = renderHook(({ version }: { version: string }) => useHistorial('e-1', version), {
      initialProps: { version: 'v1' },
    });
    rerender({ version: 'v2' });
    expect(result.current.estado).toBe('cargando');
    expect(pendientes).toHaveLength(2);

    await responder(pendientes[1], 200, { success: true, interacciones: [interaccion(9)] });
    expect(result.current).toMatchObject({ estado: 'listo', interacciones: [interaccion(9)] });

    await responder(pendientes[0], 200, { success: true, interacciones: [interaccion(1)] });
    expect(result.current).toMatchObject({ estado: 'listo', interacciones: [interaccion(9)] });
  });
});
