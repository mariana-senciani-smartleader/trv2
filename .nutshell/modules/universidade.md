---
title: Módulo Universidade Corporativa · Studio Admin
updated: 2026-07-04
author: claude
tags: [modules, universidade, treinamento, admin, studio, segmentacao]
related: [recrutamento.md, smartboarding.md, ../conventions/sml-ui-consumer.md]
---

# Universidade Corporativa · Studio Admin

Gerenciamento admin da Universidade. Mora no **hub do Studio** (`/studio`), montado pelo módulo
`universidade-corporativa` via `StudioRouter`.

## Dois pontos de montagem

- `treinamento` → `src/modules/admin/treinamento/index.tsx` · lado **aluno** (UniversityLanding).
- `universidade-corporativa` → `StudioRouter` · lado **admin** (Studio).

Nav: `src/config/navigation/admin.tsx` (módulo `universidade-corporativa`, label "Universidade").

## Herança técnica (importante)

O Studio veio de uma migração de app Next.js (`sml_uc`) · roda via shims (`lib/next-*-shim`) e o
shell (`app/studio/layout.tsx`) é **dark hardcoded em Tailwind**. É a **exceção documentada** à
invariante #2 (sem Tailwind). Telas novas do Studio devem ser **só DS** (`@smartleader/ui` +
tokens), e pra casar com o shell dark elas ficam dentro de um wrapper **`data-theme="dark"`** (os
tokens `--sl-*` do DS são scopados por `[data-theme="dark"]`, então cascateiam pra qualquer subtree).

## Tab bar do hub

`app/studio/page.tsx` · DS `Tabs` com duas abas:

- **Visão geral** (`academia`) · overview (`HubKpis` + `UniversityCard` + templates). Não lista mais academias.
- **Academias** (`academias`) · gerenciamento (lista + CRUD + entrar na academia).

As antigas abas de hub **"Conteúdos" e "Pessoas" foram defasadas** · esses conceitos pertencem à
hierarquia **dentro** de cada academia (atrelar conteúdos + segmentar público no Detalhe). O
`PeopleTab` segue vivo só em `/studio/access` (Acesso & Permissões).

## Aba Academias

`components/studio/academies/`:

- `AcademiesManager.tsx` · lista em DS `Table<AcademyDraft>` (Nome, Status via `Tag`, nº Conteúdos,
  Público, Atualizada, kebab `DropdownMenu`). Criar/Excluir via `Modal`. Reusa o CRUD de
  `lib/studio/studio-persistence.ts` (`getAcademies`/`createAcademy`/`deleteAcademy`/`duplicateAcademy`).
  Abrir uma academia (linha, kebab "Personalizar" ou logo após criar) **navega direto pra rota
  unificada** `router.push('/studio/academy/:id')`.
- Os 3 painéis de config (`AcademyPersonalizePanel`/`AcademyContentsPanel`/`AcademySegmentationPanel`)
  **não moram mais num detalhe in-hub** · foram embutidos como collapses no `StudioSetupPanel` da tela
  unificada (ver "Tela unificada da academia" abaixo). O antigo `AcademyDetail.tsx` (in-hub,
  `UnderlineTabs`) foi **aposentado/deletado**; `academy-detail.module.css` fica (os 3 painéis ainda
  usam suas classes `.field/.grid/.segHeader/.count/.kebab`).
  - **Personalizar** (`AcademyPersonalizePanel`) · nome/descrição/status/thumbnail. CTA "Abrir editor
    visual" virou opcional (`onOpenCanvas?`) e some na tela unificada (o preview já está ao lado).
  - **Conteúdos** (`AcademyContentsPanel`) · DS `Table` escopada · atrelar/desatrelar + visibilidade.
    Persiste em `PageConfig.academyContents` (deriva de `getConteudos(id)` na 1ª abertura).
  - **Segmentação** (`AcademySegmentationPanel`) · Smart Filter · define QUEM vê.

## Modelo (aditivo, backward-compatible) · `lib/studio/studio-types.ts`

- `AcademyDraft.audience?: AcademyAudience` · `undefined` = todos (retrocompatível).
- `AcademyAudience` · `{ mode: 'all' | 'segmented', filters: Partial<Record<SegmentDimension, string[]>> }`.
  AND entre dimensões, OR dentro da dimensão.
- `AcademyDraft.description?` e `PageConfig.academyContents?: AcademyContentLink[]`.
- Helpers em `lib/studio/academy-audience.ts` · `isEligible`, `countEligible`, `audienceSummary`, `DEFAULT_AUDIENCE`.

