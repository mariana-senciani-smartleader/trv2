#!/usr/bin/env bash
# DEV-ONLY · variante Windows nativo (Git Bash / MinGW / MSYS / Cygwin) do dev-wake.sh.
# Espelha o original mas sem dependências Linux-only (setsid, lsof) e com regex
# permissivo pra tolerar ANSI escape codes intercalados no output do Vite/Storybook.
#
# Invocado automaticamente por scripts/dev-wake.sh quando uname -s casa MINGW/MSYS/CYGWIN.
# Não rodar direto · sempre via npm run nutshell:wake (que aciona dev-wake.sh + dispatcher).
#
# Diff conceitual vs dev-wake.sh (WSL/Linux):
#   - setsid · ausente em MinGW · usa string vazia (nohup + disown já destacha)
#   - lsof · ausente em MinGW · helper port_in_use com fallback netstat → /dev/tcp
#   - wait_for_port · regex afrouxado (Local.*localhost.*$port) pra tolerar \033[1m antes da porta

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

# Detecta modo yalc · package.json com `file:.yalc/@smartleader` é o sinal canônico.
# Em yalc puro, .npmrc é removido de propósito pelo setup · não confundir com falta de auth.
IS_YALC_MODE=false
if grep -q "file:.yalc/@smartleader" package.json 2>/dev/null; then
  IS_YALC_MODE=true
fi

step() { printf "\033[1;36m→\033[0m %s\n" "$*"; }
ok()   { printf "  \033[1;32m✓\033[0m %s\n" "$*"; }
warn() { printf "  \033[1;33m⚠\033[0m %s\n" "$*"; }
err()  { printf "  \033[1;31m✗\033[0m %s\n" "$*" >&2; }
ask()  {
  local prompt="$1" default="${2:-Y}" reply
  local hint
  if [ "$default" = "Y" ]; then hint="[Y/n]"; else hint="[y/N]"; fi
  if [ ! -t 0 ]; then
    [ "$default" = "Y" ]
    return $?
  fi
  read -r -p "  ❯ $prompt $hint: " reply
  reply="${reply:-$default}"
  [[ "$reply" =~ ^[Yy]$ ]]
}

# setsid não existe em MinGW · fallback pra string vazia.
# nohup + disown já destacha em Git Bash · fechar terminal não mata o filho.
if command -v setsid >/dev/null 2>&1; then
  SETSID="setsid"
else
  SETSID=""
fi

# Portable "is port in use?" · lsof (Linux/macOS) → netstat (Windows) → /dev/tcp (bash builtin)
port_in_use() {
  local port="$1"
  if command -v lsof >/dev/null 2>&1; then
    lsof -ti:"$port" >/dev/null 2>&1
  elif command -v netstat >/dev/null 2>&1; then
    netstat -an 2>/dev/null | grep -qE "[.:]$port[[:space:]]+.*LISTEN"
  else
    (exec 3<>"/dev/tcp/127.0.0.1/$port") >/dev/null 2>&1
  fi
}

wait_for_port() {
  # Vite/Storybook envolvem o output em ANSI escape codes · ex: "Local\033[22m: \033[36mhttp://localhost:\033[1m5173".
  # Regex permissivo (Local.*localhost.*$port) tolera escape codes intercalados.
  local port="$1" log="$2" timeout="${3:-30}"
  for ((i=0; i<timeout; i++)); do
    if grep -qE "Local.*localhost.*$port" "$log" 2>/dev/null; then
      return 0
    fi
    if grep -qE "ERROR|error TS|EADDRINUSE" "$log" 2>/dev/null; then
      return 2
    fi
    sleep 1
  done
  return 1
}

# === Banner inicial · modo detectado + comandos relacionados ===
echo
printf "\033[1;36m══════════════════════════════════════════════════════════════════\033[0m\n"
if [ "$IS_YALC_MODE" = true ]; then
  printf "  \033[1;32m●\033[0m Modo \033[1mYALC LOCAL\033[0m · package.json aponta pra file:.yalc/\n"
  printf "    @smartleader/ui consumido do sml-ui adjacente (HMR live)\n"
  printf "    \033[2mPra alternar:\033[0m\n"
  printf "      \033[1mnpm run setup\033[0m         · re-ativa yalc (puxa mudanças do sml-ui)\n"
  printf "      \033[1mnpm run setup:clean\033[0m   · desativa yalc (antes de commitar)\n"
else
  printf "  \033[1;34m●\033[0m Modo \033[1mREGISTRY\033[0m · package.json em semver (\033[1m^0.6.0\033[0m, etc.)\n"
  printf "    @smartleader/ui consumido do GitHub Packages (publicado)\n"
  printf "    \033[2mPra alternar pra dev local com sml-ui:\033[0m\n"
  printf "      \033[1mnpm run setup\033[0m         · ativa yalc se ../sml-ui existe\n"
