---
title: Handoff 2026-06-19 · release DS 0.15.0 + merge recrutamento + InternalContainer
updated: 2026-06-19
author: Allan Mineiro
tags: [handoff, release, sml-ui, recrutamento, internal-container, pnpm]
related: [../conventions/sml-ui-consumer.md, ../conventions/sml-ui-sync.md, ./2026-05-28-smartboarding.md]
---

# Handoff 2026-06-19

Sessão longa, focada em **infra + integração** (não no Smartboarding). A branch de
trabalho do dia-a-dia é `feat/onboarding` (Smartboarding), mas hoje a gente desviou
pra resolver pendências de DS, merge de PR e release. Tudo que segue está
**pushado na `main`** dos dois repos, exceto onde marcado.

## O que foi feito (DONE · na main, pushado)

### sml-ui (publicado @smartleader/ui 0.15.0)
- **InternalContainer** · novo componente Tier 1. Região de conteúdo com inset
  padrão 24px pra viver dentro de `<ContentContainer padding="none">`. Encapsula o
  respiro no DS · acaba com a gambiarra de margem negativa nas páginas.
- **ContentContainer ganhou `padding?: 'default' | 'none'`** (aditivo, não-breaking).
- **SiaTextEditor** (editor Tiptap do Victor, PR #28 do sml-ui) · trazido via
  cherry-pick (só o delta dele), creditado no CHANGELOG. PR #28 dele foi **fechado**
  (superado · ele rebaseia a branch dele na main nova).
- **Release 0.15.0** publicado no GitHub Packages · bump ÚNICO (InternalContainer +
  SiaTextEditor juntos), via o PR "version packages" (#29) do `changesets/action`.
- **Entry do InternalContainer no NutBook** (`apps/nutbook/src/manifest/layout.tsx`,
  grupo Layout) · tinha faltado (eu só tinha feito a story do Storybook, que o
  NutBook não lê · NutBook usa manifest próprio).
- Chore mergeado: vite #27.

### Nutshell (na main)
- **Merge do PR #28 (recrutamento · jornada de nova vaga, do Victor)** resolvido
  sobre a main atual. PR #28 do Nutshell = MERGED.
- **NovaVaga reescrito** pra compor `ContentContainer padding="none"` +
  `InternalContainer` · removidas TODAS as margens negativas (breadcrumb, stepper,
  tabs). A lógica do stepper foi invertida (inset positivo no expandido, zero no
  colapsado).
- **Workaround do SideMenu removido** do `AppShellConnector` · o fix de leaf
  `onSelect` já está no SideMenu 0.15.0 (evitava navegação dupla).
- **28 erros de lint do recrutamento corrigidos** (set-state-in-effect, refs,
  react-refresh) · refactor onde derivável, eslint-disable justificado nos effects
  legítimos. Em dash do JobsTable trocado por `·`.
- `@smartleader/ui` bumpado pra `^0.15.0`.
- Chore mergeado: vite #29, @types/node #21, @vitejs/plugin-react #20,
  typescript-eslint #18, eslint #17. Build + lint revalidados verdes pós-bump.

## Estado das branches (IMPORTANTE)

- `main` (os dois repos): tem TODO o trabalho acima. Pushada.
- `feat/onboarding` (os dois repos): **está 9 (Nutshell) / 7 (sml-ui) commits ATRÁS
  da main**. Tem só commits locais não-pushados:
  - Nutshell `feat/onboarding` @ 422a34e: fix do `dev-wake.sh` (corepack via cd) +
    aviso de pnpm novo. **Local, não pushado.**
  - sml-ui `feat/onboarding` @ c218875: **bump pnpm 9.14.2 → 11.7.0** (migra settings
    pro pnpm-workspace.yaml + allowBuilds esbuild). **Local, não pushado.** Decisão
    consciente de manter só na onboarding por enquanto (main segue em pnpm 9.14.2).

## Pendências em aberto (pra executar)

1. **Trazer a main pra `feat/onboarding`** (os dois repos) · onboarding está 9/7
   atrás. Era o plano do Allan ("jogar a main pra onboarding"). Vai precisar resolver:
   - **Conflito esperado no `dev-wake.sh`** (Nutshell): a main tem a versão do
     recrutamento (variantes -win); a onboarding tem o fix do corepack. Conflito de
     etapa 2, já previsto.
   - O `@smartleader/ui` na onboarding precisa ir pra `^0.15.0` (vem da main).
2. **Decidir push dos commits locais da onboarding** (wake fix + pnpm bump) · e se o
   pnpm 11 sobe pra main (hoje só na onboarding · runbook em
   `.nutshell/conventions/sml-ui-consumer.md` seção "Pino do pnpm").
3. **`.page` scroller do NovaVaga** · deixei o workaround `margin: -4xl` (era pra bugs
   do AppShell na v0.11.0 que JÁ estão corrigidos no 0.14.0+). Dá pra simplificar pro
   scroller nativo do AppShell.content, mas muda comportamento de scroll/flush ·
   precisa QA visual contra Figma (nodes 24:778, 14:6948). Adiado de propósito.
4. **QA visual fino do NovaVaga** vs Figma · o refactor builda e foi testado pelo
   Allan ("tudo certo"), mas o espaçamento (agora uniforme 24px via InternalContainer,
   antes 16/8 em alguns pontos) não foi conferido pixel a pixel.
5. **Doc do InternalContainer no `.nutshell`** · falta um doc de componente formal
   (existe NutBook entry + CHANGELOG, mas não doc .nutshell).
6. **Dependabot** · vulns pré-existentes nos dois repos (6 sml-ui, 3 Nutshell) e os
   jobs de security-update falham (deps sem patch / conflito). Manutenção separada ·
   dá pra afinar `.github/dependabot.yml`.
7. **Smartboarding (a demanda real da onboarding)** · NÃO tocada nesta sessão. Estado
   e roadmap em `.nutshell/handoffs/2026-05-28-smartboarding.md`,
   `.nutshell/modules/smartboarding.md`, `.nutshell/components/smartboarding.md`.

## Processos confirmados nesta sessão (úteis pra próxima)

- **Release sml-ui**: push main com changesets pendentes → `changesets/action` abre PR
  "version packages" (roda `changeset version` no CI · `changeset version` LOCAL falha
  porque o changelog-github precisa dos commits no GitHub) → merge do PR → CI publica.
- **Teste local com versão não publicada**: `npm run setup` (yalc-linka ../sml-ui),
  mas o setup só roda `build:tokens` · pra componente novo precisa de
  `pnpm build:components` manual no sml-ui antes. `setup:clean` ao voltar.
- **Pino pnpm**: corepack resolve pela pasta atual · sempre rodar pnpm de DENTRO do
  sml-ui (nunca `--dir` de fora).
