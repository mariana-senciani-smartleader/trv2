#!/usr/bin/env bash
# DEV-ONLY · seletor de branch no início da sessão. Sourced por dev-wake.sh e dev-wake-win.sh.
#
# Problema que resolve: o git te deixa na última branch usada, então "subir o projeto"
# sempre reabria o último trabalho por inércia. Aqui a sessão começa com uma escolha
# explícita: seguir na branch atual, trocar pra outra existente, ou abrir um projeto novo.
#
# Contrato com o caller: espera as funções step/ok/warn/err/ask já definidas (as duas
# variantes do wake definem) e roda ANTES da seção de atualizações remotas · assim o
# auto-merge de origin/main acontece na branch escolhida, não na anterior.
#
# Escapes:
#   NUTSHELL_BRANCH=<nome>      · seleciona (ou cria) sem prompt · útil pra script/CI local
#   NUTSHELL_NO_BRANCH_PICK=1   · pula o seletor por completo (comportamento antigo)
#   sem TTY                     · lista as branches como informação e segue na atual

# Máximo de branches listadas · o resto fica acessível digitando o nome.
BRANCH_PICK_MAX="${BRANCH_PICK_MAX:-12}"

# _bp_switch DIR TARGET · troca de branch, com stash opcional se a árvore bloquear.
# Retorna 0 se terminou na branch alvo.
_bp_switch() {
  local dir="$1" target="$2" from="$3"
  if [ "$target" = "$from" ]; then
    ok "seguindo em $from"
    return 0
  fi
  if git -C "$dir" switch "$target" >/dev/null 2>&1; then
    ok "agora em $target"
    return 0
  fi
  # git só bloqueia quando o WIP colide com arquivo que difere entre as branches.
  warn "troca bloqueada · mudanças locais colidem com $target"
  if ask "Guardar o WIP no stash e trocar?" "Y"; then
    if git -C "$dir" stash push --include-untracked -m "dev-wake WIP $from" >/dev/null 2>&1 \
      && git -C "$dir" switch "$target" >/dev/null 2>&1; then
      ok "agora em $target · WIP guardado no stash"
      printf "    \033[2mpra recuperar: git switch %s && git stash pop\033[0m\n" "$from"
      return 0
    fi
    err "stash/switch falhou · seguindo em $from (WIP intacto)"
  else
    warn "seguindo em $from"
  fi
  return 1
}

