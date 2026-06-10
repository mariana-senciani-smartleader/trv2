---
title: Sincronizando componentes Nutshell ↔ @smartleader/ui
updated: 2026-05-04
author: Allan Mineiro
tags: [conventions, packages, design-system, migration]
related: [./sml-ui-consumer.md, ../components/]
---

# Sincronizando componentes Nutshell ↔ `@smartleader/ui`

Este doc é a referência canônica de **como um componente novo nasce no Nutshell e termina sendo consumido via `@smartleader/ui`**. Política central: **Nutshell empurra · pacote recebe.** Designer/dev cria no Nutshell normalmente · um humano (Allan ou tech lead) faz a promoção pro pacote quando estabilizar.

## Estado atual · 2026-04-28

A migração inicial do shell terminou. **Tudo que era reutilizável foi pro `@smartleader/ui`.**

No pacote: `TopMenu`, `SideMenu` (+ Classic/Modern), `AppShell`, `AvatarDropdown`, `AccountSwitchModal`, `AccountTransitionOverlay`, `PreferencesModal`, `NewsPop`, `SubHeader`, `ContentContainer`, `ModuleHeader`, `SmartAppCard`, `EmptyState`, `SegmentedControl`, `charts`. Tokens em `@smartleader/ui-tokens`.

No Nutshell sobrou só:
- `src/components/devmode/` · DevFloatingBar, WhiteboardWelcomeModal, ComponentExplorer · **dev-only, nunca migra**
- `src/components/layout/AppShellConnector.tsx` · pluga hooks/contexts do Nutshell nos componentes do pacote (puramente cola, não tem visual próprio)
- `src/components/layout/ProfileSwitchModal.tsx` · usado pelo DevFloatingBar (dev-only)

Componente novo que nasce daqui pra frente segue o fluxo das 3 fases abaixo.

## TL;DR · 3 fases

```
Fase 1 · Criação local       Fase 2 · Promoção            Fase 3 · Cleanup Nutshell
(Bruno + Nutshell)           (Allan + sml-ui)             (Allan + Nutshell)
        ↓                            ↓                            ↓
  Componente nasce             Refatora pra puramente      Troca import local pelo
  em src/components/X/         apresentacional, cria       pacote, deleta cópia local.
  Acoplado, com Context        story, changeset, PR.
  e hooks · sem cerimônia.     Release publica em GH
                               Packages.
```

## Fase 1 · Criação local no Nutshell

**Quem:** designer ou dev (Bruno, etc · ninguém precisa entender o pacote).

**Onde:** `smartleader-nutshell/src/components/<Categoria>/<X>/`.

**Como:**
- Cria o componente normal · TSX + CSS Module + index
- Usa Context, hooks, dados internos · acoplado ao Nutshell **é OK e esperado nesta fase**
- Itera, valida visualmente em telas reais
- **Fica aqui o tempo que precisar** · dias, semanas, até estabilizar

**Não precisa pensar em pacote ainda.** Foco é fazer funcionar e ficar bonito no app.

### Critério pra avançar pra Fase 2

Componente vira candidato a virar parte do DS quando:

- Visual estável há ~2 semanas (sem mudanças significativas)
- Outras telas ou módulos podem se beneficiar
- Decisão consciente do tech lead · "esse vira parte do design system"

### Componentes que NUNCA viram pacote (dev-only)

Esses ficam SEMPRE só no Nutshell · não promove jamais:

- `DevFloatingBar` · ferramenta de dev
- `WhiteboardWelcomeModal` · onboarding interno do Nutshell
- ~~Component Showcase~~ · saiu do Nutshell em 2026-04-28 · vive agora como **NutBook** em `sml-ui/apps/nutbook` (renomeado de `apps/showcase` em 2026-04-30) como app standalone na porta 6006. Acesso via Sparkles no DevFloatingBar (link pra `http://localhost:6006/`).
- `ProfileSwitchModal` · troca de role · ferramenta do time de design

Quem mexe nesses, mantém local. Não tem promoção.

## Fase 2 · Promoção pro pacote (Allan)

Quem faz: Allan (ou tech lead designado). Bruno **não precisa entender essa fase** · ele só usa Nutshell.

### Setup

```bash
cd ../sml-ui
git checkout main && git pull
git checkout -b feat/promote-<X>
```

### Passos

1. **Cria a estrutura no pacote:**
   ```bash
   mkdir -p packages/components/src/<X>/stories
   ```

