---
title: Consumindo @smartleader/ui no Nutshell
updated: 2026-04-27
author: Allan Mineiro
tags: [conventions, packages, gh-packages, auth]
related: [./contexts.md, ../architecture/]
---

# Consumindo `@smartleader/ui` no Nutshell

O Nutshell consome 2 pacotes do GitHub Packages privado da org Smartleader:

- `@smartleader/ui` · componentes React do design system
- `@smartleader/ui-tokens` · CSS custom properties + tipos de tokens

Esses pacotes são **privados** · só usuários membros do org Smartleader (e os repos autorizados) conseguem instalar.

## Setup primeira vez · 1 comando

```bash
npm run setup
```

O script `scripts/setup-npm-auth.cjs` faz tudo:

1. Verifica que [GitHub CLI (`gh`)](https://cli.github.com) está instalado.
2. Roda `gh auth login --scopes read:packages` se não estiver autenticado · abre o browser, você clica "Authorize".
3. Pega o token via `gh auth token`.
4. Escreve `.npmrc` local com o token (gitignored, nunca commitado).
5. Diz pra rodar `npm install` em seguida.

Depois disso, **`npm install` simplesmente funciona**.

### Pré-requisito · GitHub CLI instalado

Se o script reclamar que `gh` não está disponível, instala:

| Plataforma | Comando |
|---|---|
| **macOS** | `brew install gh` |
| **Ubuntu/Debian** | [Veja docs oficiais](https://github.com/cli/cli/blob/trunk/docs/install_linux.md) |
| **Windows** | `winget install --id GitHub.cli` |
| **Outras** | `https://cli.github.com` |

## Token expirou · `npm install` deu 401/403

GitHub PATs gerados por `gh auth login` têm validade. Se ver erro de auth, **roda o setup de novo**:

```bash
npm run setup
```

Browser abre, você re-autoriza, novo token escrito no `.npmrc`. Pronto.

## Por que não tem PAT manual no `~/.bashrc`

Considerações pra fluxo "designer-friendly":

- **Sem editar dotfile** · script lida com tudo
- **Sem renovar manualmente** · 1 comando reseta o token
- **Por projeto** · `.npmrc` local não polui home, não conflita com outros projetos
- **Browser-based auth** · pessoa só clica "Authorize", não precisa entender escopos de PAT

A documentação official do GitHub recomenda esse padrão pra projetos privados em GH Packages.

## Arquivos relacionados

- `scripts/setup-npm-auth.cjs` · o script de setup
- `.npmrc.example` · template documentando o formato
- `.npmrc` · gerado pelo script · gitignored
- `.gitignore` · `.npmrc` listado pra nunca ser commitado
- `package.json` · script `npm run setup` apontando pro arquivo

## Em CI · não precisa do setup

Workflows GitHub Actions no org Smartleader usam o `secrets.GITHUB_TOKEN` direto, sem PAT manual:

```yaml
permissions:
  contents: read
  packages: read

steps:
  - uses: actions/setup-node@v4
    with:
      registry-url: 'https://npm.pkg.github.com'
      scope: '@smartleader'

  - run: npm ci
    env:
      NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

O `GITHUB_TOKEN` é gerado a cada run, dura só o workflow, nunca expira no sentido convencional. Esse é o fluxo recomendado pra qualquer CI futuro do Nutshell.

## Em produção fora do GitHub (futuro · ex: Huawei)

Quando o Nutshell rodar em CI/CD que não é GitHub Actions (ex: pipeline Huawei), use uma das abordagens:

1. **Machine user** (recomendado) · cria conta `smartleader-bot`, gera PAT pra ela com `read:packages`, guarda como secret no Huawei. Rotação anual feita pelo admin.
2. **Fine-grained PAT** com escopo específico do org, guardado como secret.
3. **GitHub App** · padrão enterprise · tokens curtos auto-gerados via API.

Não é problema imediato · resolvido quando chegar nesse ponto.