# _bp_sanitize NOME → ecoa nome de branch válido ("" se impossível)
_bp_sanitize() {
  local raw="$1" name
  # espaço/underscore → hífen, remove o que não é válido em ref, colapsa hífens
  name=$(printf '%s' "$raw" \
    | tr '[:upper:]' '[:lower:]' \
    | tr ' _' '--' \
    | sed -e 's|[^a-z0-9./-]||g' -e 's|--*|-|g' -e 's|^[-./]*||' -e 's|[-./]*$||')
  [ -z "$name" ] && return 0
  # sem prefixo de tipo → assume feat/ (convenção do repo: feat/metas-okr-v2)
  case "$name" in
    */*) ;;
    *) name="feat/$name" ;;
  esac
  git check-ref-format --branch "$name" >/dev/null 2>&1 || return 0
  printf '%s' "$name"
}

# _bp_create DIR NOME FROM · cria branch nova a partir de origin/main (fallback: main, HEAD)
_bp_create() {
  local dir="$1" name="$2" from="$3" base
  if git -C "$dir" show-ref --verify --quiet "refs/heads/$name"; then
    warn "branch $name já existe · trocando pra ela"
    _bp_switch "$dir" "$name" "$from"
    return $?
  fi
  git -C "$dir" fetch --quiet origin 2>/dev/null || warn "fetch falhou · base pode estar defasada"
  if git -C "$dir" show-ref --verify --quiet refs/remotes/origin/main; then
    base="origin/main"
  elif git -C "$dir" show-ref --verify --quiet refs/heads/main; then
    base="main"
    warn "sem origin/main · usando main local como base"
  else
    base="HEAD"
    warn "sem main · usando HEAD ($from) como base"
  fi
  if git -C "$dir" switch -c "$name" --no-track "$base" >/dev/null 2>&1; then
    ok "projeto novo · branch $name criada de $base"
    return 0
  fi
  warn "criação bloqueada · mudanças locais colidem com $base"
  if ask "Guardar o WIP no stash e criar $name?" "Y"; then
    if git -C "$dir" stash push --include-untracked -m "dev-wake WIP $from" >/dev/null 2>&1 \
      && git -C "$dir" switch -c "$name" --no-track "$base" >/dev/null 2>&1; then
      ok "branch $name criada de $base · WIP guardado no stash"
      printf "    \033[2mpra recuperar: git switch %s && git stash pop\033[0m\n" "$from"
      return 0
    fi
    err "stash/criação falhou · seguindo em $from (WIP intacto)"
  else
    warn "seguindo em $from"
  fi
  return 1
}

# _bp_resolve DIR INPUT FROM ASK_BEFORE_CREATE · resolve um nome digitado/forçado.
# Ordem: branch local (nome cru) → branch em origin (checkout com track) → criação.
# O nome cru vem primeiro de propósito · sanitizar antes transformaria "main" em "feat/main".
_bp_resolve() {
  local dir="$1" input="$2" from="$3" ask_first="$4" sane
  if git -C "$dir" show-ref --verify --quiet "refs/heads/$input"; then
    _bp_switch "$dir" "$input" "$from"
    return $?
  fi
  if git -C "$dir" show-ref --verify --quiet "refs/remotes/origin/$input"; then
    if git -C "$dir" switch --track "origin/$input" >/dev/null 2>&1; then
      ok "agora em $input (criada de origin/$input)"
      return 0
    fi
    err "checkout de origin/$input falhou · seguindo em $from"
    return 1
  fi
  sane=$(_bp_sanitize "$input")
  if [ -z "$sane" ]; then
    err "'$input' não é branch existente nem nome válido · seguindo em $from"
    return 1
  fi
  if [ "$ask_first" = 1 ]; then
    warn "'$input' não existe local nem em origin"
    if ! ask "Criar branch nova $sane a partir de origin/main?" "Y"; then
      warn "seguindo em $from"
      return 1
    fi
  fi
  _bp_create "$dir" "$sane" "$from"
}

# pick_branch DIR · ponto de entrada
pick_branch() {
  local dir="$1"
  [ -d "$dir/.git" ] || return 0
  [ "${NUTSHELL_NO_BRANCH_PICK:-0}" = 1 ] && return 0

  local current
  current=$(git -C "$dir" rev-parse --abbrev-ref HEAD 2>/dev/null)
  if [ -z "$current" ]; then
    return 0
  fi
  if [ "$current" = "HEAD" ]; then
    step "Branch de trabalho"
    warn "HEAD destacado · escolha uma branch manualmente (git switch <branch>)"
    return 0
  fi

  # Escape não-interativo · NUTSHELL_BRANCH=<nome> seleciona ou cria direto, sem prompt.
  if [ -n "${NUTSHELL_BRANCH:-}" ]; then
    step "Branch de trabalho · NUTSHELL_BRANCH=$NUTSHELL_BRANCH"
    _bp_resolve "$dir" "$NUTSHELL_BRANCH" "$current" 0
    return 0
  fi

  # Branches locais, mais recente primeiro.
  local -a all_names=() all_dates=() all_subjects=()
  local name date subject
  while IFS=$'\t' read -r name date subject; do
    [ -z "$name" ] && continue
    all_names+=("$name"); all_dates+=("$date"); all_subjects+=("$subject")
  done < <(git -C "$dir" for-each-ref --sort=-committerdate refs/heads \
    --format='%(refname:short)%09%(committerdate:relative)%09%(contents:subject)' 2>/dev/null)

  # Reordena · branch atual e main primeiro, resto por recência. Sem isso, num repo com
  # muitas branches o corte de BRANCH_PICK_MAX escondia justamente main (raiz de projeto novo).
  local -a names=() dates=() subjects=()
  local j pinned
  for pinned in "$current" main; do
    for ((j = 0; j < ${#all_names[@]}; j++)); do
      if [ "${all_names[$j]}" = "$pinned" ] && [ -n "${all_names[$j]}" ]; then
        names+=("${all_names[$j]}"); dates+=("${all_dates[$j]}"); subjects+=("${all_subjects[$j]}")
        all_names[$j]=""   # marca como já listada
        break
      fi
    done
  done
  for ((j = 0; j < ${#all_names[@]}; j++)); do
    [ -z "${all_names[$j]}" ] && continue
    names+=("${all_names[$j]}"); dates+=("${all_dates[$j]}"); subjects+=("${all_subjects[$j]}")
  done

  local total=${#names[@]}
  local shown=$total
  [ "$shown" -gt "$BRANCH_PICK_MAX" ] && shown=$BRANCH_PICK_MAX

  step "Branch de trabalho · onde você vai mexer nesta sessão?"
  local i marker line
  for ((i = 0; i < shown; i++)); do
    if [ "${names[$i]}" = "$current" ]; then marker="●"; else marker=" "; fi
    line=$(printf '%.52s' "${subjects[$i]}")
    printf "    \033[1m%2d\033[0m %s \033[1m%-34s\033[0m \033[2m%s · %s\033[0m\n" \
      "$((i + 1))" "$marker" "${names[$i]}" "${dates[$i]}" "$line"
  done
  if [ "$total" -gt "$shown" ]; then
    printf "    \033[2m… e mais %d branch(es) · digite o nome completo pra trocar\033[0m\n" \
      "$((total - shown))"
  fi

  # Sem TTY (slash command, pipe, cron) · não trava a sessão esperando input.
  if [ ! -t 0 ]; then
    warn "sem TTY · seguindo em $current (rode no terminal pra escolher, ou NUTSHELL_BRANCH=<nome>)"
    return 0
  fi

  local reply
  printf "    \033[2mEnter = seguir em %s · nº = trocar · n = novo projeto (branch nova)\033[0m\n" "$current"
  read -r -p "  ❯ escolha: " reply
  reply="${reply#"${reply%%[![:space:]]*}"}"   # trim início
  reply="${reply%"${reply##*[![:space:]]}"}"   # trim fim

  # Enter · segue na atual
  if [ -z "$reply" ]; then
    ok "seguindo em $current"
    return 0
  fi

  # n / nova / new · projeto novo
  case "$reply" in
    n | N | nova | new | novo)
      local raw sane
      printf "    \033[2mex: feat/metas-okr-v2 · sem prefixo assume feat/\033[0m\n"
      read -r -p "  ❯ nome do projeto novo: " raw
      sane=$(_bp_sanitize "$raw")
      if [ -z "$sane" ]; then
        err "nome inválido ('$raw') · seguindo em $current"
        return 0
      fi
      _bp_create "$dir" "$sane" "$current"
      return 0
      ;;
  esac

  # número da lista
  if [[ "$reply" =~ ^[0-9]+$ ]]; then
    if [ "$reply" -ge 1 ] && [ "$reply" -le "$shown" ]; then
      _bp_switch "$dir" "${names[$((reply - 1))]}" "$current"
    else
      err "opção $reply fora da lista (1-$shown) · seguindo em $current"
    fi
    return 0
  fi

  # nome digitado · local, remoto, ou proposta de criação
  _bp_resolve "$dir" "$reply" "$current" 1
  return 0
}
