#!/usr/bin/env bash
# Derruba Nutshell (5173) + NutBook (6006). Idempotente.
# Uso: npm run nutshell:bye  (ou bash scripts/dev-bye.sh)

set -uo pipefail

# Auto-dispatch · Git Bash / MinGW / Cygwin (Windows nativo) usa script separado.
# Este script é otimizado pro flow WSL2 / Linux original (lsof, pgrep).
# Variante Windows · scripts/dev-bye-win.sh · usa netstat -ano + taskkill.
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    exec bash "$(dirname "$0")/dev-bye-win.sh" "$@"
    ;;
esac

cd "$(dirname "$0")/.."

ok() { printf "\033[1;32m✓\033[0m %s\n" "$*"; }

kill_port() {
  local port="$1" name="$2" pgrep_pattern="$3"
  local pids

  pids=$(lsof -ti:"$port" 2>/dev/null || true)
  if [ -z "$pids" ]; then
    pids=$(pgrep -f "$pgrep_pattern" 2>/dev/null || true)
  fi

  if [ -z "$pids" ]; then
    ok "$name · nenhum processo ativo"
    return 0
  fi

  # SIGTERM
  echo "$pids" | xargs -r kill 2>/dev/null || true
  sleep 1

  # Se ainda vivos, SIGKILL
  pids=$(lsof -ti:"$port" 2>/dev/null || true)
  if [ -n "$pids" ]; then
    echo "$pids" | xargs -r kill -9 2>/dev/null || true
    sleep 0.5
  fi

  if lsof -ti:"$port" >/dev/null 2>&1; then
    printf "  \033[1;31m✗\033[0m %s · porta %s ainda ocupada\n" "$name" "$port" >&2
    return 1
  fi
  ok "$name encerrado · porta $port livre"
}

kill_port 5173 "Nutshell" "vite"
kill_port 6006 "NutBook" "nutbook|@smartleader/nutbook|showcase|@smartleader/showcase"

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
