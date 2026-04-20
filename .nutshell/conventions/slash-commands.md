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

### `/nutshell:wake` · abrir a sessão

Desperta o ambiente de desenvolvimento local. Serve tanto pra **first setup** (clone novo) quanto pra sessões recorrentes.

Sequência:

1. `claude update` · garante que a CLI está na última versão
2. `npm install` · idempotente, cobre deps novas ou lockfile atualizado
3. `npm run dev` em background · sobe o Vite e reporta a URL local

**Guardrail dev-only**: o comando checa sinais de ambiente não-local (`NODE_ENV=production`, hostname de servidor, execução em CI) e **aborta** se detectar. Nunca rodar em staging, produção, ou pipeline de build.

### `/nutshell:bye` · encerrar a sessão

Derruba o dev server e se despede.

Sequência:

1. Encerra processo na porta 5173 (fallback: `pgrep -f vite`)
2. Mensagem curta com elogio específico da sessão + frase de despedida variada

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
