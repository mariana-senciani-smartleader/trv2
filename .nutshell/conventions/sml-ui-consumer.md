---
title: Consumindo @smartleader/ui no Nutshell
updated: 2026-06-17
author: Allan Mineiro
tags: [conventions, packages, gh-packages, yalc, auth, pnpm, corepack]
related: [./contexts.md, ../architecture/]
---

# Consumindo `@smartleader/ui` no Nutshell

O Nutshell consome 2 pacotes do design system Smartleader:

- `@smartleader/ui` · componentes React
- `@smartleader/ui-tokens` · CSS custom properties + tipos

São **privados** · só membros do org Smartleader conseguem baixar do GitHub Packages.

## Imports obrigatórios em `main.tsx`

```tsx
import './styles/global.css';            // resets do Nutshell
import '@smartleader/ui/styles.css';     // CSS Modules dos componentes do pacote
```

Sem o segundo import, os componentes (`ContentContainer`, `ModuleHeader`, etc) renderizam HTML correto mas **sem estilo** · header "quebrado", containers sem fundo. CSS Modules do pacote vivem em `dist/index.css` que é exposto como `@smartleader/ui/styles.css` · consumer importa uma vez no entry, pronto.

Tokens já são carregados via `./styles/global.css` (que faz `@import './tokens.css'`).

## 1 comando, 2 modos

```bash
npm run setup
```

O script `scripts/setup-npm-auth.cjs` **detecta automaticamente** o melhor caminho:

### Modo A · Yalc local (preferido para active dev)

**Quando:** o repo `sml-ui` está clonado ao lado em `../sml-ui` (que é o default depois de rodar `/nutshell:wake` · esse comando clona o `sml-ui` se faltar).

**O que faz:**
1. `pnpm install` no `sml-ui` (se faltarem deps)
2. `pnpm build:tokens` no `sml-ui`
3. `yalc publish` em cada package (`tokens`, `utils`, `components`)
4. `yalc add @smartleader/ui-tokens @smartleader/ui` no Nutshell
5. Remove `.npmrc` local (não é necessário em modo yalc)

**Vantagens:**
- **Zero autenticação** · sem PAT, sem `gh` CLI, sem token
- **Mudanças instantâneas** · editar componente no `sml-ui` aparece direto no Nutshell sem republish
- **Onboarding em segundos** após o `wake` ter clonado o `sml-ui`

**Atenção · package.json é reescrito**

Yalc reescreve as deps do `package.json` para `file:.yalc/...`. Esse formato funciona local mas **NÃO PODE ser commitado** (consumers que clonam o Nutshell sem ter `sml-ui` ao lado quebram).

**Antes de commitar mudanças que envolvam `package.json`**, rode:

```bash
npm run setup:clean
```

Isso roda `yalc remove --all` e restaura as versões semver (`^0.1.0`). Depois pode commitar normalmente. Se quiser voltar pro modo yalc, roda `npm run setup` de novo.

### Modo B · GitHub Packages (CI, consumers read-only)

**Quando:** `sml-ui` não está clonado ao lado.

