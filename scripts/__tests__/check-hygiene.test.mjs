// Unit tests of the pure helpers behind `pnpm check:hygiene` (odd/tasks/herramientas-higiene.md, S2).
import { describe, expect, it } from 'vitest';

import { buildCloneKey, diffFindings, resolveScanned } from '../check-hygiene.mjs';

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
