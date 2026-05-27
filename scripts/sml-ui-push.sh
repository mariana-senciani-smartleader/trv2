#!/usr/bin/env bash
# sml-ui-push · build do @smartleader/ui + yalc push + restart cirúrgico do Vite
# do Nutshell (5173). NutBook (6006) fica em paz.
#
# Uso: npm run sml-ui:push  (ou bash scripts/sml-ui-push.sh)
#
# Pq existe · yalc push troca arquivos em node_modules/@smartleader/ui/
# enquanto o Vite tá com module graph em memória. Sem restart, Vite quebra com
# "Failed to resolve import @smartleader/ui". Esse script automatiza o ciclo.

set -uo pipefail

cd "$(dirname "$0")/.."
NUTSHELL_DIR="$(pwd)"
SML_UI="$NUTSHELL_DIR/../sml-ui"

LOG_DIR="${TMPDIR:-/tmp}"
NUTSHELL_LOG="$LOG_DIR/nutshell-dev.log"
NUTSHELL_PID="$LOG_DIR/nutshell-dev.pid"

step() { printf "\n\033[1;36m→\033[0m %s\n" "$*"; }
ok()   { printf "  \033[1;32m✓\033[0m %s\n" "$*"; }
warn() { printf "  \033[1;33m⚠\033[0m %s\n" "$*"; }
err()  { printf "  \033[1;31m✗\033[0m %s\n" "$*" >&2; }

# === 0. Sanity ===
if [ ! -d "$SML_UI" ]; then
  err "sml-ui não encontrado em $SML_UI"
  exit 1
fi

if ! grep -q "file:.yalc/@smartleader" package.json 2>/dev/null; then
  err "Nutshell não está em modo yalc · rode 'npm run setup' primeiro"
  exit 1
fi

# === 1. Build @smartleader/ui (sml-ui) ===
step "Build @smartleader/ui"
if pnpm --dir "$SML_UI" build:components; then
  ok "build ok"
else
  err "build do sml-ui falhou · veja erros acima"
  exit 2
fi

# === 2. yalc push ===
step "yalc push"
if (cd "$SML_UI/packages/components" && yalc push 2>&1 | tail -5); then
  ok "push ok · arquivos atualizados em node_modules/@smartleader/ui/"
else
  err "yalc push falhou"
  exit 3
fi

# === 3. Restart Vite do Nutshell (porta 5173 apenas) ===
step "Restart Vite (porta 5173)"
PIDS=$(lsof -ti:5173 2>/dev/null || true)
if [ -n "$PIDS" ]; then
  echo "$PIDS" | xargs -r kill 2>/dev/null || true
  sleep 1
  PIDS=$(lsof -ti:5173 2>/dev/null || true)
  if [ -n "$PIDS" ]; then
    echo "$PIDS" | xargs -r kill -9 2>/dev/null || true
    sleep 0.5
  fi
  if lsof -ti:5173 >/dev/null 2>&1; then
    err "porta 5173 ainda ocupada · matar manualmente e tentar de novo"
    exit 4
  fi
  ok "Vite anterior derrubado"
else
  warn "Vite não estava rodando · vou subir do zero"
fi

# Reset log e sobe novo Vite destacado do shell
: > "$NUTSHELL_LOG"
NODE_OPTIONS="--max-old-space-size=4096" \
  setsid nohup npm run dev > "$NUTSHELL_LOG" 2>&1 < /dev/null &
NEW_PID=$!
echo "$NEW_PID" > "$NUTSHELL_PID"
disown "$NEW_PID" 2>/dev/null || true

# Espera porta ficar pronta (timeout 30s)
for i in $(seq 1 30); do
  if grep -qE "Local:.*http://localhost:5173" "$NUTSHELL_LOG" 2>/dev/null; then
    ok "Vite no ar · http://localhost:5173/"
    echo
    printf "\033[1;32m✓ Sync completo\033[0m · F5 (ou Ctrl+Shift+R) no browser\n"
    exit 0
  fi
  if grep -qE "(^|[^a-z])error TS|EADDRINUSE|Cannot find module" "$NUTSHELL_LOG" 2>/dev/null; then
    err "Erro ao subir Vite · veja $NUTSHELL_LOG"
    tail -20 "$NUTSHELL_LOG"
    exit 5
  fi
  sleep 1
done

err "Vite não subiu em 30s · veja $NUTSHELL_LOG"
tail -20 "$NUTSHELL_LOG"
exit 6
