#!/usr/bin/env node
/**
 * Guardrail · @smartleader/ui ↔ Nutshell em sincronia.
 *
 * Verifica que TODO import de valor (componente/função/hook) que o Nutshell faz
 * de `@smartleader/ui` existe nos exports em runtime do pacote instalado. Se o
 * sml-ui foi atualizado (componente novo) mas o Nutshell não sincronizou (yalc
 * stale ou versão publicada antiga), o import resolve `undefined` e a SIA/app
 * quebra na inicialização com um erro críptico. Este check falha ANTES, com uma
 * mensagem acionável.
 *
 * Lê de `node_modules/@smartleader/ui/dist/index.js` · que é o símlink do .yalc
 * (modo local) OU o pacote publicado (modo registry) · então vale nos 2 modos.
 * Só valida imports de VALOR · `import type {...}` é checado pelo tsc, não causa
 * erro de inicialização.
 *
 * Roda automaticamente em `predev` e `prebuild`. Pula silenciosamente se o
 * pacote não estiver instalado nesse layout.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const PKG_NAME = '@smartleader/ui';
const distEntry = join(ROOT, 'node_modules', PKG_NAME, 'dist', 'index.js');

if (!existsSync(distEntry)) {
  // Pacote não instalado nesse layout · nada a checar.
  process.exit(0);
}

const RED = '\x1b[1;31m';
const YEL = '\x1b[1;33m';
const RST = '\x1b[0m';

/* --- 0. Versão instalada vs requerida (deploy / bump stale) -----------------
 * Cenário (Lucas): bumpar `@smartleader/ui` no package.json mas o npm não
 * re-baixar · node_modules fica com a versão velha → componente novo some →
 * crash de init. No modo yalc (`file:.yalc`) não há semver · pula essa parte. */
function parseVer(v) {
  const m = /(\d+)\.(\d+)\.(\d+)/.exec(v);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
/** Satisfaz o range pros casos usados no repo (`^x.y.z`, `~x.y.z`, exato). */
function satisfies(installed, range) {
  const i = parseVer(installed);
  const r = parseVer(range);
  if (!i || !r) return true; // range exótico · não bloqueia
  const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  if (range.startsWith('^')) {
    if (r[0] > 0) return i[0] === r[0] && cmp(i, r) >= 0;
    // caret em 0.x trava o minor: ^0.17.x := >=0.17.0 <0.18.0
    return i[0] === 0 && i[1] === r[1] && cmp(i, r) >= 0;
  }
  if (range.startsWith('~')) return i[0] === r[0] && i[1] === r[1] && cmp(i, r) >= 0;
  return cmp(i, r) === 0;
}

try {
  const rootPkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const required = rootPkg.dependencies?.[PKG_NAME] ?? '';
  if (required && !required.startsWith('file:') && !required.startsWith('link:')) {
    const installedPkg = JSON.parse(
      readFileSync(join(ROOT, 'node_modules', PKG_NAME, 'package.json'), 'utf8'),
    );
    const installed = installedPkg.version ?? '';
    if (installed && !satisfies(installed, required)) {
      console.error(
        `\n${RED}✗ Guardrail @smartleader/ui${RST} · versão instalada desatualizada.` +
          `\n   requerida: ${YEL}${required}${RST}   ·   instalada: ${YEL}${installed}${RST}` +
          `\n\nO package.json foi bumpado mas o node_modules não re-baixou (npm cacheia o pacote).` +
          `\n  → ${YEL}rm -rf node_modules/@smartleader/ui && npm install${RST}   (ou ${YEL}npm ci${RST} no deploy)\n`,
      );
      process.exit(1);
    }
  }
} catch {
  // package.json do pacote ausente/ilegível · segue pro check de exports.
}

/* --- 1. Nomes exportados em runtime pelo bundle --- */
const distSrc = readFileSync(distEntry, 'utf8');
const exportNames = new Set();
for (const block of distSrc.matchAll(/export\s*\{([\s\S]*?)\}/g)) {
  for (const raw of block[1].split(',')) {
    const spec = raw.trim();
    if (!spec) continue;
    // `local as Public` → Public · senão o próprio token.
    const asMatch = /\sas\s+([A-Za-z_$][\w$]*)\s*$/.exec(spec);
    const name = asMatch ? asMatch[1] : spec;
    if (/^[A-Za-z_$][\w$]*$/.test(name)) exportNames.add(name);
  }
}

if (exportNames.size === 0) {
  // Formato inesperado do bundle · não bloqueia (evita falso-positivo).
  process.exit(0);
}

/* --- 2. Imports de valor que o Nutshell faz de @smartleader/ui --- */
const SRC = join(ROOT, 'src');
const files = [];
(function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(entry)) files.push(full);
  }
})(SRC);

// `[^}]*` impede atravessar o `}` de outro import (senão captura react/lucide).
const IMPORT_RE = /import\s+(type\s+)?(?:[\w*\s]+,\s*)?\{([^}]*)\}\s*from\s*['"]@smartleader\/ui['"]/g;
const missing = new Map(); // name → arquivo onde aparece

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(IMPORT_RE)) {
    if (m[1]) continue; // `import type { ... }` · só tipos
    for (const raw of m[2].split(',')) {
      const spec = raw.trim();
      if (!spec || spec.startsWith('type ')) continue; // specifier `type X`
      // `Foo as Bar` → o importado é Foo (precisa existir no pacote).
      const imported = spec.split(/\s+as\s+/)[0].trim();
      if (!/^[A-Za-z_$][\w$]*$/.test(imported)) continue;
      if (!exportNames.has(imported) && !missing.has(imported)) {
        /* POSIX relativo · replace de `ROOT + '/'` não casa no Windows. */
        missing.set(imported, relative(ROOT, file).split(sep).join('/'));
      }
    }
  }
}

/* --- 3. Resultado --- */
if (missing.size === 0) {
  process.exit(0);
}

console.error(
  `\n${RED}✗ Guardrail @smartleader/ui${RST} · imports que NÃO existem no pacote instalado:`,
);
for (const [name, file] of missing) {
  console.error(`   - ${YEL}${name}${RST}  (ex: ${file})`);
}
console.error(
  `\nO sml-ui provavelmente foi atualizado mas o Nutshell não sincronizou ·` +
    ` esses imports resolveriam \`undefined\` e quebrariam na inicialização.\n` +
    `\n  → Modo local (../sml-ui):  ${YEL}npm run sml-ui:push${RST}  (rebuild + yalc push + restart)` +
    `\n  → Modo publicado:          atualize a versão de @smartleader/ui (precisa do componente novo)\n`,
);
process.exit(1);
