#!/usr/bin/env node
/**
 * Guardrail · consistência de fonte (token como default).
 *
 * Todo texto do app deve usar o token `var(--sl-font-family-body)` / `-display`
 * (ver src/styles/tokens.css) · assim segue a fonte escolhida pelo usuário
 * (Inter / Nunito Sans / Matter, via FontFamilyProvider). Hardcode de família
 * (`font-family: Arial`, `fontFamily: 'Helvetica'`, etc) faz o trecho IGNORAR a
 * escolha e quebra a consistência visual.
 *
 * Este check falha o dev/build/commit se aparecer um hardcode NOVO fora da
 * allowlist de exceções autorizadas abaixo. A `ALLOWLIST` é a fonte de verdade
 * em código · precisa espelhar a tabela de `.nutshell/design-system/typography.md`.
 *
 * Roda em `predev`, `prebuild` e no pre-commit hook. Cobre CSS (`font-family:`)
 * e uso inline em TS/TSX (`fontFamily: '...'` / `fontFamily="..."`). Feedback em
 * tempo real no editor pro caso TSX vem da regra ESLint (eslint.config.js).
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');

const RED = '\x1b[1;31m';
const YEL = '\x1b[1;33m';
const DIM = '\x1b[2m';
const RST = '\x1b[0m';

if (!existsSync(SRC)) process.exit(0);

/* --- Allowlist de exceções autorizadas (= tabela de typography.md) -----------
 * match por substring do path relativo (POSIX). Manter em sincronia com o doc. */
const ALLOWLIST = [
  // Fraunces serif · editorial/decorativo do onboarding
  { path: 'modules/shared/onboarding/steps/meet-the-ceo.module.css', why: 'Fraunces · onboarding' },
  { path: 'modules/shared/onboarding/steps/_assessment.module.css', why: 'Fraunces · onboarding' },
  { path: 'modules/shared/onboarding/steps/terms-of-acceptance.module.css', why: 'Fraunces · onboarding' },
  { path: 'modules/shared/onboarding/SmartBoarding.module.css', why: 'Fraunces · onboarding' },
  { path: 'modules/shared/onboarding/player/StepFrame.module.css', why: 'Fraunces · onboarding' },
  // react-pdf · o renderer só suporta fontes built-in do PDF
  { path: 'modules/shared/onboarding/signature/SampleContractDoc.tsx', why: 'react-pdf built-in' },
  { path: 'modules/admin/smartapps/panels/Receipt.tsx', why: 'react-pdf built-in' },
  // Certificado em janela window.open (documento isolado, não herda o :root)
  { path: 'modules/admin/treinamento/universidade/components/student-history-page.tsx', why: 'print/certificado' },
  { path: 'modules/admin/treinamento/universidade/components/video-detail-modal.tsx', why: 'print/certificado' },
  // Customizador de landing · admin escolhe Google Font por empresa
  { path: 'modules/admin/treinamento/universidade/lib/landing-customizer.ts', why: 'landing por empresa' },
  // Monoespaçado · blocos de código / API
  { path: 'modules/admin/smartapps/panels/apiPanel.module.css', why: 'mono · código/API' },
  { path: 'modules/admin/smartapps/panels/endpointDetailModal.module.css', why: 'mono · código/API' },
  { path: 'modules/admin/smartapps/panels/billingEntryDetailModal.module.css', why: 'mono · código/API' },
  { path: 'modules/admin/smartboarding/shared/ItemPreview.module.css', why: 'mono · código/API' },
];

/* Infra do próprio sistema de fonte · IDs de opção ('inter'|'nunito-sans'|
 * 'matter'), não são famílias CSS. Não conta como hardcode. */
const FONT_IDS = new Set(['inter', 'nunito-sans', 'matter']);

const isAllowlisted = (rel) => ALLOWLIST.some((e) => rel.includes(e.path));

/** Valor aceito: token do DS ou `inherit`. */
function isTokenOrInherit(value) {
  const v = value.trim().toLowerCase();
  return v.includes('var(--sl-font-family') || v === 'inherit';
}

/* --- Coleta de arquivos --- */
const files = [];
(function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full);
    else if (/\.(css|ts|tsx)$/.test(entry)) files.push(full);
  }
})(SRC);

const violations = []; // { rel, line, snippet }

for (const file of files) {
  /* Path relativo em POSIX · o walk usa join(), que no Windows devolve `\`.
     Um replace de `ROOT + '/'` nunca casava lá, o rel ficava absoluto e a
     ALLOWLIST (comparada por substring POSIX) nunca batia · toda exceção
     autorizada virava violação e o guardrail travava dev/build no Windows. */
  const rel = relative(ROOT, file).split(sep).join('/');
  if (isAllowlisted(rel)) continue;
  const src = readFileSync(file, 'utf8');
  const lines = src.split('\n');
  const isCss = file.endsWith('.css');

  if (isCss) {
    let inFontFace = false;
    lines.forEach((line, i) => {
      if (/@font-face/.test(line)) inFontFace = true;
      const m = /font-family\s*:\s*([^;{}]+)/.exec(line);
      // @font-face declara a família (não é consumo) · ignora.
      if (m && !inFontFace && !isTokenOrInherit(m[1])) {
        violations.push({ rel, line: i + 1, snippet: line.trim() });
      }
      if (inFontFace && line.includes('}')) inFontFace = false;
    });
  } else {
    // fontFamily: '...' | fontFamily="..." | fontFamily={`...`}
    lines.forEach((line, i) => {
      const re = /fontFamily\s*[:=]\s*\{?\s*(['"`])([^'"`]*)\1/g;
      let m;
      while ((m = re.exec(line)) !== null) {
        const value = m[2];
        if (isTokenOrInherit(value)) continue;
        if (FONT_IDS.has(value.trim().toLowerCase())) continue;
        violations.push({ rel, line: i + 1, snippet: line.trim() });
      }
    });
  }
}

if (violations.length === 0) process.exit(0);

console.error(
  `\n${RED}✗ Guardrail de fonte${RST} · hardcode de \`font-family\` fora da allowlist:`,
);
for (const v of violations) {
  console.error(`   - ${YEL}${v.rel}:${v.line}${RST}\n       ${DIM}${v.snippet}${RST}`);
}
console.error(
  `\nTodo texto usa o token: ${YEL}var(--sl-font-family-body)${RST} / ${YEL}var(--sl-font-family-display)${RST}` +
    `\n(assim segue a fonte escolhida pelo usuário · Inter/Nunito Sans/Matter).` +
    `\n\n  → Troque a família hardcoded pelo token, OU` +
    `\n  → se for exceção legítima, registre em ${YEL}.nutshell/design-system/typography.md${RST}` +
    ` e adicione o arquivo à ${YEL}ALLOWLIST${RST} de scripts/check-fonts.mjs.` +
    `\n\n  ${DIM}Bypass (não recomendado): git commit --no-verify${RST}\n`,
);
process.exit(1);
