---
title: Git commits · padrão
updated: 2026-04-18
author: allan
tags: [conventions, git, commits]
related: [copy.md, pull-requests.md]
---

# Git commits

## Regras

1. Commits em **inglês**, descritivos e concisos.
2. Prefixos:
   - `feat:` · nova feature
   - `fix:` · bug fix
   - `refactor:` · refatoração sem mudança de comportamento
   - `style:` · mudanças de estilo (CSS, formatting)
   - `docs:` · documentação (inclui `.nutshell/`)
   - `chore:` · manutenção, build, deps
3. Nunca commitar arquivos sensíveis (`.env`, credenciais, tokens).
4. Nunca commitar `console.log` ou código de debug.

## Regras de copy

Commit messages seguem [../product/tone-of-voice.md](../product/tone-of-voice.md): **sem em dash**.

Exemplo bom:
```
feat: multi-account switching, dev mode, profile-based navigation
```

Exemplo ruim:
```
feat: multi-account switching — dev mode — profile-based navigation
```

## Pull requests

A descrição de PR segue o modelo de [pull-requests.md](pull-requests.md).
