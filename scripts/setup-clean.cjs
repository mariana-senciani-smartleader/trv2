#!/usr/bin/env node
/**
 * Reverte o setup do `npm run setup` · usar antes de commitar mudanças no
 * package.json quando você está em modo yalc.
 *
 * O `yalc add` reescreve as deps do package.json para `file:.yalc/...`. Esse
 * formato funciona local mas não pode ir pro git (consumers que clonam o
 * Nutshell sem ter sml-ui ao lado quebram).
 *
 * `yalc remove --all` restaura as versões semver no package.json mas NÃO
 * mexe no package-lock.json (que também ficou yalc-tainted via npm install).
 * Pra fechar o ciclo, esse script também restaura o lock do HEAD se detectar
 * que ele só tem mudanças yalc-related.
 */

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const LOCK_PATH = path.join(ROOT, "package-lock.json");

function step(msg) {
  console.log(`\n→ ${msg}`);
}

function ok(msg) {
  console.log(`✓ ${msg}`);
}

function warn(msg) {
  console.log(`⚠ ${msg}`);
}

function err(msg) {
  console.error(`✗ ${msg}`);
}

// ── 1. Yalc remove · restaura package.json ────────────────────────
step("Removendo links yalc · restaurando deps semver no package.json...");
const r = spawnSync("yalc", ["remove", "--all"], { cwd: ROOT, stdio: "inherit" });

if (r.status !== 0) {
  err("`yalc remove --all` falhou. Verifica que yalc está instalado.");
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const dirty = Object.entries(pkg.dependencies || {}).filter(([, v]) =>
  v.startsWith("file:.yalc/"),
);
if (dirty.length > 0) {
  err("Ainda há deps em modo yalc no package.json · algo deu errado:");
  dirty.forEach(([n, v]) => console.error(`  ${n}: ${v}`));
  process.exit(1);
}
ok("package.json limpo");

// ── 2. Package-lock.json · restaura do HEAD se yalc-tainted ────────
// `yalc remove` toca só no package.json. O lock ainda tem `file:.yalc/`
// gravado pelo `npm install` da fase yalc. Sem fix, o usuario vê o lock
// dirty mesmo após o clean.
step("Verificando package-lock.json...");

if (!fs.existsSync(LOCK_PATH)) {
  warn("package-lock.json ausente · skip (rode `npm install` se for o caso)");
  console.log("\n✓ Setup clean completo. Agora pode commitar.\n");
  process.exit(0);
}

const lockContent = fs.readFileSync(LOCK_PATH, "utf8");
if (!lockContent.includes("file:.yalc/")) {
  ok("package-lock.json já está limpo · sem ação necessária");
  console.log("\n✓ Setup clean completo. Agora pode commitar.\n");
  process.exit(0);
}

// Lock tem yalc-tainted entries. Tenta restaurar do HEAD primeiro
// (preserva qualquer diff legítimo se não houver), fallback pra npm install.
const headStatus = spawnSync("git", ["rev-parse", "--verify", "HEAD"], {
  cwd: ROOT,
  stdio: "pipe",
});
if (headStatus.status === 0) {
  // git checkout HEAD -- package-lock.json · descarta dirty do lock
  const checkout = spawnSync("git", ["checkout", "HEAD", "--", "package-lock.json"], {
    cwd: ROOT,
    stdio: "pipe",
  });
  if (checkout.status === 0) {
    const restored = fs.readFileSync(LOCK_PATH, "utf8");
    if (!restored.includes("file:.yalc/")) {
      ok("package-lock.json restaurado do HEAD (limpo)");
      console.log("\n✓ Setup clean completo. Agora pode commitar.\n");
      process.exit(0);
    }
    warn("checkout do lock feito mas ainda tem file:.yalc/ · estado inesperado");
  } else {
    warn("git checkout falhou · tentando npm install --package-lock-only");
  }
} else {
  warn("não tô num repo git · pulando checkout do lock");
}

// Fallback · regen lock via npm install --package-lock-only
warn("Regenerando lockfile via npm install --package-lock-only...");
const install = spawnSync(
  "npm",
  ["install", "--package-lock-only", "--ignore-scripts"],
  { cwd: ROOT, stdio: "inherit" },
);
if (install.status === 0) {
  ok("package-lock.json regenerado");
  console.log("\n✓ Setup clean completo. Agora pode commitar.\n");
} else {
  err("npm install --package-lock-only falhou. Restaure manualmente:");
  err("  git checkout HEAD -- package-lock.json");
  process.exit(1);
}
