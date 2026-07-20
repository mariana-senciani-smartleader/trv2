#!/usr/bin/env bash
# Derruba Nutshell (5173) + NutBook (6006). Idempotente.
# Uso: npm run nutshell:bye  (ou bash scripts/dev-bye.sh)
#
# IMPORTANTE (WSL2) · o wake sobe os servidores DENTRO do WSL via
# `setsid nohup npm run dev` (node Linux, líder de um novo process group). Então
# matamos pelo PID guardado no pidfile (kill no process group · pega vite +
# workers esbuild) e, como fallback, pela porta via lsof (Linux enxerga o node).
#
# NÃO usar netstat.exe/taskkill.exe sob WSL · o PID que a porta 5173/6006 expõe
# no lado Windows é o RELAY de porta do WSL2, e `taskkill /T` nele DERRUBA a
# sessão WSL inteira. (bug histórico · ver git blame.)

set -uo pipefail

# Auto-dispatch · Git Bash / MinGW / Cygwin (Windows NATIVO, não WSL) usa o
# script com netstat/taskkill · lá os servidores são mesmo processos Windows.
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    exec bash "$(dirname "$0")/dev-bye-win.sh" "$@"
    ;;
esac

cd "$(dirname "$0")/.."

LOG_DIR="${TMPDIR:-/tmp}"
NUTSHELL_PID="$LOG_DIR/nutshell-dev.pid"
SHOWCASE_PID="$LOG_DIR/showcase-dev.pid"

ok()   { printf "\033[1;32m✓\033[0m %s\n" "$*"; }
warn() { printf "  \033[1;33m⚠\033[0m %s\n" "$*"; }

# Mata o process group de um PID (setsid · pega os filhos) · SIGTERM → SIGKILL.
kill_group() {
  local pid="$1"
  [ -z "$pid" ] && return 1
  kill -0 "$pid" 2>/dev/null || return 1
  kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
  for _ in 1 2 3 4 5 6; do
    kill -0 "$pid" 2>/dev/null || return 0
    sleep 0.3
  done
  kill -KILL -- "-$pid" 2>/dev/null || kill -KILL "$pid" 2>/dev/null || true
  return 0
}

# Encerra um servidor · 1) pelo pidfile (preciso · process group do setsid),
# 2) fallback pela porta via lsof/pgrep (Linux · WSL2 vê o node real).
stop_server() {
  local name="$1" port="$2" pidfile="$3" pattern="$4"
  local pid pids

  if [ -f "$pidfile" ]; then
    pid=$(cat "$pidfile" 2>/dev/null | tr -dc '0-9')
    kill_group "$pid" || true
    rm -f "$pidfile"
  fi

  pids=$(lsof -ti:"$port" 2>/dev/null || true)
  [ -z "$pids" ] && pids=$(pgrep -f "$pattern" 2>/dev/null || true)
  if [ -n "$pids" ]; then
    echo "$pids" | xargs -r kill -TERM 2>/dev/null || true
    sleep 1
    pids=$(lsof -ti:"$port" 2>/dev/null || true)
    [ -n "$pids" ] && { echo "$pids" | xargs -r kill -KILL 2>/dev/null || true; sleep 0.3; }
  fi

  if [ -n "$(lsof -ti:"$port" 2>/dev/null)" ]; then
    printf "  \033[1;31m✗\033[0m %s · porta %s ainda ocupada\n" "$name" "$port" >&2
    return 1
  fi
  ok "$name encerrado · porta $port livre"
}

stop_server "Nutshell" 5173 "$NUTSHELL_PID" "vite"
stop_server "NutBook" 6006 "$SHOWCASE_PID" "nutbook|@smartleader/nutbook|showcase|@smartleader/showcase"

# Lembrete yalc · só se package.json estiver em modo yalc local
if grep -q "file:.yalc/@smartleader" package.json 2>/dev/null; then
  echo
  printf "\033[1;33m═══════════════════════════════════════════════════════════════\033[0m\n"
  printf "  \033[1;33m⚠ YALC ATIVO\033[0m · antes de commitar mudança no package.json:\n"
  printf "\n"
  printf "    \033[1m\$ npm run setup:clean\033[0m   \033[2m# restaura semver no package.json\033[0m\n"
  printf "    \033[1m\$ git add package.json package-lock.json\033[0m\n"
  printf "    \033[1m\$ git commit\033[0m\n"
  printf "\n"
  printf "  \033[2mPra voltar pro yalc depois do commit:\033[0m\n"
  printf "    \033[1m\$ npm run setup && npm install\033[0m\n"
  printf "\033[1;33m═══════════════════════════════════════════════════════════════\033[0m\n"
fi

# Despedida randômica · zero LLM
FAREWELLS=(
  "Bom descanso · até a próxima."
  "Vai curtir a vida · sucesso por aí."
  "Sessão fechada com chave de ouro · até logo."
  "Boa noite · amanhã é outro dia."
  "Sai limpo · volta quando quiser."
  "Trabalho bem feito · tchau."
  "Tudo no lugar · pode descansar."
  "Até a próxima · parabéns pelo dia."
)
RAND=$(( RANDOM % ${#FAREWELLS[@]} ))
echo
echo "${FAREWELLS[$RAND]}"