2. **Copia + refatora o `.tsx`:**
   - Copia o conteúdo de `Nutshell/src/components/.../<X>.tsx` pra `packages/components/src/<X>/<X>.tsx`
   - **Refactor pra puramente apresentacional:**
     - Tudo que era `useFooContext()` ou `useFoo()` vira **prop** (`props.foo` ou `props.onFoo()`)
     - Tudo que era hardcoded (URLs de assets, copy específico) vira prop com default razoável
     - Componentes filhos que dependem de Context Nutshell viram prop slots (`childrenSlot`, `headerSlot`)
   - Mantém CSS Module igual (CSS Modules são portáveis)

3. **Cria `index.ts`:**
   ```ts
   export { X, default } from "./X.js";
   export type { XProps } from "./X.js";
   ```

4. **Cria a story:**
   ```bash
   touch packages/components/src/<X>/stories/<X>.stories.tsx
   ```
   - Cobre os principais variants
   - Pelo menos 1 `Default` story
   - Dark/light mode toggle pegando automaticamente via decorator do preview

5. **Adiciona ao barrel:**
   - Edita `packages/components/src/index.ts`
   - Adiciona `export * from "./<X>/index.js";`

6. **Adiciona changeset:**
   ```bash
   pnpm changeset
   ```
   - Marca os pacotes que mudaram (geralmente `@smartleader/ui` minor)
   - Escreve resumo claro · vai pro CHANGELOG

7. **Valida visual no Component Showcase (sml-ui):**
   - Adiciona entry no manifest em `apps/nutbook/src/manifest/<group>.tsx`
   - Roda `pnpm showcase` na raiz do sml-ui · abre `http://localhost:6006/`
   - Navega pro componente · testa exemplos, props table, code copy
   - Testa dark/light toggle no canvas
   - Compara com produção (lado a lado)

8. **Commit + push + PR:**
   ```bash
   git add . && git commit -m "feat(components): add <X>"
   git push -u origin feat/promote-<X>
   ```
   - Abre PR no GitHub Smartleader/sml-ui
   - Spotlight no review · API de props limpa? Variants cobertos?

9. **Merge no main:**
   - Workflow `release.yml` abre PR `chore(release): version packages`
   - Mergeia esse PR também
   - Workflow publica `@smartleader/ui@0.X.0` em GH Packages

## Fase 3 · Cleanup no Nutshell

Depois do release, vamos consumir do pacote e deletar a cópia local.

**Quem:** Allan (geralmente). Bruno só re-pull pra pegar.

### Setup

```bash
cd smartleader-nutshell
git checkout main && git pull
git checkout -b refactor/use-pkg-<X>
```

### Passos

1. **Atualiza versão do pacote:**

   - Modo yalc (com sml-ui ao lado):
     ```bash
     npm run setup    # re-aplica yalc com a nova versão local
     ```
   - Modo GH Packages:
     ```bash
     npm install @smartleader/ui@latest
     ```

2. **Troca imports** em todos os arquivos que usavam o local:
   ```bash
   # Procura todos os imports
   grep -rn "from.*components.*<X>" src --include="*.tsx" --include="*.ts"

   # Substitui (exemplo · ajusta padrão de path)
   find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec \
     sed -i 's|from .*../components/.*<X>.*|from "@smartleader/ui"|g' {} \;
   ```

   Cuidado:
   - Se era `import X from "..."` (default) e o pacote exporta named, ajusta pra `import { X } from "@smartleader/ui"`
   - Se outro componente local importava algo de `<X>/types`, refatora pra usar do pacote

3. **Deleta a cópia local:**
   ```bash
   rm -rf src/components/<Categoria>/<X>/
   # ou se for arquivo solto:
   rm src/components/<Categoria>/<X>.tsx src/components/<Categoria>/<X>.module.css
   ```

4. **Valida:**
   ```bash
   npm run build       # tsc deve passar
   npm run lint        # zero warnings
   npm run dev         # abre, testa as telas que usavam <X>
   ```

5. **Visual check** · todas as telas que usam `<X>` renderizam IGUAL?
   - Se NÃO bate · volta na Fase 2, ajusta o pacote, sobe nova versão · NÃO PR esse cleanup ainda

6. **Se yalc, limpa antes de commitar:**
   ```bash
   npm run setup:clean    # restaura ^X.Y.Z no package.json
   ```

7. **Commit + push + PR:**
   ```bash
   git add .
   git commit -m "refactor: import <X> from @smartleader/ui · drop local copy"
   git push -u origin refactor/use-pkg-<X>
   ```
   - Abre PR
   - Reviewer confere `package.json` está em semver (sem `file:.yalc/`)
   - Merge