fi
printf "\033[1;36m══════════════════════════════════════════════════════════════════\033[0m\n"
printf "  \033[2mAmbiente: Windows nativo (Git Bash / MinGW) · setsid/lsof fallback ativo\033[0m\n"

# === 0. Atualizar Claude Code (silencioso se já estiver atualizado) ===
step "Claude Code"
if command -v claude >/dev/null 2>&1; then
  CLAUDE_OUT=$(claude update 2>&1 || true)
  if echo "$CLAUDE_OUT" | grep -q "up to date"; then
    ok "Claude · já atualizado"
  elif echo "$CLAUDE_OUT" | grep -qE "(updated|installed|Now using)"; then
    ok "Claude · atualizado"
  else
    warn "Claude · update silencioso (sem mudança detectada)"
  fi
else
  warn "Claude CLI não encontrado no PATH · skip"
fi

# === 1. Auth pros pacotes @smartleader/* ===
step "Auth pros pacotes @smartleader/*"
if [ "$IS_YALC_MODE" = true ]; then
  ok "modo yalc · auth GitHub não necessária"
elif [ -f .npmrc ]; then
  ok ".npmrc presente"
else
  warn ".npmrc faltando · auth necessária pra instalar @smartleader/ui"
  if ask "Rodar 'npm run setup' agora? (abre browser pra gh auth login)" "Y"; then
    if npm run setup; then
      ok "Setup concluído · .npmrc gerado"
    else
      err "Setup falhou"
      exit 11
    fi
  else
    err "Auth necessária · rode 'npm run setup' quando puder"
    exit 11
  fi
fi

# === 1a. Seletor de branch · a sessão começa com escolha explícita ===
# Mesmo comportamento do dev-wake.sh (Linux/WSL) · lógica compartilhada em dev-branch-pick.sh.
# shellcheck source=scripts/dev-branch-pick.sh
. "$ROOT/scripts/dev-branch-pick.sh"
pick_branch "$ROOT"

# === 1b. Sync sml-ui → yalc (só em modo yalc, com sml-ui presente) ===
if [ "$IS_YALC_MODE" = true ] && [ -f "$SML_UI/package.json" ]; then
  step "Sync sml-ui ↔ .yalc"
  YALC_PIVOT=".yalc/@smartleader/ui/dist/index.css"
  if [ ! -f "$YALC_PIVOT" ]; then
    warn ".yalc vazio · rode 'npm run setup' antes (publica primeira versão)"
  else
    NEWER=$(find \
      "$SML_UI/packages/components/src" \
      "$SML_UI/packages/tokens/src" \
      "$SML_UI/packages/utils/src" \
      -type f -newer "$YALC_PIVOT" 2>/dev/null | head -5)
    if [ -z "$NEWER" ]; then
      ok "dist do sml-ui em sincronia com source"
    else
      warn "sml-ui source modificado depois do último yalc push:"
      echo "$NEWER" | sed "s|$SML_UI/|      · |" | head -5
      printf "    \033[2mOpções:\033[0m\n"
      printf "      \033[1mY\033[0m · rebuild sml-ui (build:tokens + build:components) + yalc push · Nutshell pega dist novo\n"
      printf "      \033[1mN\033[0m · skip · Nutshell consome o .yalc defasado (HMR não pega mudança)\n"
      if ask "Rebuild + yalc push agora? (~30s)" "Y"; then
        if (cd "$SML_UI" && pnpm build:tokens && pnpm build:components) >/dev/null 2>&1; then
          ok "build sml-ui ok"
          PUSH_FAIL=0
          for pkg_dir in "$SML_UI/packages/tokens" "$SML_UI/packages/utils" "$SML_UI/packages/components"; do
            if ! (cd "$pkg_dir" && yalc push --quiet) >/dev/null 2>&1; then
              warn "yalc push falhou em $(basename "$pkg_dir")"
              PUSH_FAIL=1
            fi
          done
          [ "$PUSH_FAIL" = 0 ] && ok "yalc push concluído · Nutshell vai pegar dist novo no próximo HMR"
        else
          err "build do sml-ui falhou · seguindo com .yalc atual"
        fi
      else
        warn "skip · Nutshell vai consumir .yalc defasado"
      fi
    fi
  fi
fi

# === 2. npm install (Nutshell) ===
step "Dependências do Nutshell"
if timeout 120 npm install --no-audit --no-fund; then
  ok "deps Nutshell ok"
else
  rc=$?
  if [ $rc -eq 124 ]; then
    err "npm install excedeu 120s · ambiente inconsistente"
    err "Tenta limpar: rm -rf node_modules package-lock.json && npm install"
    exit 12
  fi
  err "npm install falhou (exit $rc) · token expirou? Rode 'npm run setup'"
  exit 12
fi

# === 3. Subir Nutshell (5173) ===
step "Subindo Nutshell"
if port_in_use 5173; then
  ok "Nutshell já rodando em http://localhost:5173/"
