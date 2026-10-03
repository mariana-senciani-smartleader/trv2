#!/usr/bin/env node
/**
 * Conversor one-shot · roda DEPOIS de copiar o sml_uc pra
 * src/modules/admin/treinamento/universidade/ · remove diretivas e ajustes
 * que sao especificos do Next.js e nao fazem sentido no Vite/SPA.
 *
 * Idempotente · pode rodar varias vezes sem efeitos colaterais.
 *
 * O que faz:
 * 1. Remove diretivas "use client" / 'use client' do topo dos arquivos.
 * 2. Reporta arquivos modificados.
 *
 * O que NAO faz (intencional):
 * - Reescrita de `next/image`, `next/link`, `next/navigation` · sao resolvidos
 *   via alias no vite.config.ts pros shims em lib/next-*-shim.*
 * - Reescrita de imports `@/...` · alias '@' continua valendo, escopado pra
 *   este modulo (ver tsconfig.app.json e vite.config.ts).
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(
  __dirname,
  '..',
  'src',
  'modules',
  'admin',
  'treinamento',
  'universidade',
);

let scanned = 0;
let modified = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!/\.(tsx?|jsx?)$/.test(entry.name)) continue;
    scanned += 1;
    const before = fs.readFileSync(full, 'utf8');
    let after = before;

    /* Remove "use client" / 'use client' nas primeiras linhas (com ou sem ;) */
    after = after.replace(/^(["'])use client\1;?[ \t]*\r?\n/m, '');
    /* Caso o "use client" tenha linha em branco depois, normaliza */
    after = after.replace(/^(?:\r?\n){2,}/, '\n');

    if (after !== before) {
      fs.writeFileSync(full, after);
      modified += 1;
      console.log(`  modified · ${path.relative(ROOT, full)}`);
    }
  }
}

console.log(`Scanning ${ROOT}...`);
walk(ROOT);
console.log(`\nDone · scanned ${scanned} files, modified ${modified}.`);
