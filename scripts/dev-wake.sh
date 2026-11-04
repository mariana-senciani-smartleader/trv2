#!/usr/bin/env bash
# DEV-ONLY · sobe Nutshell (5173) + NutBook (6006) sem precisar do Claude.
# Idempotente · pode rodar várias vezes seguidas. Se falhar, exit code != 0 e mensagem
# diz pra abrir o /nutshell:wake (slash command) que aciona Claude pra diagnosticar.
#
# Uso: npm run nutshell:wake  (ou bash scripts/dev-wake.sh)
# No primeiro run, prefira o slash command /nutshell:wake · Claude diagnostica erros (auth, clone do NutBook, etc).

set -uo pipefail

# Auto-dispatch · Git Bash / MinGW / Cygwin (Windows nativo) usa script separado.
# Este script é otimizado pro flow WSL2 / Linux original (setsid, lsof, ANSI estrito).
# Variante Windows · scripts/dev-wake-win.sh · usa fallbacks portáveis.
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    exec bash "$(dirname "$0")/dev-wake-win.sh" "$@"
    ;;
esac

# WSL2 reporta uname=Linux (não casa o dispatch acima), mas vite/NutBook rodam como
# processos Windows (node.exe), invisíveis pra lsof. Sob WSL checamos porta via
# netstat.exe. Sem isso: lsof não vê o vite, o script tenta subir outro, a 5173 já
# está ocupada → vite cai pra 5174+ → wait_for_port(5173) nunca casa → timeout 30s.
IS_WSL=false
if grep -qi microsoft /proc/version 2>/dev/null; then
  IS_WSL=true
  NETSTAT_EXE="$(command -v netstat.exe 2>/dev/null || echo /mnt/c/Windows/System32/netstat.exe)"
fi

# Porta ocupada? · WSL usa netstat.exe (visão Windows), senão lsof (Linux).
port_busy() {
  local port="$1"
  if [ "$IS_WSL" = true ]; then
    [ -n "$("$NETSTAT_EXE" -ano 2>/dev/null | tr -d '\r' \
      | awk -v p=":$port" '$2 ~ p"$" && $4 == "LISTENING" {print $5}')" ]
  else
    lsof -ti:"$port" >/dev/null 2>&1
  fi
}

# Remove códigos de cor ANSI · Vite 8 colore o log mesmo em arquivo, o que
# enfia escapes no meio de "Local:" e ":5173" e quebra o match do wait_for_port.
# printf '\033' em vez de \x1b · portável GNU/BSD sed.
ESC=$(printf '\033')
ansi_strip() { sed "s/${ESC}\[[0-9;]*m//g"; }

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
note() { printf "  \033[1;34mℹ\033[0m %s\n" "$*"; }
ask()  {
  # ask "pergunta" "Y|N (default)"  →  retorna 0 se sim, 1 se não
  local prompt="$1" default="${2:-Y}" reply
  local hint
  if [ "$default" = "Y" ]; then hint="[Y/n]"; else hint="[y/N]"; fi
  if [ ! -t 0 ]; then
    # Sem TTY (rodando em pipe / CI) · respeita default
    [ "$default" = "Y" ]
    return $?
  fi
  read -r -p "  ❯ $prompt $hint: " reply
  reply="${reply:-$default}"
  [[ "$reply" =~ ^[Yy]$ ]]
}

