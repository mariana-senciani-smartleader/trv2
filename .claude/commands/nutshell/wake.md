---
description: Desperta o Nutshell · atualiza Claude, instala deps, sobe o dev server (DEV-ONLY)
---

> ⚠️ **Escopo: desenvolvimento local apenas.** Este comando serve exclusivamente para subir o ambiente de dev na máquina do desenvolvedor. Nunca execute em servidor de produção, staging, CI/CD, container de build ou qualquer host que rode `npm run build` / `npm run preview` para servir tráfego real. O `npm run dev` (Vite) é um servidor de desenvolvimento e não deve ser exposto publicamente.

**Antes de continuar, verifique:**

- Diretório atual é o repositório local do Nutshell (não um deploy remoto).
- Usuário está em máquina pessoal / dev container, não em produção.

Se detectar qualquer sinal de ambiente não-dev (ex.: variável `NODE_ENV=production`, hostname de servidor, execução dentro de pipeline CI), **aborte** e avise o usuário.

---

Você está iniciando uma sessão de desenvolvimento no projeto **Smartleader Nutshell**. Execute os passos na ordem, reportando o resultado de cada um em uma linha curta.

## 1. Atualizar o Claude Code

Rode `claude update` via Bash para garantir que a CLI está na última versão. Se já estiver atualizado, siga em frente sem alarde. Se houver atualização, reporte a nova versão.

## 2. Instalar dependências do Nutshell

### 2.1 · Verificar auth pros pacotes `@smartleader/*`

Antes do `npm install`, verifique se existe `.npmrc` na raiz do Nutshell:

```bash
test -f .npmrc && echo "ok" || echo "missing"
```

- Se `ok` · segue pro 2.2.
- Se `missing` · avise o usuário em texto curto que precisa rodar `npm run setup` antes (script abre o browser pra autenticar no GitHub via `gh auth login` e gera o `.npmrc` local). Pergunte se quer que você rode esse setup agora · se sim, rode `npm run setup` em foreground (precisa de interação no browser). Se `gh` não estiver instalado, o script já mostra instruções de install.

### 2.2 · `npm install`

Rode `npm install` na raiz do projeto. Isso cobre tanto **first setup** (clone novo) quanto sessões subsequentes (lockfile atualizado). Não pule este passo mesmo que `node_modules` exista · o install é idempotente.

> Se o install falhar com `401 Unauthorized` ou `403`, o token pode ter expirado. Rode `npm run setup` de novo · ele renova o token via `gh` e regenera o `.npmrc`.

## 3. Subir o servidor de dev do Nutshell

Rode `npm run dev` **em background** (use `run_in_background: true` no Bash). Aguarde a URL local aparecer e reporte para o usuário.

## 4. Verificar e subir o Component Showcase do sml-ui

O `sml-ui` é o pacote irmão que hospeda os componentes do `@smartleader/ui`. Desde 2026-04-28 ele tem um app standalone `apps/showcase` (Airbnb-DLS-inspired, dark mode, iframe pra fullBleed) que substituiu o Storybook. Convenção: o repo vive em `../sml-ui` (sibling do Nutshell em `/home/allansmineiro/projetos/personal/`).

O Showcase é o destino do botão Sparkles (✨) no DevFloatingBar do Nutshell · ele aponta pra `http://localhost:6006/`. Sem o Showcase rodando, esse botão abre uma aba que não conecta.

### 4.1 · Detectar se o repo existe

Verifique se `../sml-ui/package.json` existe via `test -f ../sml-ui/package.json` ou `ls ../sml-ui/package.json`.

### 4.2 · Caso exista (caminho feliz)

1. **Instalar deps**: rode `pnpm install --dir ../sml-ui` (idempotente).
2. **Subir o Showcase em background**: rode `pnpm --dir ../sml-ui showcase` com `run_in_background: true`. O script roda `pnpm build:tokens && pnpm build:components && pnpm --filter @smartleader/showcase dev` · build dos pré-requisitos rápido, depois Vite na porta 6006 (strict).
3. **Aguardar prontidão sem bloquear o turno** · faça `tail` no arquivo de output do task em background buscando o marker `Local:` (Vite imprime `➜  Local:   http://localhost:6006/` quando sobe). Use `Bash` com `run_in_background: true` ou `Monitor` · NUNCA `until ss ...` síncrono no foreground.

   ```bash
   until grep -qE "Local:.*http://localhost:6006" /tmp/.../<task-id>.output 2>/dev/null; do sleep 1; done
   ```

4. Reporte a URL `http://localhost:6006/` ao usuário · sem auto-open de browser, ele acessa quando quiser (ou via Sparkles no DevFloatingBar do Nutshell).
5. Se algum passo falhar (faltam deps Node, pnpm não instalado, build error nos tokens/components), reporte o erro em 1-2 linhas e siga · não bloqueie a sessão do Nutshell por causa do Showcase.

### 4.3 · Caso NÃO exista

Avise o usuário em texto curto:

> "Não encontrei o `sml-ui` em `../sml-ui`. O Component Showcase do design system fica nesse repo · `git@github.com:Smartleader/sml-ui.git`. Sem ele, o botão Sparkles no DevFloatingBar abre `localhost:6006` que não tem nada respondendo."

Use `AskUserQuestion` para perguntar se quer que você clone, instale deps e suba o Showcase agora. Opções:
- **Sim, clonar e configurar (Recomendado)**: roda `git clone git@github.com:Smartleader/sml-ui.git ../sml-ui` + `pnpm install --dir ../sml-ui` + `pnpm --dir ../sml-ui showcase` em background.
- **Não, sigo só com o Nutshell**: pula esta etapa.

Se o clone falhar (sem permissão SSH, repo privado bloqueado etc), reporte o erro em 1-2 linhas e siga · sessão do Nutshell continua.

## 5. Saudação final

Ao terminar, mostre um resumo enxuto:

- `Claude: <versão · atualizado/já estava ok>`
- `Deps: <Nutshell instalado · sml-ui instalado/skip/erro>`
- `Nutshell: <URL local>`
- `Showcase: <URL · OFFLINE/skip/erro>`

Encerre com uma saudação curta de boas-vindas à sessão. Sem em dash · use `·`, `:`, `,` ou `.` (invariante do CLAUDE.md).
