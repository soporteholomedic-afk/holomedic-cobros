#!/usr/bin/env node
// Hygiene gate: runs knip (unused files / exports / types / dependencies) and
// jscpd (duplicated code) and compares the findings with the committed baseline
// (docs/hygiene-baseline.json). Exits 1 only when something NEW shows up, so the
// check is usable on a code base that already carries pre-existing findings.
//
//   pnpm check:hygiene                    # compare against the baseline (the gate)
//   pnpm check:hygiene --update-baseline  # accept the current state as the new baseline
//   pnpm check:hygiene --write-report docs/hygiene-reporte-inicial.md   # markdown report of this run
//   pnpm check:hygiene --no-knip | --no-jscpd
//
// Raw reports are written to temp/hygiene/ (gitignored). The pure helpers are
// exported for scripts/__tests__/check-hygiene.test.mjs.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'temp', 'hygiene');
const BASELINE_FILE = path.join(ROOT, 'docs', 'hygiene-baseline.json');
const KNIP_TXT = path.join(OUT_DIR, 'knip.txt');
const KNIP_JSON = path.join(OUT_DIR, 'knip.json');
const JSCPD_TXT = path.join(OUT_DIR, 'jscpd.txt');
const JSCPD_JSON = path.join(OUT_DIR, 'jscpd', 'jscpd-report.json');
/** knip issue categories that count for the gate (see https://knip.dev/reference/issues). */
const KNIP_CATEGORIES = [
  'files',
  'dependencies',
  'devDependencies',
  'optionalPeerDependencies',
  'unlisted',
  'unresolved',
  'binaries',
  'duplicates',
  'exports',
  'nsExports',
  'types',
  'nsTypes',
  'enumMembers',
  'classMembers',
];
const MAX_LISTED = 25;
const WINDOWS = process.platform === 'win32';

const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

/** Roots jscpd scans, read from .jscpd.json so there is a single source of truth. */
function scannedRoots() {
  const config = readJson(path.join(ROOT, '.jscpd.json'));
  return [].concat(config.path ?? ['src']);
}

/**
 * jscpd reports file names relative to each scanned root (not to the repo), so a
 * clone between `src/app/x.ts` and `src/app/y.ts` comes as `app/x.ts`. Resolve the
 * name against the configured roots so keys and reports are repo-relative and two
 * homonymous files under different roots cannot collide.
 */
export function resolveScanned(name, roots = scannedRoots()) {
  const normalized = String(name).split(path.sep).join('/');
  for (const root of roots) {
    if (existsSync(path.join(ROOT, root, normalized))) return `${root}/${normalized}`;
  }
  return normalized;
}

/** Stable identity of a jscpd clone: format + both files + hash of the fragment (no line numbers). */
export function buildCloneKey(d, roots) {
  const a = resolveScanned(d.firstFile.name, roots);
  const b = resolveScanned(d.secondFile.name, roots);
  const [f1, f2] = [a, b].sort();
  const hash = createHash('sha1').update(d.fragment).digest('hex').slice(0, 12);
  return { key: `${d.format}|${f1}|${f2}|${hash}`, lines: d.lines, format: d.format, a, b };
}

/** Added / removed items between two sorted lists (strings). */
export function diffFindings(before = [], after = []) {
  const b = new Set(before);
  const a = new Set(after);
  return {
    added: after.filter((x) => !b.has(x)),
    removed: before.filter((x) => !a.has(x)),
  };
}

function run(cmd, cmdArgs, { captureFile } = {}) {
  const res = spawnSync(cmd, cmdArgs, { cwd: ROOT, encoding: 'utf8', shell: WINDOWS, maxBuffer: 64 * 1024 * 1024 });
  const out = `${res.stdout ?? ''}${res.stderr ?? ''}`;
  if (captureFile) writeFileSync(captureFile, out);
  if (res.error) throw new Error(`${cmd} could not be started: ${res.error.message}`);
  return { code: res.status ?? 1, out };
}

