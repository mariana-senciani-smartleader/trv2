#!/usr/bin/env node
/**
 * Integration Change Surface · quanto custa trocar mock por API, por módulo.
 *
 * A UI do protótipo importa fixture e store direto de `data/`. Quando o módulo
 * vira frontend conectado, cada um desses imports é um ponto de reescrita: não
 * existe uma fronteira onde trocar a implementação. Este relatório mede o
 * tamanho dessa fronteira ANTES de qualquer refatoração, pra a decisão de
 * extrair um contrato de serviço ser tomada com número e não com opinião.
 *
 * Duas colunas contam histórias diferentes:
 *
 * - IMPORTS DE VALOR · fixture ou store sendo consumido. É o acoplamento real:
 *   o arquivo chama o mock e precisa passar a chamar outra coisa.
 * - IMPORTS DE TIPO · `import type` de `data/`. Barato de redirecionar, mas
 *   sinaliza que o tipo de domínio nasceu junto do mock em vez de morar em
 *   `types.ts` (ver .nutshell/conventions/port-handoff.md).
 *
 * `rules/` e `PORT.md` aparecem porque são o antídoto: módulo com regra extraída
 * e handoff escrito já pagou parte do custo.
 *
 * Uso:
 *   node scripts/measure-change-surface.mjs [caminho-da-raiz]
 *
 * O caminho opcional deixa medir outro worktree sem trocar de branch.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2] ?? process.cwd();
const modulesDir = join(root, 'src', 'modules');

if (!existsSync(modulesDir)) {
  console.error(`✗ não achei src/modules em ${root}`);
  process.exit(1);
}

/** Import cujo caminho passa por `data/` · relativo ou com alias. */
const IMPORT_RE = /import\s+(type\s+)?[^;]*?from\s+'([^']*\/data\/[^']*|\.\/data\/[^']*)'/g;

/* Literal de array de objetos declarado fora de `data/` · proxy de fixture
   inline, que o import não enxerga. É PROXY mesmo: pega junto definição de
   coluna de tabela e item de menu, então serve pra ordenar suspeita, não pra
   fechar conta. Módulo com muito disto tem dado de demonstração morando dentro
   do componente, que é o pior caso do port · não há nem o que descartar,
   há o que separar primeiro. */
const INLINE_FIXTURE_RE = /=\s*\[\s*\{/g;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.tsx?$/.test(entry)) out.push(full);
  }
  return out;
}

function measure(moduleDir) {
  const files = walk(moduleDir);
  const isData = (f) => /[/\\]data[/\\]/.test(f);

  let bytes = 0;
  let dataFiles = 0;
  let dataBytes = 0;
  let rulesFiles = 0;
  const consumers = new Set();
  let valueImports = 0;
  let typeImports = 0;
  const inlineFiles = new Set();
  let inlineLiterals = 0;

  for (const file of files) {
    const size = statSync(file).size;
    bytes += size;

    if (isData(file)) {
      dataFiles += 1;
      dataBytes += size;
      continue; // dado consumindo dado não é fronteira
    }
    if (/[/\\]rules[/\\]/.test(file)) rulesFiles += 1;

    const source = readFileSync(file, 'utf8');
    let match;
    let hit = false;
    IMPORT_RE.lastIndex = 0;
    while ((match = IMPORT_RE.exec(source)) !== null) {
      hit = true;
      if (match[1]) typeImports += 1;
      else valueImports += 1;
    }
    if (hit) consumers.add(file);

    INLINE_FIXTURE_RE.lastIndex = 0;
    const inline = source.match(INLINE_FIXTURE_RE);
    if (inline) {
      inlineFiles.add(file);
      inlineLiterals += inline.length;
    }
  }

  return {
    files: files.length,
    kb: bytes / 1024,
    dataFiles,
    dataKb: dataBytes / 1024,
    rulesFiles,
    consumers: consumers.size,
    valueImports,
    typeImports,
    inlineFiles: inlineFiles.size,
    inlineLiterals,
    hasPort: existsSync(join(moduleDir, 'PORT.md')),
  };
}

const rows = [];
for (const scope of readdirSync(modulesDir)) {
  const scopeDir = join(modulesDir, scope);
  if (!statSync(scopeDir).isDirectory()) continue;
  for (const name of readdirSync(scopeDir)) {
    const moduleDir = join(scopeDir, name);
    if (!statSync(moduleDir).isDirectory()) continue;
    rows.push({ name: `${scope}/${name}`, ...measure(moduleDir) });
  }
}

rows.sort((a, b) => b.consumers - a.consumers || b.valueImports - a.valueImports);

const pad = (v, n) => String(v).padStart(n);
const padEnd = (v, n) => String(v).padEnd(n);
const nameWidth = Math.max(18, ...rows.map((r) => r.name.length));

console.log(`\nIntegration Change Surface · ${relative(process.cwd(), root) || '.'}\n`);
console.log(
  `${padEnd('módulo', nameWidth)}  ${pad('arqs', 5)} ${pad('KB', 7)}  ${pad('data', 5)} ${pad('KB', 7)}  ${pad('consom', 6)} ${pad('valor', 5)} ${pad('tipo', 5)}  ${pad('inline', 6)}  ${pad('rules', 5)}  PORT`,
);
console.log('-'.repeat(nameWidth + 72));

const total = { files: 0, kb: 0, dataFiles: 0, dataKb: 0, consumers: 0, valueImports: 0, typeImports: 0, inlineFiles: 0, inlineLiterals: 0, rulesFiles: 0 };

for (const r of rows) {
  for (const k of Object.keys(total)) total[k] += r[k];
  console.log(
    `${padEnd(r.name, nameWidth)}  ${pad(r.files, 5)} ${pad(r.kb.toFixed(0), 7)}  ${pad(r.dataFiles, 5)} ${pad(r.dataKb.toFixed(0), 7)}  ${pad(r.consumers, 6)} ${pad(r.valueImports, 5)} ${pad(r.typeImports, 5)}  ${pad(r.inlineFiles, 6)}  ${pad(r.rulesFiles || '·', 5)}  ${r.hasPort ? 'sim' : '·'}`,
  );
}

console.log('-'.repeat(nameWidth + 72));
console.log(
  `${padEnd('TOTAL', nameWidth)}  ${pad(total.files, 5)} ${pad(total.kb.toFixed(0), 7)}  ${pad(total.dataFiles, 5)} ${pad(total.dataKb.toFixed(0), 7)}  ${pad(total.consumers, 6)} ${pad(total.valueImports, 5)} ${pad(total.typeImports, 5)}  ${pad(total.inlineFiles, 6)}  ${pad(total.rulesFiles || '·', 5)}`,
);

const touched = total.dataFiles + total.consumers;
const share = total.files ? (touched / total.files) * 100 : 0;
console.log(
  `\nFronteira hoje: ${touched} de ${total.files} arquivos (${share.toFixed(0)}%) mudam numa troca de mock por API.`,
);
console.log(
  'Com contrato de serviço + adapter, a mudança se concentra em adapter, mapper e composition root.',
);
console.log(
  `A coluna \`inline\` (${total.inlineFiles} arquivos, ${total.inlineLiterals} literais) é PROXY: dado de demonstração`,
);
console.log(
  'dentro do componente não aparece como import, e é o caso mais caro · não há o que descartar, há o que separar.\n',
);