## Guardrail · pre-commit hook

Existe um hook em `scripts/git-hooks/pre-commit` que **bloqueia commit** se `package.json` ou `package-lock.json` staged contém `file:.yalc/`. Instalado automaticamente por `npm run setup` via `scripts/install-git-hooks.cjs` · idempotente, pode rodar manual também:

```bash
node scripts/install-git-hooks.cjs
```

Quando dispara, mostra mensagem orientando `npm run setup:clean && npm install`. Bypass com `git commit --no-verify` existe mas só faz sentido em emergência · normalmente significa que esqueceu de rodar setup:clean.

Se o hook não dispara, provavelmente o symlink em `.git/hooks/pre-commit` foi sobrescrito · re-rode o installer.

## Overrides proibidos · arquivo temporário

**Política**: nenhum CSS, classe, hack ou wrapper no Nutshell que sobrescreva comportamento ou estilo de componente que vive no `@smartleader/ui`. Se o ajuste é num componente do pacote, o ajuste vai no fonte do pacote. **Sem exceção.**

> **Por que** · qualquer override local cria drift visual silencioso entre o que o Nutshell mostra e o que o Showcase do `sml-ui` documenta. Em 2 semanas ninguém lembra que existe um override · em 2 meses outros consumidores do pacote (apps internos, futuros consumidores) não enxergam a mudança. CSS de componente do DS é fonte única, pacote.

### Quem tem o `sml-ui` clonado

Edita direto · `../sml-ui/packages/components/src/<X>/<X>.module.css` (assumindo clone lado-a-lado · padrão recomendado). Comita lá, sobe o build (yalc/changeset), bumpa no Nutshell. Nada toca em `src/styles/global.css` ou similar deste repo.

### Quem **não** tem o `sml-ui` clonado

Não consegue editar o pacote · mas **também não pode** fazer override local. O caminho é:

1. Cria um arquivo em `.sml-ui-pending/` descrevendo a mudança · um `.md` por unidade de mudança
2. O arquivo contém: data, caminho exato no `sml-ui` (ex: `packages/components/src/SideMenu/SideMenuModern.module.css`), o diff/snippet a aplicar, motivo
3. Comita normalmente · vai pro repo do Nutshell
4. Quando alguém com `sml-ui` clonado for trabalhar no Nutshell (Allan, tech lead), aplica todos os pendentes no pacote, build, e **deleta os arquivos correspondentes** de `.sml-ui-pending/`

### Estrutura do arquivo pendente

```markdown
---
date: 2026-04-29
target: packages/components/src/SideMenu/SideMenuModern.module.css
summary: ícone do menu expandido 16px → 18px
---

## Diff

\`\`\`diff
 .navIcon {
   ...
-  width: 16px;
-  height: 16px;
+  width: 18px;
+  height: 18px;
 }
\`\`\`

## Motivo

Designer pediu ícones mais densos no menu expandido.
```

### Anti-patterns

- ❌ Adicionar selector `[class*="..."]` no Nutshell pra sobrescrever classe do pacote (mesmo com comentário "PENDENTE migração")
- ❌ Criar wrapper local que reaplica estilos do componente do pacote
- ❌ Editar o `dist/index.css` do `node_modules/@smartleader/ui/` direto (volta ao normal no `npm install`)
- ❌ Manter `.sml-ui-pending/` por mais que ~1 sprint · se acumular, o arquivo é o sintoma · marca uma janela curta pra o tech lead aplicar tudo

## Edge cases

| Situação | Como resolver |
|---|---|
| Componente usa 4+ hooks Nutshell · refactor enorme | Aceita o trabalho · fizemos isso com `PreferencesModal` (config-driven). Vale o esforço se for componente importante |
| Componente A depende do B · ambos no Nutshell | Promove os 2 juntos no mesmo PR do sml-ui (caso linked já no Changesets) |
| Visual local muda durante review do PR sml-ui | Espera estabilizar antes de mergear · ou aceita que sml-ui é "snapshot" do Nutshell |
| Util/hook precisa ir junto (`cn`, `useHoverPopover`) | Vai pra `packages/utils/` ou `packages/components/src/hooks/` · mesmo fluxo |
| Componente tem asset (ícone, imagem) | Asset vira prop URL · consumer (Nutshell) passa o path local |
| Tipos do Context que componente expõe | Re-cria types no pacote, com nomes neutros (sem `Nutshell`) |

## Anti-patterns · NÃO faz

