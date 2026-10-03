---
description: Desperta o Nutshell · roda script shell, só aciona Claude se falhar (DEV-ONLY)
---

> 💡 **Quando usar este slash command vs `npm run nutshell:wake`**:
> - **Primeiro setup** (clone novo · `.npmrc` faltando · `../sml-ui` ainda não clonado · NutBook fora) · use `/nutshell:wake`. Roda o script e Claude diagnostica qualquer erro (auth GitHub, clone via SSH, deps do sml-ui, porta travada).
> - **Rotina diária** (depois do primeiro setup ok) · use `npm run nutshell:wake` direto no terminal · zero token do Claude.
> - **Recovery** (script falhou em rotina) · volta pra `/nutshell:wake` aqui pro Claude diagnosticar.

> ⚠️ **Escopo: desenvolvimento local apenas.** Nunca rode em servidor de produção, staging, CI/CD ou container que sirva tráfego real.

---

## Modo de operação

1. **Escolha a branch antes de rodar o script.** O script tem um seletor de branch, mas ele só é interativo com TTY · rodando por aqui não tem, então **quem pergunta é você**:
   - Liste as branches locais mais recentes: `git for-each-ref --sort=-committerdate refs/heads --format='%(refname:short) · %(committerdate:relative) · %(contents:subject)' | head -12` (marque a atual).
   - Pergunte ao usuário (AskUserQuestion) onde ele vai trabalhar: seguir na branch atual, trocar por uma da lista, ou **iniciar projeto novo** (branch nova a partir de `origin/main`).
   - Rode o script com a escolha: `NUTSHELL_BRANCH=<nome> bash scripts/dev-wake.sh` · o script troca ou cria a branch (nome sem prefixo assume `feat/`) e só então faz o merge de `origin/main`.
   - Se o usuário quer seguir na branch atual, rode o script normal (sem TTY ele já segue na atual).
   - Detalhes do seletor: `.nutshell/conventions/slash-commands.md`.
2. **Rode o script**: `bash scripts/dev-wake.sh` em foreground.
3. **Se exit code = 0**: tudo subiu, reporta o output do script ao usuário em texto curto (incluindo em qual branch a sessão subiu) e encerra.
4. **Se exit code != 0**: aciona o modo recovery abaixo.

### Exit codes do script

- `0` · ok, tudo subiu
- `10` · ambiente não-dev detectado (NODE_ENV=production ou CI=true) · NÃO recover, só reporta
- `11` · `.npmrc` faltando · sugerir `npm run setup` (não roda direto pq abre browser)
- `12` · `npm install` falhou · provavelmente token expirado, sugerir `npm run setup` de novo
- `13` · Nutshell não subiu em 30s · ler `/tmp/nutshell-dev.log` e diagnosticar
- `14` · sml-ui deps falharam · ler stderr e diagnosticar
- outro · imprevisto, ler logs e diagnosticar

### Garantias do primeiro run

O script já cobre o ciclo completo de bootstrap, então no primeiro run faça questão de seguir o fluxo até o fim antes de propor workaround manual:

- Se faltar `.npmrc` · script pergunta antes de rodar `npm run setup` (abre browser pra `gh auth login`).
- Se `../sml-ui` não existe · script pergunta antes de fazer `git clone git@github.com:Smartleader/sml-ui.git ../sml-ui` · garanta que SSH do GitHub está ok antes de aceitar.
- Se NutBook (porta 6006) não subir em 90s · sessão Nutshell continua, mas reporte ao usuário e investigue `/tmp/showcase-dev.log`.

## Recovery (só em caso de erro)

Quando o script sair com erro, faça:

1. Leia o último log relevante (`/tmp/nutshell-dev.log` ou `/tmp/showcase-dev.log`).
2. Identifique a causa raiz (cite a linha do log).
3. Aplique fix · rerun do script ou intervenção manual mínima.
4. Reporte em 2-3 linhas curtas.

Sem em dash · use `·`, `:`, `,` ou `.` (invariante do CLAUDE.md).
