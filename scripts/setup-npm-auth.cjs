#!/usr/bin/env node
/**
 * Setup script for `@smartleader/*` packages auth.
 *
 * Uses GitHub CLI (`gh`) to authenticate and write a project-local `.npmrc`
 * with the token. Designed to be friendly to non-developer users · the only
 * interaction needed is clicking "Authorize" in the browser.
 *
 * Run via `npm run setup` (idempotent · re-run anytime to refresh token).
 */

const { execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const NPMRC_PATH = path.join(__dirname, "..", ".npmrc");
const SCOPE = "@smartleader";
const REGISTRY = "https://npm.pkg.github.com";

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

function detectInstallHint() {
  const platform = os.platform();
  if (platform === "darwin") return "brew install gh";
  if (platform === "linux") {
    return "sudo apt install gh   (Debian/Ubuntu)\n  ou veja https://github.com/cli/cli/blob/trunk/docs/install_linux.md";
  }
  if (platform === "win32") return "winget install --id GitHub.cli";
  return "https://cli.github.com";
}

function checkGhInstalled() {
  step("Verificando o GitHub CLI...");
  const result = tryRun("gh --version");
  if (!result.ok) {
    console.error(`\nO comando "gh" não foi encontrado.`);
    console.error(`Instala o GitHub CLI primeiro:\n  ${detectInstallHint()}\n`);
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
  // Inherit stdio so the gh interactive flow works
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

function writeNpmrc(token) {
  step("Escrevendo .npmrc local com o token...");
  const content = `# @smartleader/* packages · auth via GitHub Packages.
# Gerado por scripts/setup-npm-auth.cjs · NÃO COMMITAR (já está no .gitignore).
# Re-rode \`npm run setup\` para regenerar quando o token expirar.

${SCOPE}:registry=${REGISTRY}
//${REGISTRY.replace(/^https?:\/\//, "")}/:_authToken=${token}
`;
  fs.writeFileSync(NPMRC_PATH, content, { mode: 0o600 });
  ok(`.npmrc escrito em ${NPMRC_PATH}`);
}

function ensureGitignored() {
  const gitignorePath = path.join(__dirname, "..", ".gitignore");
  if (!fs.existsSync(gitignorePath)) return;
  const content = fs.readFileSync(gitignorePath, "utf8");
  if (!/^\.npmrc\s*$/m.test(content)) {
    fs.appendFileSync(gitignorePath, "\n# Local npm auth · contém token, nunca commit\n.npmrc\n");
    ok(".npmrc adicionado ao .gitignore");
  }
}

function suggestInstall() {
  console.log("\n──────────────────────────────────────────────────────");
  console.log(" Setup completo · agora roda `npm install` pra puxar");
  console.log(" os pacotes @smartleader/* do GitHub Packages.");
  console.log("──────────────────────────────────────────────────────\n");
}

function main() {
  console.log("\n  Smartleader Nutshell · setup de auth pros pacotes @smartleader\n");
  checkGhInstalled();
  ensureAuthenticated();
  ensurePackagesScope();
  const token = fetchToken();
  writeNpmrc(token);
  ensureGitignored();
  suggestInstall();
}

main();