// --- knip -----------------------------------------------------------------------------------
function collectKnip() {
  const human = run('knip', [], { captureFile: KNIP_TXT });
  if (human.code === 2) {
    console.error(`knip: configuration error\n${human.out}`);
    process.exit(2);
  }
  // With `shell: true` (Windows) Node joins the arguments with spaces: quote the path.
  const outputFile = WINDOWS ? `json="${KNIP_JSON}"` : `json=${KNIP_JSON}`;
  run('knip', ['--reporter', 'json', '--output-file', outputFile]);
  const report = readJson(KNIP_JSON);
  const current = Object.fromEntries(KNIP_CATEGORIES.map((c) => [c, []]));
  for (const issue of report.issues ?? []) {
    for (const category of KNIP_CATEGORIES) {
      for (const item of issue[category] ?? []) {
        const name = item.name ?? item.specifier ?? item.id ?? JSON.stringify(item);
        current[category].push(`${rel(issue.file)}:${name}${item.kind ? ` (${item.kind})` : ''}`);
      }
    }
  }
  for (const category of KNIP_CATEGORIES) current[category].sort();
  return current;
}

// --- jscpd ----------------------------------------------------------------------------------
function collectJscpd() {
  run('jscpd', [], { captureFile: JSCPD_TXT });
  const report = readJson(JSCPD_JSON);
  const total = report.statistics.total;
  const cloneDetails = (report.duplicates ?? []).map((d) => buildCloneKey(d));
  return {
    clones: cloneDetails.map((c) => c.key).sort(),
    cloneDetails,
    duplicatedLines: total.duplicatedLines,
    percentage: Number(total.percentage.toFixed(2)),
    sources: total.sources,
    lines: total.lines,
  };
}

// --- baseline -------------------------------------------------------------------------------
function gitHead() {
  const res = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8', shell: WINDOWS });
  return (res.stdout ?? '').trim() || 'unknown';
}

// --- report ---------------------------------------------------------------------------------
const KNIP_LABELS = {
  files: 'Archivos sin usar',
  dependencies: 'Dependencias sin usar',
  devDependencies: 'devDependencies sin usar',
  exports: 'Exports sin usar',
  types: 'Tipos exportados sin usar',
  unlisted: 'Imports no declarados',
  unresolved: 'Imports no resueltos',
  duplicates: 'Mismo nombre exportado dos veces',
  enumMembers: 'Miembros de enum sin usar',
  classMembers: 'Miembros de clase sin usar',
};