## Segmentação · Smart Filter organizacional (compartilhado)

Dimensões e catálogo vivem em **`src/data/orgSegmentation.ts`** (fonte única · extraído do
Recrutamento, que agora re-exporta de lá · `mockColaboradores.ts` + `facilitadores-types.ts`). 11
dimensões (Hierarquia, Líderes, Cargos, Nível de cargo, Áreas, Unidades, Regionais, Diretorias,
Células, Turnos, Tempo de casa) + `MOCK_COLABORADORES` (150). O Studio importa via re-export local
`lib/studio/segmentation.ts` (alias `@`). A aba compõe DS `SegmentedControl` (Todos↔Segmentado) +
`MultiSelect` por dimensão, e mostra contagem de elegíveis.

## Catálogo canônico · Conteúdo / Categoria / Trilha

Fonte **única** em `lib/studio/catalog.ts`. Unifica os 3 modelos que antes eram desconexos
(`studio-conteudos-data` admin, `content-data` learner, `academyCategories`).

- **Modelo conteúdo-centrado**: `Content` (superset do `VideoContent` + `categoryIds: string[]` +
  campos admin `type/contentKind/contentUrl/duration/enrolled/visible`). O conteúdo **carrega** suas
  categorias (N:N). Membership em academia **não** vive no conteúdo · segue como `AcademyContentLink[]`.
- **Category** `{ id, name, description }` · catálogo canônico (6 ids: lideranca/governanca/comercial/
  comunicacao/dados/cultura · **ids/labels preservados** porque `rowOrders`/`categoryNames`/`categoryDescs`
  são keyed por `category.<id>`).
- **Trail = LearningTrail** · entidade separada com `contentIds` ordenados.
- Os 24 itens ricos continuam declarados em `content-data.ts`; `catalog.ts` os **enriquece** (categoryIds
  via mapa de inversão + campos admin via `enrich`), sem duplicar literais. `courseCategories` agora é
  **derivado** (`deriveCourseCategories`, agrupa por `content.categoryIds`) · o `hero-section` importa daí.
- **Colisão de ids** resolvida elegendo o namespace rico (`content-data`, 24 itens); o antigo
  `MOCK_CONTEUDOS` (8 itens `c1..c8`) virou adapter `contents.map(toConteudoItem)`.
- `lib/studio/catalog-persistence.ts` · overlay localStorage (seed do catálogo) · `get/save/create/delete`
  de conteúdos e trilhas. Snapshots `contents`/`courseCategories` computados no load · edições nas telas
  globais refletem no preview **após reload**.

## Telas globais de gestão (fora das academias)

Conteúdos e Trilhas são geridos **globalmente** (conteúdo pode estar em várias categorias/academias).
Rotas standalone reusando o molde do `/studio/access` (StudioHeader + back-link + wrapper `data-theme="dark"`):

- **`/studio/conteudos`** (`ContentsManager`) · DS `Table<Content>` (Nome, Tipo, Categorias, Duração,
  Inscritos, Visível, kebab) + Modal criar/editar (atribui `categoryIds` via `MultiSelect` · é isso que
  cria os agrupadores) + excluir.
- **`/studio/trilhas`** (`TrailsManager`) · DS `Table<Trail>` + Modal com picker de `contentIds`.
- Registradas no `StudioRouter` (casos `conteudos`/`trilhas`). Nav: `uc-conteudos` (reapontado de link
  morto pra `/studio/conteudos`) + novo `uc-trilhas` → `/studio/trilhas` em `admin.tsx` + `uc-studio-routes.ts`.

## Preview honra os conteúdos atrelados (`academyContents`) · **ligado**

O preview da academia agora reflete os conteúdos atrelados na aba Conteúdos. O `AcademyCanvasEditor`
deriva `academyContentIds` de `config.academyContents` (só os `visible`) e passa como prop nova pro
`HeroSection`. Quando **definida** (academia curada), as três linhas de conteúdo do preview restringem
a esse conjunto: **Destaques** (`destacadosLideranca`), **Continue sua jornada** (`continueWatchingFiltered`)
e **Linhas por categoria** (`category-rows`, via `restrictToAttached(cat.contentIds)`). Quando `undefined`
(Universidade, learner-facing ou academia ainda não curada), o `HeroSection` mantém o **catálogo global**
(retrocompatível). Helper interno `restrictToAttached(ids)` + `attachedIdSet` (Set memoizado).

- **Fluxo confirmado (verify)**: undefined → catálogo global; atrelar → linhas caem pro conteúdo curado;
  ocultar/desatrelar tudo → `academyContents=[]` (definido-vazio) → preview de conteúdo esvazia. Distinto
  de nunca-curado (undefined → global).
