#!/usr/bin/env node
/**
 * Guardrail · menu ↔ React Router em sincronia.
 *
 * Depois da migração pro React Router (ADR 006), toda navegação passa pela URL
 * e o registry `src/config/navigation/routes.ts` é a fonte única menu ↔ URL.
 * Este check garante que TODO id de navegação selecionável (item top-level de
 * qualquer perfil + folha de submenu sem `children`) tem um slug no registry.
 *
 * Se alguém adiciona um item de menu novo e esquece de registrar o slug, a
 * navegação cai no fallback (`/home`) silenciosamente · o item "não faz nada".
 * Este guardrail falha ANTES, com mensagem acionável.
 *
 * Roda em `predev`/`prebuild` (logo, também no build de deploy) e no pre-commit.
 * Parsing textual (mesma filosofia leve de check-fonts): os nav configs são
 * .tsx com JSX de Icon, inviável importar em node puro · então extraímos ids e
 * slugs por regex, sem transpilar.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const NAV_DIR = join(ROOT, 'src', 'config', 'navigation');
const ROUTES_FILE = join(NAV_DIR, 'routes.ts');
const PROFILE_FILES = ['admin.tsx', 'leader.tsx', 'collaborator.tsx', 'superadmin.tsx'];

if (!existsSync(ROUTES_FILE)) {
  // Registry ausente · nada a checar (layout inesperado).
  process.exit(0);
}

const RED = '\x1b[1;31m';
const YEL = '\x1b[1;33m';
const DIM = '\x1b[2m';
const RST = '\x1b[0m';

/** Remove comentários de bloco e de linha (evita ids/slugs falsos em comentário). */
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

/* --- 1. Ids que o registry sabe resolver -----------------------------------
 * União das chaves de MODULE_SLUGS, das folhas de SUB_SLUGS e de
 * UC_SUBNAV_ROUTES. Chave = lado esquerdo de um par que mapeia pra string
 * literal (`key: 'slug'` ou `'key': '/studio…'`). Checagem de existência é
 * flat · colisão de slug entre parents não importa aqui. */
const routesSrc = stripComments(readFileSync(ROUTES_FILE, 'utf8'));
const knownIds = new Set();
const keyToSlug = /(?:'([^']+)'|([A-Za-z0-9-]+))\s*:\s*'/g;
for (let m; (m = keyToSlug.exec(routesSrc)); ) {
  knownIds.add(m[1] ?? m[2]);
}

/* --- 2. Ids selecionáveis de cada perfil ------------------------------------
 * Um id é selecionável a menos que seja um container de grupo (tem `children`).
 * Container = `id: 'X', label: '...', children:`. */
const missing = [];
for (const file of PROFILE_FILES) {
  const path = join(NAV_DIR, file);
  if (!existsSync(path)) continue;
  const src = stripComments(readFileSync(path, 'utf8'));

  const groupIds = new Set();
  const groupRe = /id:\s*'([^']+)'\s*,\s*label:\s*'[^']*'\s*,\s*children:/g;
  for (let m; (m = groupRe.exec(src)); ) groupIds.add(m[1]);

  const idRe = /id:\s*'([^']+)'/g;
  for (let m; (m = idRe.exec(src)); ) {
    const id = m[1];
    if (groupIds.has(id)) continue; // container · não navega
    if (knownIds.has(id)) continue; // tem slug no registry
    missing.push({ file, id });
  }
}

if (missing.length === 0) process.exit(0);

console.error(
  `\n${RED}✗ Guardrail de rotas${RST} · id(s) de menu sem slug no registry (${YEL}src/config/navigation/routes.ts${RST}):`,
);
for (const v of missing) {
  console.error(`   - ${YEL}${v.id}${RST} ${DIM}(em ${v.file})${RST}`);
}
console.error(
  `\nTodo item de menu selecionável precisa de um slug de URL · senão a navegação` +
    `\ncai no fallback /home silenciosamente.` +
    `\n\n  → item top-level: adicione em ${YEL}MODULE_SLUGS${RST}` +
    `\n  → folha de submenu: adicione em ${YEL}SUB_SLUGS[parent]${RST}` +
    ` (ou no mapa especial do UC)` +
    `\n\n  Slugs em inglês, termos compostos com hífen (ex. \`org-chart\`, \`mass-evaluation\`).` +
    `\n  Detalhes em ${YEL}.nutshell/conventions/routing.md${RST}.` +
    `\n\n  ${DIM}Bypass (não recomendado): git commit --no-verify${RST}\n`,
);
process.exit(1);
