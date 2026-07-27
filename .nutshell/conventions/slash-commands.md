---
title: Slash commands · comandos de sessão do Claude Code
updated: 2026-04-19
author: Allan Mineiro
tags: [conventions, tooling, claude-code, dx]
related: [../../CLAUDE.md]
---

# Slash commands

Comandos compartilhados do projeto, versionados no repo e disponíveis pra qualquer pessoa que clone o Nutshell. Vivem em `.claude/commands/nutshell/`.

## Comandos disponíveis

### `/nutshell:wake` · primeiro run + recovery

Roda `scripts/dev-wake.sh` com o Claude disponível pra diagnosticar qualquer erro. **Use no primeiro setup do clone** · o script cobre auth (`gh auth login` se faltar `.npmrc`), clone do `../sml-ui` (NutBook), `npm install` no Nutshell, `pnpm install` no sml-ui, subida do Vite (5173) e NutBook (6006). Se algo travar, Claude lê os logs e propõe fix.

Sequência do script:

1. `claude update` (silencioso se já atualizado)
2. Auth · valida `.npmrc` ou roda `npm run setup`
3. **Seletor de branch** · lista as branches locais e pergunta onde trabalhar (ver abaixo)
4. Atualizações remotas · fetch + auto-merge de `origin/main` na branch escolhida
5. Sync sml-ui ↔ `.yalc` (modo yalc com `../sml-ui` presente)
6. `npm install` · deps do Nutshell
7. Sobe Nutshell em background (porta 5173)
8. Clona `../sml-ui` se faltar · `pnpm install` · sobe NutBook (porta 6006)

**Rotina diária** (depois que o primeiro run deu certo): use `npm run nutshell:wake` direto no terminal · zero token. Volte pro slash command só se o script falhar.

#### Seletor de branch (`scripts/dev-branch-pick.sh`)

O git deixa você na última branch usada, então "subir o projeto" reabria o último trabalho por inércia. O seletor troca isso por uma escolha explícita no início da sessão:

```
→ Branch de trabalho · onde você vai mexer nesta sessão?
     1 ● feat/metas-okr-v2      2 hours ago · feat(metas): Bloquear check-in...
     2   main                   3 days ago · merge: ...
     Enter = seguir em feat/metas-okr-v2 · nº = trocar · n = novo projeto (branch nova)
```

- **Enter** · segue na branch atual (marcada com `●`).
- **número** · troca pra branch da lista (até 12, mais recente primeiro).
- **nome digitado** · troca por nome · existe local → switch · existe só em `origin` → checkout com track · não existe → oferece criar.
- **`n`** · projeto novo · pede o nome e cria a branch **a partir de `origin/main` atualizado** (`--no-track`). Nome é normalizado (minúsculas, espaço → hífen) e sem prefixo assume `feat/`.

Roda **antes** do auto-merge de `origin/main` de propósito · o merge acontece na branch escolhida, não na anterior.

WIP não commitado nunca é perdido: o `git switch` carrega as mudanças quando não há colisão; quando colide, o script pede confirmação pra guardar no stash (`dev-wake WIP <branch>`) e imprime o comando de recuperação. Recusando, segue na branch atual com o WIP intacto.

Escapes:

| Variável | Efeito |
|---|---|
| `NUTSHELL_BRANCH=<nome>` | seleciona (ou cria) sem prompt · usa a mesma resolução do nome digitado |
| `NUTSHELL_NO_BRANCH_PICK=1` | pula o seletor · comportamento antigo (segue na última branch) |
| `BRANCH_PICK_MAX=<n>` | quantas branches listar (default 12) |

**Sem TTY** (slash command, pipe, cron) o seletor lista as branches como informação e segue na atual · nunca trava esperando input. Por isso, rodando via `/nutshell:wake`, quem pergunta é o Claude, que re-roda o script com `NUTSHELL_BRANCH=<nome>`.

Lógica compartilhada entre `scripts/dev-wake.sh` (Linux/WSL) e `scripts/dev-wake-win.sh` (Git Bash) · ambos fazem `source` do mesmo arquivo, então mudança de comportamento se faz em um lugar só.

**Guardrail dev-only**: o comando checa sinais de ambiente não-local (`NODE_ENV=production`, `CI=true`) e **aborta** com exit code 10. Nunca rodar em staging, produção, ou pipeline de build.

### `/nutshell:bye` · encerrar a sessão (recovery only)

Roda `scripts/dev-bye.sh` com Claude disponível pra diagnosticar porta travada. **Rotina diária**: use `npm run nutshell:bye` direto · zero token.

Sequência:

1. Encerra processo na porta 5173 (Nutshell · fallback `pgrep -f vite`)
2. Encerra processo na porta 6006 (NutBook · fallback pattern showcase/nutbook)
3. Despedida randômica · zero LLM

## Onde ficam os arquivos

```
.claude/
├── commands/
│   └── nutshell/
│       ├── wake.md
│       └── bye.md
└── settings.local.json  (pessoal, NÃO versionado)
```

O subdiretório `nutshell/` define o namespace · por isso os comandos são invocados como `/nutshell:wake` e `/nutshell:bye`.

## .gitignore

O padrão no `.gitignore` ignora config pessoal e versiona só os comandos compartilhados:

```gitignore
# Claude Code · ignora config pessoal, versiona comandos compartilhados do projeto
.claude/*
!.claude/commands/
```

Isso mantém `settings.local.json` fora do repo mas permite que `commands/` seja rastreado como parte do setup do projeto.

## Ao criar novos comandos

- Colocar em `.claude/commands/nutshell/[nome].md` pra manter o namespace
- Frontmatter com `description` curta (aparece no autocomplete)
- Texto em português, direto, sem em dash (ver [../product/tone-of-voice.md](../product/tone-of-voice.md))
- Se o comando toca infra ou processos, deixar o escopo **explícito** no topo (ex: dev-only, read-only, etc)
- Atualizar este arquivo adicionando o novo comando na seção acima
