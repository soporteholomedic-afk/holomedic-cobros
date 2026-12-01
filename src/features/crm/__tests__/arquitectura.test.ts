import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Mechanical guard of the «Arquitectura CRM» rules (AGENTS.md) for every feature
 * folder under src/features/crm: a feature is a folder with a public `index.ts`.
 *
 *  Rule 1 — one folder per feature with UI, logic, data and tests together.
 *  Rule 2 — business logic stays pure (no framework, DB or network).
 *  Rule 5 — nobody imports a feature's internals; only its public entry.
 */

const SRC = path.resolve(process.cwd(), 'src');
const CRM = path.join(SRC, 'features', 'crm');
const CAPAS = ['application', 'domain', 'infrastructure', 'presentation'] as const;
const ES_TEST = /\.test\.(ts|tsx|mjs)$/;
const ES_FUENTE = /\.(ts|tsx)$/;

function esDirectorio(ruta: string): boolean {
  return statSync(ruta, { throwIfNoEntry: false })?.isDirectory() ?? false;
}

/** Feature folders: direct subdirectories of the CRM module with an `index.ts`. */
function features(): string[] {
  return readdirSync(CRM)
    .filter((nombre) => esDirectorio(path.join(CRM, nombre)))
    .filter((nombre) => existsSync(path.join(CRM, nombre, 'index.ts')))
    .sort();
}

/** Every source file under `dir`, tests included. */
function fuentes(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = path.join(dir, entrada.name);
    if (entrada.isDirectory()) return entrada.name === 'node_modules' ? [] : fuentes(ruta);
    return ES_FUENTE.test(entrada.name) ? [ruta] : [];
  });
}

/** Import specifiers of one file: `from '…'`, `import '…'` and `import('…')`. */
function especificadores(archivo: string): string[] {
  const texto = readFileSync(archivo, 'utf8');
  const specs: string[] = [];
  for (const m of texto.matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g)) specs.push(m[1]!);
  return specs;
}

function conIndex(ruta: string): string {
  return esDirectorio(ruta) ? path.join(ruta, 'index.ts') : ruta;
}

/** Absolute path a specifier points at (`@/` alias or relative, folder → its index.ts); packages are returned as is. */
function resolver(desde: string, spec: string): string {
  if (spec.startsWith('@/')) return conIndex(path.resolve(SRC, spec.slice(2)));
  if (spec.startsWith('.')) return conIndex(path.resolve(path.dirname(desde), spec));
  return spec;
}

function dentroDe(archivo: string, carpeta: string): boolean {
  const relativo = path.relative(carpeta, archivo);
  return relativo !== '' && !relativo.startsWith('..') && !path.isAbsolute(relativo);
}

/** The feature folder a path belongs to, if any. */
function featureDe(archivo: string): string | null {
  return features().find((nombre) => dentroDe(archivo, path.join(CRM, nombre))) ?? null;
}

describe('Arquitectura CRM — reglas aplicadas a cada carpeta de feature', () => {
  it('historial es una carpeta de feature (la plantilla de docs/crm-feature-plantilla.md)', () => {
    expect(features()).toContain('historial');
  });

  for (const nombre of features()) {
    const raiz = path.join(CRM, nombre);
    const archivos = fuentes(raiz);
    const pruebas = archivos.filter((a) => ES_TEST.test(a));
    const codigo = archivos.filter((a) => !ES_TEST.test(a) && !a.includes(`${path.sep}__tests__${path.sep}`));

    describe(nombre, () => {
      it('regla 1: lógica (application) y datos (domain) siempre; UI o adaptador según corresponda; tests junto al código; nada suelto en la raíz', () => {
        const sueltos = codigo.filter((a) => path.dirname(a) === raiz && path.basename(a) !== 'index.ts');
        expect(sueltos).toEqual([]);
        const capasPresentes = CAPAS.filter((capa) => esDirectorio(path.join(raiz, capa)));
        expect(capasPresentes).toEqual(expect.arrayContaining(['application', 'domain']));
        expect(pruebas.length).toBeGreaterThan(0);
        expect(pruebas.every((p) => p.includes(`${path.sep}__tests__${path.sep}`))).toBe(true);
      });

      it('regla 2: la lógica (application, domain) es pura — sin framework, base de datos ni red', () => {
        const prohibido = [
          /^next\b/,
          /^react\b/,
          /^mssql\b/,
          /(^|\/)infrastructure\//,
          /(^|\/)presentation\//,
          /getCrmDb/,
        ];
        const logicas = codigo.filter((a) => /[\\/](application|domain)[\\/]/.test(a));
        expect(logicas.length).toBeGreaterThan(0);
        for (const archivo of logicas) {
          for (const spec of especificadores(archivo)) {
            expect(prohibido.some((re) => re.test(spec)), `${path.relative(process.cwd(), archivo)} → ${spec}`).toBe(false);
          }
          expect(readFileSync(archivo, 'utf8')).not.toMatch(/\bfetch\(/);
        }
      });
    });
  }

  it('regla 5: desde cualquier punto de src solo se importa la entrada pública (index.ts) de una feature, nunca sus internos', () => {
    // Every source file of the app is scanned: the consumers rule 5 names (routes,
    // other features, shared code) live OUTSIDE the feature folder.
    const invasiones = fuentes(SRC)
      .flatMap((archivo) => especificadores(archivo).map((spec) => ({ archivo, spec, destino: resolver(archivo, spec) })))
      .filter(({ destino }) => path.isAbsolute(destino))
      .filter(({ archivo, destino }) => {
        const objetivo = featureDe(destino);
        if (!objetivo) return false;
        if (objetivo === featureDe(archivo)) return false; // own folder
        return destino !== path.join(CRM, objetivo, 'index.ts');
      })
      .map(({ archivo, spec }) => `${path.relative(process.cwd(), archivo)} → ${spec}`);
    expect(invasiones).toEqual([]);
  });
});