- **Seções vazias**: `category-rows` já se auto-escondia (`items.length === 0 → null`); estendido a
  Destaques e Continue sua jornada, mas **só no modo curado** (`attachedIdSet` definido), pra não mudar o
  path global/learner-facing (onde essas linhas nunca ficam vazias).

**Fora de escopo (próximas levas):** seleção categoria/conteúdo **dentro** da academia com UI
conteúdo-centrada (hoje o atrelar é via MultiSelect no collapse Conteúdos); learner-facing honrar
`academyContents` (exige carregar o config persistido da academia na página real do aluno · hoje só o
preview do studio restringe).

## Dados

Tudo **mock / localStorage** (`catalog.ts`/`catalog-persistence.ts`, `studio-persistence.ts`,
`studio-access.ts`, `studio-conteudos-data.ts`, `src/data/orgSegmentation.ts`). Sem API real ainda.

## Edição em modo iniciante (Universidade + academias)

Ao editar a **Universidade** (`/studio/academy/studio-university`) **ou uma academia**
(`/studio/academy/:slug`), o **studio avançado foi suprimido** e substituído por uma config enxuta.
Ambas renderizam o componente real (`UniversityLanding` / `HeroSection`) via **seções**
(`landing-sections.ts` / `academy-sections.ts`), não blocos.

### Tela unificada da academia (config + preview num só lugar)

Rota `/studio/academy/[id]/page.tsx` · a coluna de config fica **à esquerda**, o preview ao vivo
**à direita** (ordem dos filhos no flex container invertida · antes era preview→painel). Resolve a
desconexão entre template e estrutura interna: `PageConfig.academyContents` (conteúdos atrelados) e
`PageConfig.academyContent` (seções/hero/ordem) passam a ser editados na mesma tela, com preview.

No escopo **academy**, o `StudioSetupPanel` recebe `academy: AcademyDraft` + `onPatchDraft` e
**prepende 3 collapses** (Personalizar/Conteúdos/Segmentação) antes de Template/Paleta/Ordenar ·
tudo num accordion `CollapsibleSection`. O `onPatchDraft` (definido na rota como `handlePatchDraft`)
casa com a assinatura `onPatch(Partial<AcademyDraft>)` dos painéis **sem alterá-los**: patch com
`config` → `updateConfig` (undoable, reflete no preview); metadados (nome/status/audience/thumbnail)
→ `persistAcademy(config, meta)` (debounced, não-undoable). Painel em `width: 480px`, `border-right`.

No escopo **university** o painel segue só com Template/Paleta/Ordenar (a Universidade não tem
Conteúdos/Segmentação; o nome é editado na `StudioEditorToolbar`). Colunas também invertidas.

> **Resolvido**: o preview (`HeroSection`) agora popula as linhas de conteúdo dos `academyContents`
> atrelados (via prop `academyContentIds`), não só do catálogo global · atrelar/ocultar reflete no preview.
> Detalhes na seção "Preview honra os conteúdos atrelados" abaixo.

`components/studio/studio-setup/StudioSetupPanel.tsx` (DS, `data-theme="dark"`) · painel genérico
com prop `scope: "university" | "academy"`, ao lado do preview ao vivo (`UniversityCanvasEditor` /
`AcademyCanvasEditor`, `reorderOnlyMode`). Aparência · 3 coisas:

- **Template** · DS `RadioGroup` (card) · **conjuntos separados por escopo**. University →
  `getUniversityTemplates()` (scope "university"); academy → `getAcademyTemplates()` filtrado aos que
  têm `academyContent` (scope "academy": `tpl-acad-iniciante` "Academia essencial", `tpl-acad-completa`
  "Academia completa" · distintos dos templates da Universidade). Aplicar mescla `template.config`
  (`landing`/`academyContent` + `themeId`) via `onUpdate` (in-editor, sem navegar).
- Preview da academia usa `HeroSection` em **`reorderOnlyMode`** (espelha o `reorderOnlyMode` do
  `UniversityLanding`): aplica ordem/visibilidade das seções + tema, mas **sem edição inline** (nada
  de inputs de texto/imagem, upload de fundo ou "editar ordem" das linhas · isso é o modo avançado).
- **Paleta** · DS `StudioThemePanel` (presets de `lib/theme-presets.ts`) → `config.themeId`.
- **Ordenar seções** · university → DS `LandingSectionsPanel` (reorderOnly) sobre
  `config.landing`; academy → `AcademySectionsPanel` (Tailwind local) sobre `config.academyContent`.