else
  : > "$NUTSHELL_LOG"
  # NODE_OPTIONS · heap de 4GB previne OOM interno do Vite em sessões longas.
  # $SETSID vazio em MinGW · nohup + disown já destacha o filho do shell.
  NODE_OPTIONS="--max-old-space-size=4096" \
    $SETSID nohup npm run dev > "$NUTSHELL_LOG" 2>&1 < /dev/null &
  NUTSHELL_RUN_PID=$!
  echo "$NUTSHELL_RUN_PID" > "$NUTSHELL_PID"
  disown "$NUTSHELL_RUN_PID" 2>/dev/null || true
  if wait_for_port 5173 "$NUTSHELL_LOG" 30; then
    ok "Nutshell rodando em http://localhost:5173/"
  else
    err "Nutshell não subiu em 30s · log: $NUTSHELL_LOG"
    exit 13
  fi
fi

# === 4. NutBook (sml-ui) ===
step "NutBook (sml-ui)"
if [ ! -f "$SML_UI/package.json" ]; then
  warn "sml-ui não encontrado em $SML_UI"
  warn "É o catálogo dos componentes · botão Sparkles do DevFloatingBar aponta pra lá"
  if ask "Clonar git@github.com:Smartleader/sml-ui.git pra ../sml-ui agora?" "Y"; then
    if git clone git@github.com:Smartleader/sml-ui.git "$SML_UI"; then
      ok "sml-ui clonado em $SML_UI"
    else
      err "git clone falhou · checa permissão SSH no GitHub"
      warn "Sessão Nutshell continua sem o NutBook"
    fi
  else
    warn "Skip sml-ui · Nutshell roda sozinho (Sparkles vai abrir aba sem nada)"
  fi
fi

# Re-checa pq pode ter clonado agora
if [ -f "$SML_UI/package.json" ]; then
  if [ -f "$SML_UI/scripts/check-figma-token.cjs" ]; then
    if node "$SML_UI/scripts/check-figma-token.cjs" 2>/dev/null; then
      ok "Figma token configurado em sml-ui/.env.local"
    else
      warn "sml-ui/.env.local sem FIGMA_TOKEN · scripts de regen de ícones não rodarão"
      warn "Pra configurar (opcional · só pra regenerar Icon duos):"
      warn "  cd $SML_UI && cp .env.example .env.local && edita"
      warn "  Instruções completas no .env.example"
    fi
  fi

  # pnpm pode estar via corepack (geralmente em /c/Program Files/nodejs/) · não global.
  # Se faltar, sugere ativar via corepack em vez de seguir e estourar com exit 127.
  if ! command -v pnpm >/dev/null 2>&1; then
    warn "pnpm não encontrado · NutBook depende dele"
    if command -v corepack >/dev/null 2>&1; then
      warn $'Pra ativar: \033[1mcorepack enable pnpm\033[0m (corepack vem com Node ≥ 16.10)'
    else
      warn $'Pra ativar: instalar corepack ou pnpm global (\033[1mnpm i -g pnpm\033[0m)'
    fi
    warn "Seguindo sem NutBook · re-executa este script depois de ativar pnpm"
  elif timeout 120 pnpm install --dir "$SML_UI" --reporter=append-only; then
    ok "deps sml-ui ok"

    if port_in_use 6006; then
      ok "NutBook já rodando em http://localhost:6006/"
    else
      : > "$SHOWCASE_LOG"
      NODE_OPTIONS="--max-old-space-size=4096" \
        $SETSID nohup pnpm --dir "$SML_UI" nutbook > "$SHOWCASE_LOG" 2>&1 < /dev/null &
      SHOWCASE_RUN_PID=$!
      echo "$SHOWCASE_RUN_PID" > "$SHOWCASE_PID"
      disown "$SHOWCASE_RUN_PID" 2>/dev/null || true
      if wait_for_port 6006 "$SHOWCASE_LOG" 90; then
        ok "NutBook rodando em http://localhost:6006/"
      else
        warn "NutBook não subiu em 90s · log: $SHOWCASE_LOG · sessão Nutshell continua"
      fi
    fi
  else
    rc=$?
    if [ $rc -eq 124 ]; then
      warn "pnpm install no sml-ui excedeu 120s · seguindo sem NutBook"
      warn "Tenta manual: cd $SML_UI && pnpm install (sem --silent · pra ver onde trava)"
    else
      warn "pnpm install no sml-ui falhou (exit $rc) · seguindo sem NutBook"
    fi
  fi
fi

echo
printf "\033[1;32m✓ Pronto pra trabalhar\033[0m\n"
printf "  Nutshell: http://localhost:5173/\n"
if port_in_use 6006; then
  printf "  NutBook: http://localhost:6006/\n"
fi
echo
printf "Pra encerrar: \033[1mnpm run nutshell:bye\033[0m\n"