**O que faz:**
1. Verifica que [GitHub CLI (`gh`)](https://cli.github.com) está instalado
2. Roda `gh auth login --scopes read:packages --web` · abre o browser, você clica "Authorize"
3. Pega o token via `gh auth token`
4. Escreve `.npmrc` local com o token (gitignored)

**Pré-requisito · gh CLI por plataforma:**

| Plataforma | Comando |
|---|---|
| macOS | `brew install gh` |
| Ubuntu/Debian | `sudo snap install gh --classic` |
| Windows | `winget install --id GitHub.cli` |
| Outras | https://cli.github.com |

**Quando o token expirar:** `npm install` falha com 401/403. Roda `npm run setup` de novo, browser abre, re-autoriza, refresh.

## Quando cada modo é melhor

| Cenário | Modo |
|---|---|
| Designer/dev com ambos os repos clonados (default depois do `wake`) | **A · Yalc** · zero auth, edição direta |
| CI (GitHub Actions no org Smartleader) | nenhum · usa `GITHUB_TOKEN` automático |
| CI fora do GitHub (Huawei futuro) | **B · GH Packages** com PAT de machine user |
| Consumer apenas que não quer clonar `sml-ui` | **B · GH Packages** |

## Em CI · zero setup pra consumers internos

Workflows GitHub Actions no org Smartleader autenticam automaticamente via `GITHUB_TOKEN`:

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

`GITHUB_TOKEN` é gerado por workflow run · nunca expira no sentido tradicional, zero rotação manual.

## Em produção fora do GitHub (futuro · ex: Huawei)

Quando o build de produção rodar em CI/CD que não é GitHub Actions:

1. **Machine user** (recomendado) · conta GitHub `smartleader-bot`, PAT `read:packages`, guardar como secret no Huawei. Rotação anual.
2. **Fine-grained PAT** · escopo específico do org como secret.
3. **GitHub App** · padrão enterprise, tokens curtos auto-gerados via API.

## Arquivos relacionados

- `scripts/setup-npm-auth.cjs` · script de setup com auto-detecção
- `scripts/setup-clean.cjs` · reverte yalc para semver (rodar antes de commitar)
- `.npmrc.example` · template documentando o formato manual de auth
- `.npmrc` · gerado pelo modo B · gitignored
- `.yalc/` + `yalc.lock` · gerados pelo modo A · gitignored
- `package.json` · scripts `setup` e `setup:clean`

## Troubleshoot

**`npm install` falha com `ENOENT: file:.yalc/@smartleader/ui`:**
- Modo yalc esperando os arquivos locais mas eles não existem. Soluções:
  - Roda `npm run setup` de novo (re-cria os links)
  - OU se quer modo B, roda `npm run setup:clean` + delete `../sml-ui` + roda `npm run setup`

**`npm install` falha com `401 Unauthorized` ou `403 Forbidden`:**
- Modo B com token expirado/inválido. Roda `npm run setup` de novo.

**`package.json` tem `file:.yalc/...` e quero commitar:**
- Roda `npm run setup:clean` antes do commit.

**Quero forçar modo B mesmo com `../sml-ui` ao lado:**
- Renomeia/move o `sml-ui` temporariamente, roda `npm run setup`, depois restaura.

**`pnpm install` no sml-ui falha com `This project is configured to use 9.14.2 of pnpm. Your current pnpm is vXX`:**
- Corepack resolve a versão do pnpm pelo `packageManager` do **diretório atual**, não do alvo. Rodar `pnpm install --dir ../sml-ui` de dentro do Nutshell caía no pnpm global da máquina e o corepack recusava trocar.
- Fix já aplicado em `scripts/dev-wake.sh`: o install e o run do NutBook usam `cd $SML_UI` (subshell) em vez de `--dir`, então o corepack lê o pino do sml-ui (11.7.0) e funciona.
- Manual: `cd ../sml-ui && pnpm install` (sempre rode de dentro do sml-ui, nunca com `--dir` de fora).

## Pino do pnpm no sml-ui · por que pinamos e como migrar

O `sml-ui` **pina o pnpm** no campo `packageManager` do `package.json` (hoje `pnpm@11.7.0`). O corepack respeita esse pino e o NutBook roda nele sem problema, **mesmo que sua máquina tenha outra versão global**. Isso é proposital: o pino + o `pnpm-lock.yaml` garantem que todo dev e o CI usem exatamente o mesmo pnpm · evita lockfile divergente e build "funciona só na minha máquina". **Não é dívida técnica, é reprodutibilidade.**

O `npm run nutshell:wake` mostra um aviso `ℹ` (informativo, nunca bloqueia) quando sua máquina tem um **major mais novo** que o pino · só pra você saber que existe versão nova, sem forçar nada.

**Migrar de major NÃO é trocar um número.** É um PR deliberado **dentro do sml-ui** tocando 4 lugares (senão CI e local divergem):

1. `package.json` → campo `packageManager`
2. Regenerar o `pnpm-lock.yaml` (roda `pnpm install` com a nova versão)
3. `.github/workflows/ci.yml` → `pnpm/action-setup@v4` tem `version:` **hardcoded**
4. `.github/workflows/release.yml` → idem, `version:` hardcoded

Depois: `pnpm install --frozen-lockfile` + suíte de CI completa (`build:tokens` → `lint` → `check:naming` → `typecheck` → `build` → `nutbook:build` → `test`).

### Runbook validado · bump 9.14.2 → 11.7.0 (feat/onboarding, 2026-06-17)

Feito e homologado (8/8 do CI verdes). Dois pega-ratão do pnpm 10/11 que **não estavam na auditoria** e quebraram no caminho:

- **Settings saíram do `package.json`** · o bloco `pnpm.overrides` é ignorado no pnpm 11 (`[WARN] The "pnpm" field … is no longer read`). Migrar pro `pnpm-workspace.yaml`: mover `overrides:` pra lá e apagar o bloco `pnpm` do `package.json`.
- **pnpm 10+ bloqueia postinstall de deps** por segurança (`ERR_PNPM_IGNORED_BUILDS`). O `esbuild` (usado pelo Vite) precisa rodar build · aprovar via `allowBuilds: { esbuild: true }` no `pnpm-workspace.yaml` (o pnpm scaffolda o bloco sozinho no primeiro install).
- Em ambiente sem TTY (scripts), o primeiro install pós-bump pede confirmação pra purgar `node_modules` do formato antigo · usar `--config.confirmModulesPurge=false`.
- `lockfileVersion` continuou `'9.0'` (pnpm 11 não mudou o formato) · diff de lockfile foi mínimo.

## Guardrail · sincronia de componentes (evita crash na inicialização)

**Problema**: o Nutshell consome `@smartleader/ui` via yalc (`file:.yalc`). Se um componente novo é adicionado no sml-ui mas o pacote do Nutshell não é atualizado (dist do yalc stale, ou versão publicada antiga), o `import { NovoComponente }` resolve `undefined` e a app/SIA quebra na inicialização com erro críptico.

**Guardrail** (`scripts/check-sml-ui-exports.mjs` · `npm run check:sml-ui`):
- Lê os exports de runtime de `node_modules/@smartleader/ui/dist/index.js` (símlink do `.yalc` no modo local · pacote publicado no modo registry · vale nos 2 modos).
- Varre `src/**/*.{ts,tsx}` e coleta todo **import de valor** de `@smartleader/ui` (ignora `import type` · tipos são pegos pelo tsc, não causam crash de init).
- Falha (exit 1) com mensagem acionável se algum import não existe no pacote instalado.
- Roda automático em **`predev`** e **`prebuild`** · então `npm run dev` / `npm run build` / `nutshell:wake` falham cedo, antes do erro de inicialização.

**Quando o guardrail acusar**: o sml-ui foi atualizado e o Nutshell ficou pra trás.
- Modo local (`../sml-ui`): `npm run sml-ui:push` (rebuild + yalc push + restart do Vite). Ou o ciclo manual: `pnpm --dir ../sml-ui build:components` → `rsync -a --delete ../sml-ui/packages/components/dist/ .yalc/@smartleader/ui/dist/` → limpar `.vite`.
- Modo publicado: bumpar a versão de `@smartleader/ui` (changeset → publish) e instalar a versão que já tem o componente.

> Regra geral (invariante 14 do CLAUDE.md): **componente novo do DS usado no Nutshell ⇒ sincronizar o pacote na mesma leva**.

### Versão stale no deploy (relato do Lucas, 2026-06-26)

Sintoma: bumpar `@smartleader/ui` no `package.json` mas o `node_modules` continuar com a versão velha (o npm cacheia o pacote e não re-baixa só com `npm install`). Resultado: componente novo some → crash de init. O Lucas teve que **deletar o `sml-ui`** pra forçar o download da versão nova.

O guardrail (`check-sml-ui-exports.mjs`) agora também compara a versão **requerida** (`package.json`) com a **instalada** (`node_modules/@smartleader/ui/package.json`) e falha se a instalada não satisfaz o range (modo registry · `^x.y.z`/`~x.y.z`/exato). No modo yalc (`file:.yalc`) essa parte é pulada (não há semver).

**Fix quando acusar versão stale:**
```bash
rm -rf node_modules/@smartleader/ui && npm install   # local
npm ci                                                # deploy / CI (install limpo)
```

**Deploy**: como o guardrail roda em `prebuild`, qualquer deploy que use `npm run build` (Vercel/CI/etc) executa o check antes do build · se a versão/componentes estiverem fora de sync, o build **falha cedo** com mensagem acionável em vez de subir quebrado. Garantir que o pipeline de deploy use `npm run build` (não `vite build` direto, que pularia o `prebuild`). Um gate de CI dedicado (GitHub Actions rodando `npm ci && npm run build`) precisa do token do GitHub Packages como secret do repo.

## Peer dependencies · por que o install já exigiu `--legacy-peer-deps` (2026-08-17)

Durante meses o `npm install` do Nutshell só passava com `--legacy-peer-deps`, e o
`npm run nutshell:wake` (que instala sem a flag) quebrava com uma mensagem que culpava o
token. A flag não estava documentada em lugar nenhum · vivia num campo `comment:tiptap` do
`package.json` e na memória de quem já tinha apanhado.

**Causa** · o `@smartleader/ui` declarava os `@tiptap/*` misturando pin exato (`3.27.0` pra
`core`, `extension-drag-handle`, `-drag-handle-react`, `-node-range`) com range aberto (`^3`
pro resto). Todo pacote Tiptap v3 declara peer de `core`/`pm` em **versão exata casada**,
então os `^3` resolviam pro latest e exigiam um `core` que o pin proibia. Somava-se a isso o
`extension-drag-handle` exigir `extension-collaboration` e `@tiptap/y-tiptap` como peers
**obrigatórios** sem ninguém declarar · com `--legacy-peer-deps` o npm não instala peers, e o
Nutshell era obrigado a declarar na raiz 4 pacotes que não importava em lugar nenhum.

O monorepo nunca sentiu nada disso: tem `auto-install-peers=true` no `.npmrc` e um
`pnpm-lock.yaml` que congelava tudo numa versão. **Só o consumidor sangrava.**

**Regras que ficam:**

1. **Versão única por família.** Dependência que declara peers casados (Tiptap, ProseMirror,
   Yjs) vai no `package.json` do `sml-ui` **numa versão exata só** · nunca misturar `^3` com
   pin. Bumpar em bloco (o grupo `tiptap` do `.github/dependabot.yml` existe pra isso · foi um
   bump solto do Dependabot, PR #61, que quebrou a uniformidade da última vez).
2. **Peer obrigatório de dep transitiva se declara no pacote**, não no app. Se o
   `extension-drag-handle` exige `extension-collaboration`, quem declara é o `sml-ui` · assim o
   npm do consumidor instala sozinho e o app não precisa saber que a dep existe.
3. **Componente que existe no `@smartleader/ui` não ganha cópia local.** Um diretório
   `ui-local/` serve **só pro que o DS não tem**. Cópia local de componente do DS duplica a
   árvore de deps, congela no tempo e faz a app rodar duas versões diferentes do mesmo
   componente · foi exatamente o que aconteceu com o `SiaTextEditor` numa branch de feature
   (um módulo consumia a do pacote, outro a cópia local, atrasada). Se o pacote instalado
   ainda não exporta o componente, o caminho é **bumpar o pacote**, não copiar o código.
4. **`ERESOLVE` não é problema de auth.** O `dev-wake.sh` distingue os dois desde então · se
   aparecer conflito de peer, o conserto é no `package.json` de quem declarou o pin, e rodar
   `npm run setup` não resolve nada.

O único conflito de peer que **permanece** é o `@emoji-mart/react@1.1.1`, cujo peer trava em
`react ^16.8 || ^17 || ^18` e não tem release nova · coberto pelo override
`"@emoji-mart/react": { "react": "$react" }` no `package.json` do Nutshell. Não remover.