Ligado nos branches `isUniversity` **e** academia de `app/studio/academy/[id]/page.tsx`. O branch
do meio agora é `isAcademyPage = !isUniversity` · **toda** academia (catálogo **ou criada pelo
admin**, id `academy_<ts>`) usa o editor iniciante. O branch genérico de blocos ficou
**inalcançável** (retirado; código mantido pra evitar limpeza arriscada). Academias criadas não têm
dados de catálogo · `AcademyCanvasEditor` **sintetiza um `Academy` mínimo** do rascunho
(`fallbackName`/`fallbackThumbnail`) pra renderizar o shell da página (seções com empty states).

### Painel em collapses + zoom no preview

- **Collapses** · `StudioSetupPanel` usa DS `CollapsibleSection` nos 3 blocos (Template aberto,
  Paleta fechada, Ordenar aberto).
- **Zoom (Ajustar + stepper de 10%)** · `components/studio/canvas/ZoomablePreview.tsx` envolve o
  preview dos dois editores. **Base única = largura do device** (`viewportPx`): o preview sempre
  renderiza no tamanho do viewport e o zoom aplica `transform: scale()` (modelo tipo Figma). Dois
  modos: **Ajustar** (fit · mede container + conteúdo via ref + `ResizeObserver` e escala pra caber o
  template inteiro, nunca >100%) e **manual** (`-`/`+` de 10% em 10%, limites 20–200%, com o `%`
  clicável como atalho pra 100%). `scale`/`pct` são derivados em render; só as medições do DOM são
  stateful (respeita a invariante de não-`setState`-em-effect). Larguras em `lib/studio/viewport.ts`.
  - **Controles sempre visíveis** · a área de scroll (`.scrollArea`, `position:absolute; inset:0`)
    fica separada do container (`.viewport`), e o controle é ancorado no container (fora do scroll) ·
    não some ao rolar o conteúdo nem quando ampliado. `justify-content: safe center` evita cortar o
    começo do conteúdo quando o zoom excede a área. Botões são raw `<button>` estilizados com tokens
    (componente próprio, não override de DS) + DS `Icon` (`minus`/`plus`). Sob `data-theme="dark"`.
  - **Fix de altura** · o root de `academy/[id]/page.tsx` usava `h-screen` (100vh), mas a tela é
    montada dentro do `StudioLayout` (que começa abaixo do TopMenu do Nutshell via margin negativo),
    então 100vh estourava a janela e jogava o fundo do preview + o controle pra baixo da dobra.
    Trocado por `height: calc(100dvh - var(--sl-topmenu-height))` (casa com o `StudioLayout`).
  - **Preenchimento vertical no zoom out** · sem isso, conteúdo curto escalado virava uma caixinha
    no topo. No modo manual, o conteúdo recebe `min-height = áreaVisível / scale` (footprint escalado
    preenche a vertical) e o `flex-grow` é propagado pela cadeia (`.content` → wrapper de tema → div
    `bg-background`), porque o `min-h-full` das páginas não resolve contra altura de flex-grow sozinho.
    Assim o fundo da página (quando há tema · `bg-background` = `hsl(var(--background))`) preenche o
    frame. Aplicado só no manual (no fit o cálculo parte da altura natural · evita realimentar o fitPct).

**Templates iniciais** (`lib/studio/studio-templates.ts`):
- `tpl-univ-iniciante` (university) · seções: `hero` (busca embutida) → `academy-destaques` (flash
  cards) → `category.comercial` → `featured-trail` (slider) → `category.tech-inovacao`; resto oculto.
- `tpl-acad-iniciante` (academy) · seções: `hero` → `tabs` → `destaques` → `category-rows` →
  `trilhas-featured` → `favoritos`; `continue-watching` e `trilhas-grid` ocultos.
- Ambos `themeId: "smartleader-dark"`. Nota: não há seção de busca standalone (a busca vive no hero);
  uma linha de busca livre exigiria migrar pro sistema de blocos.

## Decisões desta fase (branch `uc-admin`)

- Só DS + tokens nas telas novas; wrapper `data-theme="dark"` pra coerência com o shell.
- Gerência da academia consolidada numa **tela unificada** (config à esquerda + preview à direita) na
  rota `/studio/academy/:id` · o detalhe in-hub (`AcademyDetail`) foi aposentado, o manager navega
  direto pra rota. Vale pra academias E Universidade (a "Visão geral" do hub segue).
- Conteúdos/Pessoas defasados do bar sem deletar `PeopleTab` (ainda serve `/studio/access`).
