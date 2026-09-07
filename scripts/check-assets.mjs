#!/usr/bin/env node
/**
 * Guardrail · imagem do `public/` não engorda de novo.
 *
 * Em 07/09/2026 o `public/` pesava 147 MB. Não por uma imagem pesada: por 32
 * arquivos `.jpg` que na verdade eram PNG (a extensão mentia, e ninguém olhava),
 * uma hero de 5483px guardada em duas cópias idênticas de 19 MB, e fotos de
 * 1536x1024 exibidas como avatar de 96px. Reencodar tudo deixou 48 MB, sem
 * mudar um nome de arquivo sequer.
 *
 * Esta trava existe porque nada disso apareceu de propósito · apareceu porque
 * não havia quem olhasse. Sem ela, volta.
 *
 * Três regras:
 *
 *   1. O conteúdo tem que bater com a extensão · `.jpg` é JPEG de verdade.
 *   2. Lado maior <= 2560px · acima disso nenhuma tela mostra a diferença.
 *   3. Arquivo <= 1 MiB.
 *
 * Exceção real vai na ALLOWLIST abaixo, COM MOTIVO ESCRITO. Exceção sem motivo
 * é a porta por onde os 147 MB voltam.
 *
 * Roda em `predev` e `prebuild`. Lê os bytes do cabeçalho pra descobrir formato
 * e dimensão · sem dependência, como os outros guardrails.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const ROOT = 'public';
const MAX_BYTES = 1024 * 1024;
const MAX_DIMENSION = 2560;

/** caminho → motivo. O motivo é obrigatório: ele é a revisão da exceção. */
const ALLOWLIST = {
  'public/images/university-hero-person.png':
    'Foto em PNG · formato não comprime fotografia. O arquivo existe em duas cópias idênticas (.png e .jpg) porque branches diferentes referenciam nomes diferentes: 132 citações do .png, 22 do .jpg. A correção é unificar no .jpg (0,3 MB) e apagar este, o que exige commit em cada branch.',
  'public/images/vivara-hero.jpg':
    'Extensão .jpg com conteúdo PNG, mas a transparência é REAL e usada · converter pra JPEG estouraria o fundo. A correção é renomear pra .png e ajustar quem referencia.',
};

const SIGNATURES = [
  { format: 'png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { format: 'jpeg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { format: 'gif', test: (b) => b.subarray(0, 4).toString('ascii') === 'GIF8' },
  { format: 'webp', test: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
];

/** Extensões que descrevem um formato · `.svg` é texto e fica só na regra de peso. */
const EXPECTED = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.gif': 'gif', '.webp': 'webp' };

function detectFormat(buf) {
  return SIGNATURES.find((s) => s.test(buf))?.format ?? null;
}

/** Dimensão pelo cabeçalho · só o suficiente pra cada formato dizer largura e altura. */
function dimensions(buf, format) {
  if (format === 'png') return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (format === 'gif') return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
  if (format === 'webp') {
    const chunk = buf.subarray(12, 16).toString('ascii');
    if (chunk === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === 'VP8L') {
      const bits = buf.readUInt32LE(21);
      return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === 'VP8X') return { w: (buf.readUIntLE(24, 3) & 0xffffff) + 1, h: (buf.readUIntLE(27, 3) & 0xffffff) + 1 };
    return null;
  }
  if (format === 'jpeg') {
    /* Percorre os segmentos até um Start Of Frame, que é quem carrega o tamanho.
       Os SOF ficam em 0xC0-0xCF menos 0xC4 (tabela Huffman), 0xC8 e 0xCC. */
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const problems = [];
let checked = 0;
let bytes = 0;

for (const file of walk(ROOT)) {
  const ext = extname(file).toLowerCase();
  if (!(ext in EXPECTED) && ext !== '.svg') continue;

  const rel = relative(process.cwd(), file);
  const size = statSync(file).size;
  const exempt = ALLOWLIST[rel] !== undefined;
  checked += 1;
  bytes += size;

  if (size > MAX_BYTES && !exempt) {
    problems.push({ rel, kind: 'peso', detail: `${(size / 1024 / 1024).toFixed(2)} MB (teto: 1 MiB)` });
  }
  if (ext === '.svg') continue;

  const head = readFileSync(file).subarray(0, 65536);
  const format = detectFormat(head);

  if (format !== EXPECTED[ext] && !exempt) {
    problems.push({ rel, kind: 'formato', detail: `extensão diz ${EXPECTED[ext]}, conteúdo é ${format ?? 'desconhecido'}` });
    continue;
  }

  const dim = dimensions(head, format);
  if (dim && Math.max(dim.w, dim.h) > MAX_DIMENSION && !exempt) {
    problems.push({ rel, kind: 'dimensão', detail: `${dim.w}x${dim.h} (teto: ${MAX_DIMENSION}px de lado maior)` });
  }
}

if (problems.length === 0) {
  console.log(`✓ assets · ${checked} imagens, ${(bytes / 1024 / 1024).toFixed(0)} MB, dentro dos limites`);
  process.exit(0);
}

console.error(`\n✗ ${problems.length} problema(s) em public/\n`);
for (const p of problems) {
  console.error(`  [${p.kind}] ${p.rel}`);
  console.error(`           ${p.detail}`);
}
console.error(`
  Como resolver:
    · formato   → reencode de verdade no formato que o nome promete
    · dimensão  → reduza pro teto de ${MAX_DIMENSION}px, nenhuma tela mostra mais
    · peso      → reencode; foto grande em PNG é o caso clássico, JPEG resolve

  Exceção legítima? registre em ALLOWLIST de scripts/check-assets.mjs COM MOTIVO,
  e em .nutshell/conventions/assets.md.
`);
process.exit(1);
