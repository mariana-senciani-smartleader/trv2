#!/usr/bin/env node
/**
 * Reverte o setup do `npm run setup` · usar antes de commitar mudanças no
 * package.json quando você está em modo yalc.
 *
 * O `yalc add` reescreve as deps do package.json para `file:.yalc/...`. Esse
 * formato funciona local mas não pode ir pro git (consumers que clonam o
 * Nutshell sem ter sml-ui ao lado quebram). `yalc remove --all` restaura as
 * versões semver originais.
 */

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");

console.log("\n→ Removendo links yalc · restaurando deps semver no package.json...");
const r = spawnSync("yalc", ["remove", "--all"], { cwd: ROOT, stdio: "inherit" });

if (r.status === 0) {
  // Confirma que package.json não tem mais file:.yalc/
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const dirty = Object.entries(pkg.dependencies || {}).filter(([, v]) => v.startsWith("file:.yalc/"));
  if (dirty.length > 0) {
    console.error("\n✗ Ainda há deps em modo yalc · algo deu errado:");
    dirty.forEach(([n, v]) => console.error(`  ${n}: ${v}`));
    process.exit(1);
  }
  console.log("\n✓ package.json limpo · deps restauradas para semver. Agora pode commitar.\n");
} else {
  console.error("\n✗ `yalc remove --all` falhou. Verifica que yalc está instalado.\n");
  process.exit(1);
}
