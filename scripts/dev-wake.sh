#!/usr/bin/env bash
# DEV-ONLY · sobe Nutshell (5173) + Component Showcase (6006) sem precisar do Claude.
# Idempotente · pode rodar várias vezes seguidas. Se falhar, exit code != 0 e mensagem
# diz pra abrir o /nutshell:wake (slash command) que aciona Claude pra diagnosticar.
#
# Uso: npm run wake  (ou bash scripts/dev-wake.sh)

set -uo pipefail

# Anti-prod guard
if [ "${NODE_ENV:-}" = "production" ] || [ "${CI:-}" = "true" ]; then
  echo "✗ Recusando rodar em production/CI · este script é dev-only" >&2
  exit 10
fi

cd "$(dirname "$0")/.."
ROOT="$(pwd)"
SML_UI="$ROOT/../sml-ui"
LOG_DIR="${TMPDIR:-/tmp}"
NUTSHELL_LOG="$LOG_DIR/nutshell-dev.log"
SHOWCASE_LOG="$LOG_DIR/showcase-dev.log"
NUTSHELL_PID="$LOG_DIR/nutshell-dev.pid"
SHOWCASE_PID="$LOG_DIR/showcase-dev.pid"

step() { printf "\033[1;36m→\033[0m %s\n" "$*"; }
ok()   { printf "  \033[1;32m✓\033[0m %s\n" "$*"; }
warn() { printf "  \033[1;33m⚠\033[0m %s\n" "$*"; }
err()  { printf "  \033[1;31m✗\033[0m %s\n" "$*" >&2; }

wait_for_port() {
  local port="$1" log="$2" timeout="${3:-30}"
  for ((i=0; i<timeout; i++)); do
    if grep -qE "Local:.*http://localhost:$port" "$log" 2>/dev/null; then
      return 0
    fi
    if grep -qE "ERROR|error TS|EADDRINUSE" "$log" 2>/dev/null; then
      return 2
    fi
    sleep 1
  done
  return 1
}

# === 1. Auth pros pacotes @smartleader/* ===
step "Auth pros pacotes @smartleader/*"
if [ -f .npmrc ]; then
  ok ".npmrc presente"
else
  err ".npmrc faltando · rode 'npm run setup' antes (auth via gh/browser)"
  exit 11
fi

# === 2. npm install (Nutshell) ===
step "Dependências do Nutshell"
if npm install --silent 2>&1 | tail -3; then
  ok "deps Nutshell ok"
else
  err "npm install falhou · token expirou? Rode 'npm run setup'"
  exit 12
fi

# === 3. Subir Nutshell (5173) ===
step "Subindo Nutshell"
if lsof -ti:5173 >/dev/null 2>&1; then
  ok "Nutshell já rodando em http://localhost:5173/"
else
  : > "$NUTSHELL_LOG"
  nohup npm run dev > "$NUTSHELL_LOG" 2>&1 &
  echo $! > "$NUTSHELL_PID"
  if wait_for_port 5173 "$NUTSHELL_LOG" 30; then
    ok "Nutshell rodando em http://localhost:5173/"
  else
    err "Nutshell não subiu em 30s · log: $NUTSHELL_LOG"
    exit 13
  fi
fi

# === 4. Component Showcase (sml-ui) ===
step "Component Showcase (sml-ui)"
if [ ! -f "$SML_UI/package.json" ]; then
  warn "sml-ui não encontrado em $SML_UI · skip Showcase"
  warn "clone com: git clone git@github.com:Smartleader/sml-ui.git ../sml-ui"
else
  if pnpm install --dir "$SML_UI" --silent 2>&1 | tail -3; then
    ok "deps sml-ui ok"
  else
    warn "pnpm install no sml-ui falhou · seguindo sem Showcase"
    exit 14
  fi

  if lsof -ti:6006 >/dev/null 2>&1; then
    ok "Showcase já rodando em http://localhost:6006/"
  else
    : > "$SHOWCASE_LOG"
    nohup pnpm --dir "$SML_UI" showcase > "$SHOWCASE_LOG" 2>&1 &
    echo $! > "$SHOWCASE_PID"
    # Showcase tem build:tokens + build:components antes do dev · pode levar mais
    if wait_for_port 6006 "$SHOWCASE_LOG" 90; then
      ok "Showcase rodando em http://localhost:6006/"
    else
      warn "Showcase não subiu em 90s · log: $SHOWCASE_LOG · sessão Nutshell continua"
    fi
  fi
fi

echo
printf "\033[1;32m✓ Pronto pra trabalhar\033[0m\n"
printf "  Nutshell: http://localhost:5173/\n"
if lsof -ti:6006 >/dev/null 2>&1; then
  printf "  Showcase: http://localhost:6006/\n"
fi
echo
printf "Pra encerrar: \033[1mnpm run bye\033[0m\n"