- ❌ **Promover sem refactor** · pacote não pode usar Context do Nutshell · esse é o pulo do gato
- ❌ **Promover componente instável** · vai pedir bump na semana seguinte, churn
- ❌ **Manter cópia no Nutshell DEPOIS de promovido** · drift visual garantido em 2 semanas
- ❌ **Designer mexer direto no sml-ui** · ele vive no Nutshell. Promoção é o nosso (Allan ou tech lead) trabalho
- ❌ **Mergear PR de Fase 3 sem visual check** · regressão silenciosa · sempre `npm run dev` antes

## Onde está cada coisa

- `Nutshell/src/components/` · onde nascem todos os componentes
- `Nutshell/src/components/devmode/` · dev-only · NUNCA migra
- `sml-ui/packages/components/src/` · onde vivem os promovidos (`Components/` no Storybook)
- `sml-ui/packages/components/src/legacy/` · histórico de componentes Migrados do antigo smartleader-ui (Fase 6) · awaiting Figma de-para review (`Legacy/` no Storybook)

## Comandos úteis

```bash
# No Nutshell · ver quais imports ainda apontam pro local
grep -rn "from.*components/layout" src --include="*.tsx" | grep -v node_modules

# No Nutshell · listar componentes locais (candidatos a migrar)
ls src/components/layout src/components/devmode

# No sml-ui · listar componentes promovidos
ls packages/components/src | grep -v "^legacy$\|^hooks$\|^index"

# No sml-ui · disparar release manualmente (se PR auto não foi)
pnpm changeset version
git commit -am "chore(release): version packages"
git push
```

## ⚠ Pegadinha · CSS Module hash regenerado em cada build · cache do Vite

Quando você modifica um `.module.css` no `sml-ui/packages/components/src/` e roda `pnpm build` + `yalc push`, o **hash do CSS Module muda** a cada build:

| Build | Hash do `.navFooter` |
|---|---|
| Antes | `_navFooter_pkfqg_345` |
| Depois | `_navFooter_qez1t_348` |

O CSS novo vai pro `node_modules/@smartleader/ui/dist/index.css` (via yalc), mas o **bundle do Vite no projeto consumer** (em `node_modules/.vite/deps/`) ainda tem o JS pré-bundlado com referências aos hashes antigos. Resultado · `<div className={styles.navFooter}>` no runtime resolve pra `_pkfqg_345`, que não existe mais no CSS · **componente fica sem estilo, parece quebrado**.

### Receita correta depois de cada `pnpm build` + `yalc push`:

```bash
# No projeto consumer (Nutshell, etc.)
rm -rf node_modules/.vite
npm run nutshell:bye  # ou equivalente
npm run nutshell:wake
```

O `rm -rf node_modules/.vite` força o Vite a re-bundlar `@smartleader/ui` do zero, pegando os hashes atuais do CSS. Hard refresh do browser sozinho NÃO resolve · o problema está no bundle do Vite, não no browser.

### Sintomas que indicam esse bug

- SideMenu (ou qualquer componente do `@smartleader/ui` que você acabou de modificar) aparece **com items como texto plano**, sem layout, sem cards · todas as classes do CSS Module "sumiram"
- Inspecionando o DOM, as classes têm hash antigo (`_pkfqg_345`)
- Inspecionando o CSS carregado (`index.css`), as classes têm hash NOVO (`_qez1t_348`)
- DevTools mostra que as regras CSS existem mas não casam com nada no DOM

### Por que acontece

Vite faz "pre-bundling" de dependências do `node_modules` em chunks separados (em `node_modules/.vite/deps/`) pra acelerar dev server. Esse cache **não é invalidado automaticamente** quando o pacote muda via yalc · só quando há mudança em `package.json` ou flag `--force`. Como o CSS Module gera hashes diferentes a cada build, o JS bundlado com hash velho não casa com o CSS novo.

### Alternativas

- `npx vite --force` em vez do `rm -rf node_modules/.vite` · re-bundla todas as deps. Mais radical, leva mais tempo.
- Configurar `vite.config.ts` com `optimizeDeps.exclude: ['@smartleader/ui']` durante desenvolvimento heavy do pacote · evita o pre-bundling mas impacta perf em geral.

### TL;DR

**Depois de `pnpm build` + `yalc push` no sml-ui → SEMPRE `rm -rf node_modules/.vite` + `nutshell:bye && nutshell:wake` no consumer**. Anote isso no muscle memory · economiza dezenas de minutos de debug por sessão. Descoberto em 2026-05-16 durante refino do SideMenu footer (gap=0 + padding-bottom no .navItemWrapper).
