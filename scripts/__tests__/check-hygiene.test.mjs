// Unit tests of the pure helpers behind `pnpm check:hygiene` (odd/tasks/herramientas-higiene.md, S2).
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

import { buildCloneKey, diffFindings, isDirectExecution, resolveScanned } from '../check-hygiene.mjs';

// vitest runs with cwd = project root; `import.meta.url` is not a file: URL under vite.
const SCRIPT = path.resolve(process.cwd(), 'scripts', 'check-hygiene.mjs');

const clone = (over = {}) => ({
  format: 'typescript',
  firstFile: { name: 'a.ts', start: 1 },
  secondFile: { name: 'b.ts', start: 50 },
  fragment: 'x\ny',
  lines: 2,
  ...over,
});

describe('check-hygiene — buildCloneKey', () => {
  it('ignores line numbers but not the fragment', () => {
    const base = buildCloneKey(clone());
    const moved = buildCloneKey(clone({ firstFile: { name: 'a.ts', start: 99 }, secondFile: { name: 'b.ts', start: 7 } }));
    expect(moved.key).toBe(base.key);
    expect(buildCloneKey(clone({ fragment: 'x\nz' })).key).not.toBe(base.key);
    expect(base.key).toMatch(/^typescript\|a\.ts\|b\.ts\|[0-9a-f]{12}$/);
  });

  it('sorts both files so A⇄B and B⇄A share the same identity', () => {
    const ab = buildCloneKey(clone());
    const ba = buildCloneKey(clone({ firstFile: { name: 'b.ts' }, secondFile: { name: 'a.ts' } }));
    expect(ba.key).toBe(ab.key);
  });

  it('resolves jscpd root-relative names to repo-relative paths (src/ and scripts/)', () => {
    expect(resolveScanned('proxy.ts')).toBe('src/proxy.ts');
    expect(resolveScanned('sync-sdk.mjs')).toBe('scripts/sync-sdk.mjs');
    expect(resolveScanned('does-not-exist.ts')).toBe('does-not-exist.ts');
    const cross = clone({ firstFile: { name: 'proxy.ts' }, secondFile: { name: 'sync-sdk.mjs' } });
    expect(buildCloneKey(cross).key.startsWith('typescript|scripts/sync-sdk.mjs|src/proxy.ts|')).toBe(true);
  });
});

describe('check-hygiene — diffFindings', () => {
  it('reports added and removed items', () => {
    expect(diffFindings(['a', 'b'], ['b', 'c'])).toEqual({ added: ['c'], removed: ['a'] });
    expect(diffFindings([], [])).toEqual({ added: [], removed: [] });
  });
});

describe('check-hygiene — direct execution', () => {
  it('recognizes the script itself and nothing else', () => {
    expect(isDirectExecution(SCRIPT, pathToFileURL(SCRIPT).href)).toBe(true);
    expect(isDirectExecution(SCRIPT, pathToFileURL(path.resolve(process.cwd(), 'package.json')).href)).toBe(false);
    expect(isDirectExecution('/some/other/entry.mjs', pathToFileURL(SCRIPT).href)).toBe(false);
    expect(isDirectExecution(undefined, pathToFileURL(SCRIPT).href)).toBe(false);
    expect(isDirectExecution(SCRIPT, 'not a url')).toBe(false);
  });

  it('still runs main() when invoked through a symlink (no silent false green)', (ctx) => {
    const dir = mkdtempSync(path.join(tmpdir(), 'check-hygiene-'));
    const link = path.join(dir, 'linked-check-hygiene.mjs');
    try {
      symlinkSync(SCRIPT, link, 'file');
    } catch (error) {
      rmSync(dir, { recursive: true, force: true });
      ctx.skip(`symlinks not permitted here: ${error.code ?? error.message}`);
      return;
    }
    try {
      const res = spawnSync(process.execPath, [link, '--no-knip', '--no-jscpd'], {
        cwd: path.resolve(SCRIPT, '..', '..'),
        encoding: 'utf8',
      });
      expect(res.status).toBe(0);
      expect(res.stdout).toContain('Hygiene check');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