wait_for_port() {
  local port="$1" log="$2" timeout="${3:-30}"
  for ((i=0; i<timeout; i++)); do
    # Sinal primário · porta efetivamente escutando (netstat.exe no WSL, lsof no Linux).
    # Mais confiável que parsear o output colorido do vite.
    if port_busy "$port"; then
      return 0
    fi
    # Backup · marker no log, com ANSI removido antes do match.
    if ansi_strip < "$log" 2>/dev/null | grep -qE "Local:.*http://localhost:$port"; then
      return 0
    fi
    if ansi_strip < "$log" 2>/dev/null | grep -qE "ERROR|error TS|EADDRINUSE"; then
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

# === 1b. Sync sml-ui → yalc (só em modo yalc, com sml-ui presente) ===
# Detecta se source do sml-ui mudou desde o último publish pro .yalc.
# Sem isso: edita CSS no sml-ui, NutBook (HMR sobre source) atualiza, mas
# Nutshell continua com dist defasado · cache fantasma garantido.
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
# Timeout · install não devia passar de 120s · se passar, store/lockfile inconsistente.
# Sem --silent · com output, dá pra ver se trava em network/registry/peer resolution.
step "Dependências do Nutshell"

# Fail fast · package.json quebrado mata o install com uma mensagem que não diz a
# causa. Aconteceu de verdade: um `git stash pop` conflitado deixou marcadores de
# conflito no arquivo, o npm morreu com EJSONPARSE e o wake acusou "token
# expirou" · o dev foi caçar problema de auth que não existia.
if grep -q '^<<<<<<< \|^>>>>>>> ' package.json; then
  err "package.json tem marcador de conflito de merge · NÃO é problema de auth"
  err "Resolva o conflito e rode de novo (ex.: git checkout --ours package.json)"
  exit 12
fi
if ! node -e 'JSON.parse(require("fs").readFileSync("package.json","utf8"))' 2>/dev/null; then
  err "package.json não é JSON válido · corrija antes do install"
  exit 12
fi

# Guarda a saída pra classificar a falha · adivinhar a causa foi o defeito
# anterior. O `tee` mantém o output na tela; o exit code vem do PIPESTATUS,
# senão o status lido seria o do próprio tee.
install_log="$(mktemp)"
timeout 120 npm install --no-audit --no-fund 2>&1 | tee "$install_log"
rc=${PIPESTATUS[0]}

if [ "$rc" -eq 0 ]; then
  ok "deps Nutshell ok"
  rm -f "$install_log"
else
  if [ "$rc" -eq 124 ]; then
    err "npm install excedeu 120s · ambiente inconsistente"
    err "Tenta limpar: rm -rf node_modules package-lock.json && npm install"
  elif grep -qE "E401|ENEEDAUTH|401 Unauthorized|403 Forbidden" "$install_log"; then
    err "npm install falhou na AUTENTICAÇÃO dos pacotes @smartleader/* · rode 'npm run setup'"
  elif grep -q "EJSONPARSE" "$install_log"; then
    err "npm install falhou porque um JSON do projeto está inválido · veja o caminho no erro acima"
  elif grep -q "ERESOLVE" "$install_log"; then
    # ERESOLVE não é falta de auth · o conserto é no package.json de quem declarou
    # o pin incompatível (tipicamente o @smartleader/ui), não no setup.
    err "npm install falhou por conflito de peer dependency (ERESOLVE) · NÃO é auth"
    err "Veja no output acima qual pacote colide · o conserto é no package.json"
    err "de quem declara o pin. Detalhes em .nutshell/conventions/sml-ui-consumer.md"
    rm -f "$install_log"
    exit 13
  else
    err "npm install falhou (exit $rc) · a causa está no erro acima"
  fi
  rm -f "$install_log"
  exit 12
fi

# === 3. Subir Nutshell (5173) ===
step "Subindo Nutshell"
if port_busy 5173; then
  ok "Nutshell já rodando em http://localhost:5173/"
else
  : > "$NUTSHELL_LOG"
  # NODE_OPTIONS · heap de 4GB previne OOM interno do Vite em sessões longas.
  # setsid + < /dev/null + disown · destacha 100% do shell parent · SIGTERM
  # do terminal pai (ex fechar janela WSL2) não propaga pro process group.
  NODE_OPTIONS="--max-old-space-size=4096" \
    setsid nohup npm run dev > "$NUTSHELL_LOG" 2>&1 < /dev/null &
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
  # Figma token check · informativo · não bloqueia. Token é necessário só pra
  # regen de ícones (raro · só Design Squad quando atualiza Figma DS).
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

  # === Aviso de versão do pnpm (informativo · NUNCA bloqueia) ===
  # O sml-ui pina o pnpm no campo packageManager · o corepack respeita esse pino e o
  # NutBook roda nele sem problema. Migrar de major NÃO é trocar um número: exige PR
  # deliberado no sml-ui tocando 4 lugares (senão CI e local divergem):
  #   1. package.json → packageManager   2. regenerar pnpm-lock.yaml
  #   3. .github/workflows/ci.yml         4. .github/workflows/release.yml
  # Aqui só avisamos quando sua máquina tem um major mais novo · contexto em
  # .nutshell/conventions/sml-ui-consumer.md (seção "Pino do pnpm").
  PNPM_PINNED="$(grep -oE '"packageManager"[[:space:]]*:[[:space:]]*"pnpm@[0-9.]+"' "$SML_UI/package.json" 2>/dev/null | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')"
  PNPM_GLOBAL="$(pnpm --version 2>/dev/null)"
  if [ -n "$PNPM_PINNED" ] && [ -n "$PNPM_GLOBAL" ] \
     && [ "${PNPM_GLOBAL%%.*}" -gt "${PNPM_PINNED%%.*}" ] 2>/dev/null; then
    note "pnpm $PNPM_GLOBAL na sua máquina · sml-ui pinado em $PNPM_PINNED (NutBook segue na $PNPM_PINNED, tudo certo)"
    note "Subir de major é decisão consciente · PR no sml-ui: packageManager + lockfile + ci.yml + release.yml"
    note "Detalhe em .nutshell/conventions/sml-ui-consumer.md (Pino do pnpm)"
  fi

  # --reporter=append-only · linha-a-linha · dá pra ver onde trava (vs spinner mudo).
  # timeout 120 · pnpm install não devia passar disso · maior = store/lockfile inconsistente.
  # cd no $SML_UI (vs --dir) · corepack resolve a versão do pnpm pelo packageManager
  # do diretório atual, não do --dir · rodar daqui caía no pnpm global e recusava.
  if (cd "$SML_UI" && timeout 120 pnpm install --reporter=append-only); then
    ok "deps sml-ui ok"

    if port_busy 6006; then
      ok "NutBook já rodando em http://localhost:6006/"
    else
      : > "$SHOWCASE_LOG"
      # Mesmo hardening do Nutshell · NutBook é o mais sujeito a crash
      # (build:tokens + build:components + dev server, HMR repetido nos
      # manifests, costuma ser o primeiro a sofrer OOM em WSL2).
      # bash -c 'cd … && exec pnpm' (vs --dir) · mesmo motivo do install acima ·
      # corepack precisa enxergar o packageManager do sml-ui pra resolver a versão.
      NODE_OPTIONS="--max-old-space-size=4096" \
        setsid nohup bash -c 'cd "$1" && exec pnpm nutbook' _ "$SML_UI" > "$SHOWCASE_LOG" 2>&1 < /dev/null &
      SHOWCASE_RUN_PID=$!
      echo "$SHOWCASE_RUN_PID" > "$SHOWCASE_PID"
      disown "$SHOWCASE_RUN_PID" 2>/dev/null || true
      # Showcase tem build:tokens + build:components antes do dev · pode levar mais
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
if port_busy 6006; then
  printf "  NutBook: http://localhost:6006/\n"
fi
echo
printf "Pra encerrar: \033[1mnpm run nutshell:bye\033[0m\n"