/** Markdown report of the current findings (Spanish prose, like the rest of the project docs). */
function renderReport(current, knip, jscpd) {
  const out = [];
  const versions = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')).devDependencies;
  out.push('| | |', '|---|---|');
  out.push(`| **Base** | \`${current.base}\` · generado el ${current.generatedAt.slice(0, 10)} |`);
  out.push(`| **Comando** | \`pnpm check:hygiene\` — knip ${versions.knip} (exports/archivos/dependencias sin usar) + jscpd ${versions.jscpd} (código duplicado; motor Rust, binario nativo con build para Windows) |`);
  out.push('| **Alcance** | knip: `src/**/*.{ts,tsx,mts,css}` + `scripts/**` (entries: app router de Next 16, `src/proxy.ts`, configs, tests de Vitest). jscpd: `src` y `scripts`, **sin** `__tests__/**` ni `*.test.*`, umbral 50 tokens / 5 líneas. |');
  out.push(`| **Línea base** | \`${rel(BASELINE_FILE)}\`: el comando solo falla si aparecen hallazgos **nuevos** respecto de ella. |`);
  out.push('', '> Hallazgos medidos **sin corregir nada**: es deuda preexistente; se decide caso por caso en tareas separadas.', '', '## 1. Resumen', '', '| Herramienta | Categoría | Hallazgos |', '|---|---|---|');
  if (knip) for (const category of KNIP_CATEGORIES) if (knip[category].length) out.push(`| knip | ${KNIP_LABELS[category] ?? category} | **${knip[category].length}** |`);
  if (jscpd) {
    out.push(`| jscpd | Clones (pares duplicados) | **${jscpd.clones.length}** |`);
    out.push(`| jscpd | Líneas duplicadas | **${jscpd.duplicatedLines}** (${jscpd.percentage} % de ${jscpd.lines} en ${jscpd.sources} archivos) |`);
  }
  if (knip) {
    const byDir = new Map();
    for (const category of ['exports', 'types']) {
      for (const item of knip[category]) {
        const dir = item.split(':')[0].split('/').slice(0, 3).join('/');
        byDir.set(dir, (byDir.get(dir) ?? 0) + 1);
      }
    }
    out.push('', '### knip: exports + tipos sin usar, por carpeta (top 12)', '', '| Carpeta | Hallazgos |', '|---|---|');
    for (const [dir, n] of [...byDir].sort((a, b) => b[1] - a[1]).slice(0, 12)) out.push(`| \`${dir}\` | ${n} |`);
    out.push('', 'Cómo leerlo: un export «sin usar» es uno que **ningún otro archivo** importa (knip no cuenta el uso dentro del propio archivo). Puede ser código muerto o un export innecesario (dejarlo no exportado lo resuelve).');
  }
  if (jscpd && jscpd.cloneDetails.length) {
    out.push('', '## 2. jscpd — clones más grandes (top 30 por líneas)', '', '| # | Líneas | Formato | Archivo A | Archivo B |', '|---|---|---|---|---|');
    const top = [...jscpd.cloneDetails].sort((a, b) => b.lines - a.lines).slice(0, 30);
    top.forEach((c, i) => {
      const [f1, f2] = [c.a, c.b].sort();
      out.push(`| ${i + 1} | ${c.lines} | ${c.format} | \`${f1}\` | \`${f2}\` |`);
    });
    out.push('', 'Clones con el mismo archivo a ambos lados = bloques repetidos dentro de un mismo componente. El motor (jscpd 5.x, Rust) ajusta los clones a unidades sintácticas completas.');
  }
  if (knip && existsSync(KNIP_TXT)) {
    out.push('', '## 3. knip — salida completa', '', '<details>', '<summary>knip (texto)</summary>', '', '```', readFileSync(KNIP_TXT, 'utf8').trimEnd(), '```', '', '</details>');
  }
  out.push('', '## 4. jscpd — salida completa', '', `Reporte JSON: \`${rel(JSCPD_JSON)}\` y consola \`${rel(JSCPD_TXT)}\` (gitignored; se regeneran en cada corrida).`, '');
  return out.join('\n');
}

