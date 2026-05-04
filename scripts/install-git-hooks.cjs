#!/usr/bin/env node
/**
 * Instala git hooks versionados em `scripts/git-hooks/` linkando-os pra
 * `.git/hooks/`. Idempotente · re-rodar é seguro.
 *
 * Chamado automaticamente por `npm run setup`. Pode rodar manualmente:
 *   node scripts/install-git-hooks.cjs
 *
 * Hooks atuais:
 *   - pre-commit · bloqueia commit com `file:.yalc/` em package.json/lock
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const HOOKS_SRC = path.join(ROOT, "scripts", "git-hooks");
const HOOKS_DST = path.join(ROOT, ".git", "hooks");

function ok(msg) {
  console.log(`  ✓ ${msg}`);
}

function warn(msg) {
  console.log(`  ⚠ ${msg}`);
}

function installHook(name) {
  const src = path.join(HOOKS_SRC, name);
  const dst = path.join(HOOKS_DST, name);
  const relSrc = path.relative(HOOKS_DST, src);

  // Já é o symlink certo?
  if (fs.existsSync(dst) && fs.lstatSync(dst).isSymbolicLink()) {
    if (fs.readlinkSync(dst) === relSrc) {
      ok(`${name} · já instalado`);
      return;
    }
  }

  // Existe e não é nosso symlink · faz backup
  if (fs.existsSync(dst)) {
    const backup = `${dst}.bak.${Date.now()}`;
    fs.renameSync(dst, backup);
    warn(`${name} pré-existente movido pra ${path.basename(backup)}`);
  }

  fs.symlinkSync(relSrc, dst);
  fs.chmodSync(src, 0o755);
  ok(`${name} · instalado`);
}

function main() {
  if (!fs.existsSync(HOOKS_DST)) {
    warn("não tô num repo git (.git/hooks ausente) · pulando install");
    return;
  }
  if (!fs.existsSync(HOOKS_SRC)) {
    warn(`scripts/git-hooks ausente · nada pra instalar`);
    return;
  }

  console.log("\n→ Instalando git hooks");
  for (const name of fs.readdirSync(HOOKS_SRC)) {
    if (name.startsWith(".")) continue;
    installHook(name);
  }
}

main();
