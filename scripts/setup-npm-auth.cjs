#!/usr/bin/env node
/**
 * Setup pra os pacotes `@smartleader/*`.
 *
 * Detecta automaticamente o melhor caminho:
 *
 * 1. **Yalc local** · se `../sml-ui` está clonado ao lado, usa yalc · ZERO
 *    autenticação. Designer/dev não precisa de PAT, gh CLI, nada. Apenas
 *    `pnpm install` no sml-ui + `yalc publish/add` cria links locais.
 *    Atenção: yalc reescreve as deps do package.json para `file:.yalc/...`
 *    nesse modo. Antes de commitar, rode `npm run setup:clean`.
 *
 * 2. **GitHub Packages auth** · se `../sml-ui` não existe, faz fallback pro
 *    fluxo gh auth login web · escreve `.npmrc` local com token. Esse
 *    caminho exige `gh` CLI instalado.
 *
 * Re-rode quando o sml-ui aparecer/desaparecer ao lado · script é idempotente.
 */

const { execSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const ROOT = path.resolve(__dirname, "..");
const NPMRC_PATH = path.join(ROOT, ".npmrc");
// Token de auth vive no ~/.npmrc (global do usuário), fora do git. O .npmrc do
// repo é commitado só com o mapeamento de escopo (pro Dependabot + base do install).
const USER_NPMRC = path.join(os.homedir(), ".npmrc");
const SML_UI_DIR = path.resolve(ROOT, "..", "sml-ui");
const SML_UI_PACKAGE_JSON = path.join(SML_UI_DIR, "package.json");
const SCOPE = "@smartleader";
const REGISTRY = "https://npm.pkg.github.com";

const YALC_PACKAGES = [
  { dir: path.join(SML_UI_DIR, "packages/tokens"), name: "@smartleader/ui-tokens" },
  { dir: path.join(SML_UI_DIR, "packages/utils"), name: "@smartleader/ui-utils" },
  { dir: path.join(SML_UI_DIR, "packages/components"), name: "@smartleader/ui" },
];

const YALC_TO_ADD = ["@smartleader/ui-tokens", "@smartleader/ui"];

function step(msg) {
  console.log(`\n→ ${msg}`);
}

function ok(msg) {
  console.log(`✓ ${msg}`);
}

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

function run(cmd, opts = {}) {
  return execSync(cmd, { encoding: "utf8", stdio: ["inherit", "pipe", "pipe"], ...opts }).trim();
}

function tryRun(cmd, opts = {}) {
  try {
    return { ok: true, out: run(cmd, opts) };
  } catch (err) {
    return { ok: false, err };
  }
}

function detectInstallHint(cmd) {
  const platform = os.platform();
  const installs = {
    gh: {
      darwin: "brew install gh",
      linux: "sudo snap install gh --classic",
      win32: "winget install --id GitHub.cli",
    },
    yalc: {
      darwin: "npm install -g yalc",
      linux: "npm install -g yalc",
      win32: "npm install -g yalc",
    },
  };
  return installs[cmd]?.[platform] ?? `Veja https://github.com/${cmd === "gh" ? "cli/cli" : "wclr/yalc"}`;
}

// ────────────────────── Path A · yalc local ──────────────────────

function checkYalcInstalled() {
  step("Verificando yalc...");
  const result = tryRun("yalc --version");
  if (!result.ok) {
    console.error(`\nO comando "yalc" não foi encontrado.`);
    console.error(`Instala globalmente:\n  ${detectInstallHint("yalc")}\n`);
    console.error(`Depois roda este setup de novo:\n  npm run setup\n`);
    process.exit(1);
  }
  ok(`yalc disponível · ${result.out}`);
}

function ensureSmlUiDepsInstalled() {
  const lockfile = path.join(SML_UI_DIR, "pnpm-lock.yaml");
  const nm = path.join(SML_UI_DIR, "node_modules");
  if (!fs.existsSync(lockfile)) {
    fail("../sml-ui não tem pnpm-lock.yaml · esse repo está estranho. Verifica se clonou direito.");
  }
  if (fs.existsSync(nm)) {
    ok("Deps do sml-ui já instaladas.");
    return;
  }
  step("Instalando deps do sml-ui (1ª vez · pode demorar)...");
  const r = spawnSync("pnpm", ["install"], { cwd: SML_UI_DIR, stdio: "inherit" });
  if (r.status !== 0) fail("`pnpm install` no sml-ui falhou.");
  ok("Deps instaladas.");
}

function buildSmlUiTokens() {
  step("Buildando tokens do sml-ui (gera dist/tokens.css, etc)...");
  const r = spawnSync("pnpm", ["build:tokens"], { cwd: SML_UI_DIR, stdio: "inherit" });
  if (r.status !== 0) fail("`pnpm build:tokens` falhou.");
  ok("Tokens buildados.");
}

function yalcPublishAll() {
  for (const pkg of YALC_PACKAGES) {
    step(`yalc publish · ${pkg.name}`);
    const r = spawnSync("yalc", ["publish"], { cwd: pkg.dir, stdio: ["inherit", "pipe", "pipe"] });
    if (r.status !== 0) {
      console.error(r.stderr?.toString() ?? "");
      fail(`Falha ao publicar ${pkg.name} no yalc.`);
    }
  }
  ok("Pacotes publicados no yalc store.");
}

function yalcAddInNutshell() {
  step("yalc add · linkando packages no Nutshell...");
  // Limpa qualquer link antigo antes (evita drift)
  spawnSync("yalc", ["remove", "--all"], { cwd: ROOT, stdio: "pipe" });
  const r = spawnSync("yalc", ["add", ...YALC_TO_ADD], { cwd: ROOT, stdio: ["inherit", "pipe", "pipe"] });
  if (r.status !== 0) {
    console.error(r.stderr?.toString() ?? "");
    fail("Falha no yalc add.");
  }
  ok("Pacotes linkados localmente.");
}

function setupYalcMode() {
  console.log("\n  Modo: YALC local (sml-ui detectado em ../sml-ui)\n");
  console.log("  Vantagem: zero autenticação, mudanças no sml-ui aparecem instantaneamente.\n");
  checkYalcInstalled();
  ensureSmlUiDepsInstalled();
  buildSmlUiTokens();
  yalcPublishAll();
  yalcAddInNutshell();

  // O .npmrc do repo agora é COMMITADO (só mapeamento de escopo, sem token) e
  // não atrapalha o modo yalc (as deps @smartleader/* resolvem via file:.yalc/).
  // Não removemos mais. O token no ~/.npmrc, se existir, também é inofensivo aqui.

  console.log("\n──────────────────────────────────────────────────────");
  console.log(" Setup completo · modo yalc.");
  console.log(" Agora roda `npm install` pra finalizar.");
  console.log("");
  console.log(" ⚠ ATENÇÃO · yalc reescreveu deps do package.json para");
  console.log(" `file:.yalc/...`. NÃO commit isso!");
  console.log(" Antes de commitar, rode `npm run setup:clean` para");
  console.log(" restaurar as versões semver.");
  console.log("──────────────────────────────────────────────────────\n");
}

// ────────────────────── Path B · GitHub Packages ──────────────────────

function checkGhInstalled() {
  step("Verificando o GitHub CLI...");
  const result = tryRun("gh --version");
  if (!result.ok) {
    console.error(`\nO comando "gh" não foi encontrado.`);
    console.error(`Instala o GitHub CLI primeiro:\n  ${detectInstallHint("gh")}\n`);
    console.error(`Depois roda este setup de novo:\n  npm run setup\n`);
    process.exit(1);
  }
  ok(`gh disponível · ${result.out.split("\n")[0]}`);
}

function ensureAuthenticated() {
  step("Verificando autenticação no GitHub...");
  const status = tryRun("gh auth status", { stdio: "pipe" });
  if (status.ok) {
    ok("Já está logado no GitHub.");
    return;
  }
  console.log("\nVamos te logar no GitHub. O navegador vai abrir · clica em 'Authorize' lá.\n");
  try {
    execSync("gh auth login --scopes read:packages --web", { stdio: "inherit" });
  } catch {
    fail("Login no GitHub falhou. Tenta de novo rodando `npm run setup`.");
  }
  ok("Autenticado!");
}

function ensurePackagesScope() {
  step("Verificando que o token tem permissão para ler @smartleader packages...");
  const status = tryRun("gh auth status", { stdio: "pipe" });
  const combined = (status.out || "") + (status.err?.message || "") + (status.err?.stderr || "");
  if (!/read:packages|admin:packages|write:packages/.test(combined)) {
    console.log("\nSeu token atual não tem o escopo `read:packages`. Vou pedir pra adicionar.\n");
    try {
      execSync("gh auth refresh --scopes read:packages --web", { stdio: "inherit" });
    } catch {
      fail("Refresh do token falhou. Tenta `gh auth refresh -h read:packages` manual.");
    }
  }
  ok("Escopo read:packages presente.");
}

function fetchToken() {
  step("Buscando token do GitHub CLI...");
  const result = tryRun("gh auth token", { stdio: "pipe" });
  if (!result.ok || !result.out) {
    fail("Não consegui obter o token via `gh auth token`.");
  }
  ok("Token disponível.");
  return result.out;
}

const AUTH_KEY = `//${REGISTRY.replace(/^https?:\/\//, "")}/:_authToken=`;

function writeAuthToken(token) {
  step("Escrevendo o token de auth no ~/.npmrc (global do usuário)...");
  // O token NUNCA vai pro .npmrc do repo (que é commitado, só mapeamento de
  // escopo). Vive no ~/.npmrc · o npm mescla os dois no install. Mesclagem
  // preserva outras entradas do usuário e deduplica a auth deste host.
  let lines = [];
  if (fs.existsSync(USER_NPMRC)) {
    lines = fs.readFileSync(USER_NPMRC, "utf8").split("\n").filter((l) => !l.includes(AUTH_KEY));
  }
  lines = lines.filter((l) => l.trim() !== "");
  lines.push(`${AUTH_KEY}${token}`);
  fs.writeFileSync(USER_NPMRC, lines.join("\n") + "\n", { mode: 0o600 });
  ok(`Token escrito em ${USER_NPMRC} (fora do git).`);

  // Garante que o .npmrc do repo (mapeamento de escopo, SEM token) existe ·
  // normalmente já está commitado, mas recria defensivamente se sumir.
  if (!fs.existsSync(NPMRC_PATH)) {
    fs.writeFileSync(NPMRC_PATH, `${SCOPE}:registry=${REGISTRY}\n`);
    ok(".npmrc do repo (mapeamento de escopo) recriado.");
  }
}

function setupGhPackagesMode() {
  console.log("\n  Modo: GitHub Packages (sml-ui não detectado em ../sml-ui)\n");
  console.log("  Vamos autenticar via GitHub CLI pra baixar os pacotes do registry.\n");
  checkGhInstalled();
  ensureAuthenticated();
  ensurePackagesScope();
  const token = fetchToken();
  writeAuthToken(token);

  console.log("\n──────────────────────────────────────────────────────");
  console.log(" Setup completo · modo GitHub Packages.");
  console.log(" Agora roda `npm install` pra puxar os pacotes.");
  console.log("──────────────────────────────────────────────────────\n");
}

// ────────────────────── Main ──────────────────────

function installGitHooks() {
  const hookInstaller = path.join(ROOT, "scripts", "install-git-hooks.cjs");
  if (!fs.existsSync(hookInstaller)) return;
  spawnSync("node", [hookInstaller], { cwd: ROOT, stdio: "inherit" });
}

function main() {
  console.log("\n  Smartleader Nutshell · setup de @smartleader/* packages\n");

  installGitHooks();

  if (fs.existsSync(SML_UI_PACKAGE_JSON)) {
    setupYalcMode();
  } else {
    console.log("Não achei `../sml-ui`. Rode `/nutshell:wake` pra clonar primeiro,");
    console.log("ou siga sem ele · vamos usar GitHub Packages.\n");
    setupGhPackagesMode();
  }
}

main();
