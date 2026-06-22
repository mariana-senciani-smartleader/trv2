#!/usr/bin/env bash
# DEV-ONLY · variante Windows nativo (Git Bash / MinGW / MSYS / Cygwin) do dev-bye.sh.
# Substitui lsof/pgrep (Linux-only) por netstat -ano (Windows nativo · PID na última coluna)
# e taskkill //F //PID como fallback de SIGKILL pra processos Windows que ignoram SIGTERM.
#
# Invocado automaticamente por scripts/dev-bye.sh quando uname -s casa MINGW/MSYS/CYGWIN.
# Não rodar direto · sempre via npm run nutshell:bye (que aciona dev-bye.sh + dispatcher).

set -uo pipefail

cd "$(dirname "$0")/.."

ok() { printf "\033[1;32m✓\033[0m %s\n" "$*"; }

# Pega PIDs Windows escutando na porta (IPv4 ou IPv6 · pega ambos).
# netstat -ano em Windows · colunas: Proto LocalAddr ForeignAddr State PID
# Filtro: LocalAddr termina em ":$port" E State = LISTENING.
pids_on_port() {
  local port="$1"
  netstat -ano 2>/dev/null \
    | awk -v p=":$port" '$2 ~ p"$" && $4 == "LISTENING" {print $5}' \
    | sort -u
}

kill_port() {
  local port="$1" name="$2"
  local pids

  pids=$(pids_on_port "$port")
  if [ -z "$pids" ]; then
    ok "$name · nenhum processo ativo"
    return 0
  fi

  # SIGTERM via kill do Git Bash (funciona em PIDs Windows nativos).
  # shellcheck disable=SC2086 · queremos word splitting nos PIDs.
  kill $pids 2>/dev/null || true
  sleep 1

  # Se ainda escutando, escala pra taskkill //F (SIGKILL equivalente em Windows).
  pids=$(pids_on_port "$port")
  if [ -n "$pids" ]; then
    # //F força · //T mataria a árvore inteira, mas filhos já não escutam a porta.
    for pid in $pids; do
      taskkill //F //PID "$pid" >/dev/null 2>&1 || true
    done
    sleep 1
  fi

  if [ -n "$(pids_on_port "$port")" ]; then
    printf "  \033[1;31m✗\033[0m %s · porta %s ainda ocupada (pids: %s)\n" \
      "$name" "$port" "$(pids_on_port "$port" | tr '\n' ' ')" >&2
    return 1
  fi
  ok "$name encerrado · porta $port livre"
}

kill_port 5173 "Nutshell"
kill_port 6006 "NutBook"
EXIT=$?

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

exit $EXIT