// --- main -----------------------------------------------------------------------------------
function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  if (reportPath && !runKnip) {
    console.error('--write-report needs knip on (the report embeds the knip text output)');
    process.exit(2);
  }
  if (updateBaseline && (!runKnip || !runJscpd)) {
    console.error('--update-baseline needs both tools on: a partial baseline would flag everything as new on the next full run');
    process.exit(2);
  }
  console.log(`Hygiene check — knip: ${runKnip ? 'on' : 'off'}, jscpd: ${runJscpd ? 'on' : 'off'}`);
  const knip = runKnip ? collectKnip() : null;
  const jscpd = runJscpd ? collectJscpd() : null;

  const current = {
    schema: 1,
    generatedAt: new Date().toISOString(),
    base: gitHead(),
    knip: knip ? Object.fromEntries(KNIP_CATEGORIES.map((c) => [c, knip[c]])) : undefined,
    jscpd: jscpd
      ? { clones: jscpd.clones, duplicatedLines: jscpd.duplicatedLines, percentage: jscpd.percentage, sources: jscpd.sources, lines: jscpd.lines }
      : undefined,
  };

  const summary = [];
  if (knip) {
    for (const category of KNIP_CATEGORIES) {
      if (knip[category].length) summary.push(`  knip ${category.padEnd(24)} ${knip[category].length}`);
    }
  }
  if (jscpd) {
    summary.push(`  jscpd clones                   ${jscpd.clones.length}`);
    summary.push(`  jscpd duplicated lines         ${jscpd.duplicatedLines} (${jscpd.percentage}% of ${jscpd.lines} lines, ${jscpd.sources} files)`);
  }

  if (reportPath) {
    const target = path.resolve(ROOT, reportPath);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, `${renderReport(current, knip, jscpd)}\n`);
    console.log(`\nReport written: ${rel(target)}`);
  }

  if (updateBaseline || !existsSync(BASELINE_FILE)) {
    const { knip: currentKnip, jscpd: currentJscpd, ...head } = current;
    const baseline = { ...head, knip: currentKnip, jscpd: currentJscpd ? { ...currentJscpd } : undefined };
    writeFileSync(BASELINE_FILE, `${JSON.stringify(baseline, null, 2)}\n`);
    console.log(`\n${updateBaseline ? 'Baseline updated' : 'Baseline created'}: ${rel(BASELINE_FILE)} (base ${current.base})`);
    console.log(summary.join('\n'));
    console.log(`\nRaw reports: ${rel(KNIP_TXT)} · ${rel(JSCPD_TXT)}`);
    return 0;
  }

  const baseline = readJson(BASELINE_FILE);
  const regressions = [];
  const improvements = [];
  if (knip) {
    for (const category of KNIP_CATEGORIES) {
      const { added, removed } = diffFindings(baseline.knip?.[category] ?? [], knip[category]);
      regressions.push(...added.map((item) => `knip ${category}: ${item}`));
      improvements.push(...removed.map((item) => `knip ${category}: ${item}`));
    }
  }
  if (jscpd) {
    const { added, removed } = diffFindings(baseline.jscpd?.clones ?? [], jscpd.clones);
    regressions.push(...added.map((key) => `jscpd clone: ${key}`));
    improvements.push(...removed.map((key) => `jscpd clone: ${key}`));
  }

  console.log(`\nCurrent findings (baseline ${rel(BASELINE_FILE)} @ ${baseline.base}):`);
  console.log(summary.join('\n'));
  if (jscpd && baseline.jscpd) {
    const delta = jscpd.duplicatedLines - baseline.jscpd.duplicatedLines;
    console.log(`  jscpd duplicated lines delta   ${delta >= 0 ? '+' : ''}${delta}`);
  }
  console.log(`\nNew findings: ${regressions.length} · resolved since baseline: ${improvements.length}`);
  if (improvements.length) {
    console.log('\nResolved since the baseline (run `pnpm check:hygiene --update-baseline` to accept):');
    for (const line of improvements.slice(0, MAX_LISTED)) console.log(`  - ${line}`);
    if (improvements.length > MAX_LISTED) console.log(`  … ${improvements.length - MAX_LISTED} more`);
  }
  if (regressions.length) {
    console.log('\nNEW findings (fix them, or extend the baseline only with a justified reason):');
    for (const line of regressions.slice(0, MAX_LISTED)) console.log(`  + ${line}`);
    if (regressions.length > MAX_LISTED) console.log(`  … ${regressions.length - MAX_LISTED} more`);
    if (jscpd) {
      const newClones = jscpd.cloneDetails.filter((c) => regressions.includes(`jscpd clone: ${c.key}`));
      for (const c of newClones.slice(0, MAX_LISTED)) console.log(`    ${c.format} ${c.lines} lines: ${c.a} ⇄ ${c.b}`);
    }
    console.log(`\nRaw reports: ${rel(KNIP_TXT)} · ${rel(JSCPD_TXT)} · ${rel(JSCPD_JSON)}`);
    return 1;
  }
  console.log('\nOK: no new findings.');
  return 0;
}

const args = new Set(process.argv.slice(2));
const runKnip = !args.has('--no-knip');
const runJscpd = !args.has('--no-jscpd');
const updateBaseline = args.has('--update-baseline');
const reportArg = process.argv.find((a) => a === '--write-report' || a.startsWith('--write-report='));
const reportPath = reportArg ? (reportArg.includes('=') ? reportArg.split('=')[1] : process.argv[process.argv.indexOf(reportArg) + 1]) : null;

/**
 * True only when this file is the program being run (not an import). Compares real
 * paths so a symlinked or non-canonically-cased invocation on Windows still runs.
 */
export function isDirectExecution(argv1 = process.argv[1], moduleUrl = import.meta.url) {
  if (!argv1) return false;
  try {
    return realpathSync(argv1) === fileURLToPath(moduleUrl);
  } catch {
    return false;
  }
}

if (isDirectExecution()) {
  process.exit(main());
}
