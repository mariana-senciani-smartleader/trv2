#!/usr/bin/env node
/**
 * Guardrail · caminho de asset citado no código existe no disco.
 *
 * O irmão deste script, `check-assets.mjs`, olha o ARQUIVO: formato, dimensão,
 * peso. Nenhum dos dois olhava a CITAÇÃO · e foi assim que renomear
 * `vivara-hero.jpg` pra `.png` deixou `public/demo-hero-banners.html` apontando
 * pra um arquivo que não existia mais. O build passou, o lint passou, e a
 * imagem sumiu da tela sem nenhum aviso. Referência quebrada de imagem não
 * quebra nada · só some, que é o pior tipo de defeito.
 *
 * Verifica caminho ESTÁTICO (`/images/foo.png`). Caminho montado em template
 * literal (`/assets/profiles/profile-${id}.png`) não dá pra resolver sem rodar
 * o app · desses o script confere só que a PASTA existe, que é o que pega um
 * diretório renomeado.
 *
 * **Ausência deliberada não é defeito, e quem sabe disso é o `.gitignore`.** O
 * repositório não versiona vídeo (`*.mp4`, entregue por CDN) nem os arquivos da
 * Matter (fonte comercial licenciada). São 18 citações que apontam pra arquivo
 * que nunca vai estar no disco de um clone limpo, e falhar nelas seria ensinar
 * o time a ignorar o guardrail. Então: ausente + ignorado pelo git = deliberado;
 * ausente + versionável = quebrado.
 *
 * Roda em `predev` e `prebuild`.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, dirname, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const SOURCE_DIRS = ['src', 'public'];
const SOURCE_EXT = ['.ts', '.tsx', '.css', '.html'];
const ASSET_EXT = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.mp4', '.webm', '.woff', '.woff2', '.otf', '.pdf'];

/* Caminho absoluto de asset, dentro de aspas ou de url(). Só o que começa com
   `/` · caminho relativo em TS é import, resolvido pelo bundler, e o tsc já
   reclama se sumir. */
const STATIC_RE = /["'`(](\/[A-Za-z0-9_@%./${}-]*\.(?:png|jpe?g|gif|webp|svg|mp4|webm|woff2?|otf|pdf))["'`)]/g;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (SOURCE_EXT.includes(extname(full).toLowerCase())) out.push(full);
  }
  return out;
}

const missing = [];
const dynamicDirs = new Set();
let refs = 0;
let files = 0;

for (const dir of SOURCE_DIRS) {
  if (!existsSync(dir)) continue;
  for (const file of walk(dir)) {
    const source = readFileSync(file, 'utf8');
    files += 1;
    let m;
    STATIC_RE.lastIndex = 0;
    while ((m = STATIC_RE.exec(source)) !== null) {
      const ref = m[1];
      refs += 1;

      if (ref.includes('${')) {
        /* Dinâmico · confere a pasta, que é o que sobrevive à interpolação. */
        const folder = join('public', dirname(ref.split('${')[0]));
        if (!existsSync(folder)) dynamicDirs.add(`${folder}  (de ${ref})`);
        continue;
      }

      /* `/` sempre · o `git check-ignore` não casa o caminho com `\` que o `join`
         devolve no Windows, e toda ausência deliberada viraria quebra. */
      const onDisk = join('public', decodeURIComponent(ref)).split(sep).join('/');
      if (!existsSync(onDisk)) {
        const line = source.slice(0, m.index).split('\n').length;
        missing.push({ file, line, ref, onDisk });
      }
    }
  }
}

/* Um `git check-ignore` só, com todos os ausentes na entrada · quem o
   `.gitignore` cobre está ausente de propósito (vídeo por CDN, fonte comercial). */
const deliberate = new Set();
if (missing.length > 0) {
  const probe = spawnSync('git', ['check-ignore', '--stdin'], {
    input: missing.map((m) => m.onDisk).join('\n'),
    encoding: 'utf8',
  });
  for (const line of (probe.stdout ?? '').split('\n')) {
    if (line.trim()) deliberate.add(line.trim());
  }
}

const broken = missing.filter((m) => !deliberate.has(m.onDisk));
const skipped = missing.length - broken.length;

if (broken.length === 0 && dynamicDirs.size === 0) {
  const nota = skipped > 0 ? ` (${skipped} ausentes de propósito · não versionados)` : '';
  console.log(`✓ asset refs · ${refs} citações em ${files} arquivos, todas resolvem${nota}`);
  process.exit(0);
}

console.error(`\n✗ referência de asset sem arquivo correspondente\n`);
for (const b of broken) {
  console.error(`  ${b.file}:${b.line}`);
  console.error(`     ${b.ref}  ·  não existe em public/`);
}
for (const d of dynamicDirs) {
  console.error(`  [pasta de caminho dinâmico não existe] ${d}`);
}
console.error(`
  ${skipped > 0 ? `(${skipped} outras citações apontam pra arquivo não versionado · isso é deliberado)\n` : ''}
  Provável causa: arquivo renomeado ou removido do public/ sem ajustar quem cita.
  Lembre que o public/ é compartilhado por todas as branches · ver
  .nutshell/conventions/assets.md.
`);
process.exit(1);
