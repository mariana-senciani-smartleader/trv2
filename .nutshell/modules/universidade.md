---
title: Módulo Universidade Corporativa · Studio Admin
updated: 2026-09-07
author: claude
tags: [modules, universidade, treinamento, admin, studio, segmentacao]
related: [recrutamento.md, smartboarding.md, ../conventions/sml-ui-consumer.md]
---

# Universidade Corporativa · Studio Admin

## Execução local — 07/09/2026

- Nova auditoria orientada ao protótipo em `docs/auditoria-ux-universidade-prototipo.md`: matriz atual dos 23 pedidos, caminhos de navegação, casos validados e próximos ajustes de experiência, separados de backend.
- Continuação: prévia com Visualizar como, base compartilhada de Público e acesso por versão. Pessoa/jornada preservadas na URL; biblioteca da universidade filtrada; atalhos de incluído/excluído derivados das regras reais. Não é autorização de produção.
- Públicos reutilizáveis: biblioteca local nomeada na modal de Público, recolhida inicialmente. Salvar/atualizar/remover são ações explícitas sobre a biblioteca; carregar só preenche a prévia. Aplicar copia as regras para a academia sem vínculo vivo, preservando outras academias e versões. Remover arquiva o registro; falhas de leitura/escrita preservam os dados. Regressões atuais: 42, incluindo cinco sobre públicos salvos.
- Primeiro acesso/com progresso usam contexto de demonstração isolado. Favoritos ficam em memória por pessoa/jornada, sem alterar os favoritos existentes; recarregar limpa a sessão. Cards/detalhes compartilham progresso e certificado exige conclusão na simulação. Regressões: 37. Cópia temporária validou público pendente, restrito e diferença rascunho/publicada, depois removida da listagem.
- Gestão: hub com atalhos; academias com busca/status/capas; catálogo, trilhas e acesso sem cabeçalho global duplicado e com rolagem própria.
- Onboarding de academia cria sempre rascunho, não permite ranking manual e não mostra conteúdo não vinculado. Banner/abas fixos não repetem identidade na etapa de ordem.
- Publicação: revisão das seções reais e público da academia, modal contida com foco/teclado, confirmação persistente e acesso a `/studio/preview/:id?view=published`. Prévia identifica rascunho/publicada e oferece retornos claros. Alterações posteriores à publicação ganham indicação própria, incluindo identidade.
- Regressões atualizadas: 30 verificações isoladas. A jornada de uma academia temporária foi exercitada na UI até publicação v1 e edição posterior com snapshot preservado.

- Inspetor direito inspirado no Framer: `InspectorSection` compartilha grupos nativos
  recolhíveis, ajuda progressiva e linhas rótulo/controle nas cores originais do editor.
  Cards separam contexto/voltar, apresentação, imagens e tags em grupos com divisores
  e respiro de 24 px; listas mantêm adição, ordem, remoção e restauração.
  `LinkedItemsEditor` concentra ações em menu; Escape no seletor preserva o inspetor.
  Textos precedem curadoria; identidade usa imagens compactas e paleta sob demanda.

- Zoom do canvas movido para o cabeçalho, imediatamente antes de Preview, em ambas
  as páginas. `FixedPreview` mantém estado/medição e porta os controles para um slot
  da toolbar, sem faixa duplicada. Slot `previewControls` adicionado no fonte sml-ui.
  Como o checkout irmão é anterior ao pacote instalado, só a toolbar foi compilada
  em `src/vendor/studio-editor-toolbar`; ver README e `scripts/build-studio-toolbar.mjs`.
  Após release do slot, voltar ao import do pacote e remover esse snapshot gerado.
- Painel Páginas redesenhado pela referência Framer: busca fixa no topo, título com
  ação +, Universidade como raiz recolhível e academias como páginas filhas recuadas.
  Linhas sem cards/miniaturas, ícones de casa/documento, seleção neutra e menu de ações
  no hover/foco (sempre disponível no toque). Abas em pills, sem sublinhado azul.
  A lista usa rolagem própria e mantém busca/cabeçalho visíveis.
- Gestão acessível no módulo `treinamento`: Universidade, Academias e Acesso. O shell
  global permanece na gestão; apenas edição/criação/preview usam modo imersivo.
- `academy-library.ts` é a resolução canônica de seeds e drafts; `studio-events.ts`
  invalida consumidores locais. Exclusão usa `deletedAt` e não ressuscita seeds.
- Inspetor cobre apresentação interna de conteúdo/trilha/categoria e identidade/banner.
  Conteúdos e Público são ações do cabeçalho, não formulários extensos no rail.
- `FixedPreview` tem iframe na largura real do dispositivo e Ajustar/100%, substituindo
  a descrição histórica de preview sem zoom abaixo.
- Modal compartilhada de vínculos aceita zero itens, busca/filtros e visibilidade local.
  Público mostra pessoas demo e inclusão individual; cópia sem público fica pendente.
- `UndoState<T>` inclui identidade/configuração. Versões incorporadas ao draft tornam
  publicação local atômica. `ConfiguredPageContent` compartilha preview/aluno;
  `loadPublishedAcademy` resolve snapshot, não configuração não publicada.
- Testes: `node scripts/test-university-studio.mjs` (46 verificações isoladas), lint e build.
- API, atividades de conteúdo, autorização e ranking real permanecem pendentes.
  Ver `docs/execucao-universidade-academias.md` para limites e evidências.

As descrições posteriores de módulo Universidade separado, hub imersivo, tabs antigas
e preview sem Ajustar registram o histórico anterior e são substituídas por esta seção.

## Atualização: navegação e inspetor separados

`StudioSetupPanel` agora compõe três áreas: navegação persistente à esquerda,
canvas como `children` no centro e propriedades contextuais à direita, tanto na
universidade quanto na academia. Este layout substitui o modo de edição exclusiva
no rail descrito nas notas históricas abaixo.

- Esquerda: Páginas / Componentes e acesso fixo a Configurações da página.
- Selecionar um bloco ou item não substitui a lista à esquerda; os campos existentes
  são reaproveitados no inspetor. Fechar limpa seleção e devolve foco à navegação.
- `navigationOnly` nos painéis de seções mantém o outline e o destaque da seleção.
  Mover/ocultar ficam no menu de três pontos; detalhes de categorias ficam no inspetor.
- Configurações gerais abrem separadamente à direita. Sem seleção, o painel explica
  como editar. Os estados de configuração e histórico continuam na página do editor.
- Em janelas estreitas, a navegação recolhe e o inspetor passa a sobrepor o canvas.
- Validação: build/lint, seleção de showcase/itens/promo/banner, edição com desfazer,
  ocultar com desfazer, navegação home/academia e viewport mobile de 375 px.

Gerenciamento admin da Universidade. Mora no **hub do Studio** (`/studio`), montado pelo módulo
`universidade-corporativa` via `StudioRouter`.

O módulo roda **sem SideMenu global** (`AppShellConnector` · composição TopMenu + main full-bleed
quando `activeModuleId === 'universidade-corporativa'`). Volta ao shell com sidebar nos demais módulos.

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

- **Visão geral** (`academia`) · overview (`HubKpis` + `UniversityCard`). Sem botões soltos
  de Reconfigurar/Editar acima do card. O CTA **Editar página inicial** abre popover
  (**Pelo editor** → `/studio/academy/studio-university` · **Pelo onboarding** →
  `/studio/create?mode=reconfigure`). No wizard de reconfiguração: aviso no rail + final
  **Salvar e publicar** (status published + version). Create novo (sem conteúdo) continua
  `/studio/create` → criar academia. Menu nativo no DS já está no fonte do sml-ui · Nutshell
  usa popover até sync (ver `.sml-ui-pending/2026-08-04-university-card-edit-chooser.md`).
  Sem conteúdo · botão **Criar universidade** permanece.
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
- A config da academia **não mora mais num detalhe in-hub** · o manager navega direto pra rota
  unificada. O antigo `AcademyDetail.tsx` (in-hub, `UnderlineTabs`) foi **aposentado/deletado**;
  `academy-detail.module.css` fica (o `AcademyPersonalizePanel` ainda usa suas classes
  `.field/.grid/.segHeader/.count/.kebab`).
  - **Personalizar** (`AcademyPersonalizePanel`) · nome/descrição/status/thumbnail. CTA "Abrir editor
    visual" virou opcional (`onOpenCanvas?`) e some na tela unificada (o preview já está ao lado).
  - **Biblioteca** · `ContentsCatalogModal` com abas Conteúdos e Trilhas, aberta pelo botão do
    cabeçalho do canvas. Persiste em `PageConfig.academyContents` / `academyTrails`
    (conteúdos derivam de `getConteudos(id)` na 1ª abertura).
  - **Público** (`AcademySegmentationModal`) · botão no cabeçalho + modal Attio-like
    (categorias | valores) com **Resultados: N** no footer.
  - Os painéis de rail `AcademyContentsPanel` e `AcademySegmentationPanel` foram removidos
    (ver a seção de 07/09 no fim do arquivo).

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

O `StudioSetupPanel` (esquerda, **320px**, `data-theme="dark"`):

- **Universidade** · abas **Design | Páginas** (lista de academias no `PagesPanel`).
- **Academia** · só **Design** (sem aba Páginas) · segmentação abre em modal.

- **Design · universidade** · seções **flat** (sem `CollapsibleSection`):
  Identidade (`UniversityIdentityPanel` · logo, **fundo do hero**, título/subtítulo
  com defaults preenchidos, `StudioThemePicker` flat, fonte, cantos) +
  `LandingSectionsPanel` + Funcionalidades (toggle local). Templates ficam só no
  create wizard (`/studio/create`). Clique no **nome** do item localiza o bloco e
  abre o editor exclusivo. Clique no bloco da prévia faz o mesmo (botões, links e
  chips de curadoria não entram · ver `SECTION_EDIT_IGNORE`). Hover no bloco mostra
  os chips **Editar** e **Ocultar** (`hero` é fixo: só Editar + badge Fixo).
  **Sem `Popover` aqui** · o menu flutuante ficava atrás da prévia e o clique
  parecia não fazer nada. Voltar em "Componentes da página" restaura o Design.
  Na lista, cada bloco tem **um** botão de visibilidade (`EyeOff` · "Ocultar, vai
  para a Galeria"). Não existe "excluir bloco": antes havia uma lixeira que
  chamava o mesmo `toggleVisibility` do olho.
  O bloco em edição recebe **anel de seleção** no canvas (`data-section-selected`
  + `.wrapSelected`) e mantém os chips visíveis · sem isso, rolar a prévia fazia
  perder a referência de qual bloco o painel estava editando.
  Rótulos dos campos vêm de `titleLabel`/`subtitleLabel` em `LANDING_SECTION_COPY`
  quando "Título"/"Subtítulo" descreveria errado (showcase = linha 1 / linha 2 de
  uma frase só).
- **Design · academia** · seções flat (sem collapse): **Dados** · **Conteúdos** ·
  **Segmentação** (resumo + CTA · `AcademySegmentationModal` com alcance no footer) ·
  Seções · Identidade (`StudioThemePicker`). Recebe `academy` + `onPatchDraft`.
  Mesmo modo exclusivo ao selecionar um bloco (tabs, linhas por categoria, etc.).
  Em **Linhas por categoria**, o rail gera um nest automático (`CategoryRowsRailNest`) a partir
  das categorias mocadas (`getEditableAcademyCategories`) · subir/descer persiste
  `academyContent.categoryRowOrder` (mesma chave do wizard e do `HeroSection`).
- **Páginas** (só universidade) · `PagesPanel` com `getAcademies()` (drafts reais): card
  Universidade + lista de academias (buscar, editar/navegar, duplicar, excluir,
  Nova academia → `/studio/create-academy`). Prop `currentPageId` marca a página ativa.

**Volta da navegação** · quem abre uma academia (canvas da universidade, "Editar" das
academias vinculadas, `PagesPanel`) anexa `?from=<pageId>`. O botão **Voltar** da
`StudioEditorToolbar` usa esse valor (`backTarget` em `academy/[id]/page.tsx`, sanitizado
com `/^[\w-]+$/`) e volta pra página de origem; sem `from` válido cai em `/studio` como
antes. Sem isso o ciclo "monto a home → entro numa academia → volto" despejava no hub.
A toolbar do DS não tem prop de rótulo pro botão, então o texto segue "Voltar".

Preview ao vivo (`UniversityCanvasEditor` / `AcademyCanvasEditor`) usa **`FixedPreview`**: scroll
nativo na largura do device (`viewportPx` · Desktop/Tablet/Mobile na toolbar), **sem** zoom /
"Ajustar". Canvas permanece em `reorderOnlyMode` (ordem/visibilidade; sem edição inline tipo smluc),
com **curadoria de academias nas CategoryRow**: hover **Trocar academia**, remover, drag reorder e
tile **Adicionar uma academia** no fim da linha · persiste em `landing.orderedMap`.

Cada bloco no rail abre um editor alinhado ao que existe na prévia (`LandingSectionsPanel` /
`AcademySectionsPanel` + `SectionCopyEditor`):

- **Hero (universidade)** · `landing.heroTitle` / `heroSubtitle`. Ocultar honra
  `hiddenTextKeys` (`hero.title` / `hero.subtitle`) na prévia.
- **Promo** · `promo.h2` / `promo.description` + extras (`eyebrow`, `h3`, dois benefícios).
- **Showcase** · duas linhas do título + academias em `landing.showcaseAcademyIds`.
  No canvas a curadoria é uma **barra de chips** ("Academias no showcase (n)" +
  chip por academia com `×` + `AddAcademyChip`), não uma tira de miniaturas: a tira
  antiga repetia o próprio showcase logo abaixo dele. Um `+` inline no fim do
  carrossel depende de um slot novo no `AcademyShowcase` do `@smartleader/ui`.
- **Trilha em destaque** · título/subtítulo + `landing.featuredTrailIds` (carrossel
  `FeaturedTrailCard`). Canvas persiste via `onFeaturedTrailIdsChange`.
- **Trilhas de Aprendizado** · título/subtítulo + `landing.gridTrailIds` (grid de
  `TrailCard`, default `learningTrails.slice(1)`). **Chave separada de propósito**:
  os dois blocos compartilhavam `featuredTrailIds`, então editar a lista do grid
  não mexia no grid (ele renderizava `learningTrails.slice(1)` hardcoded) e
  silenciosamente alterava o carrossel acima. Curadoria só no rail · o canvas não
  tem controle próprio aqui, pra não duplicar o editor.
- **Conteúdos em destaque** · copy + `landing.featuredContentIds` (rail e `+` no fim da fileira).
- **Linhas `category.*`** · `landing.categoryNames` / `categoryDescs` (fallback `academyCategories`)
  + **Academias vinculadas** em `orderedMap[catId]` (`LinkedAcademiesEditor`: Editar →
  `/studio/academy/{slug}`).
- **Banner (academia)** · `academyContent.hero.title` / `description` (fallback nome/descrição do
  rascunho) + textos dos botões.
- **Abas** · labels Todos / Conteúdos / Trilhas / Favoritos.
- **Linhas por categoria** · copy + nest `CategoryRowsRailNest`.

> **Resolvido**: o preview (`HeroSection`) agora popula as linhas de conteúdo dos `academyContents`
> atrelados (via prop `academyContentIds`), não só do catálogo global · atrelar/ocultar reflete no preview.
> Detalhes na seção "Preview honra os conteúdos atrelados" abaixo.

Ligado nos branches `isUniversity` **e** academia de `app/studio/academy/[id]/page.tsx`. O branch
do meio agora é `isAcademyPage = !isUniversity` · **toda** academia (catálogo **ou criada pelo
admin**, id `academy_<ts>`) usa o editor iniciante. O branch genérico de blocos ficou
**inalcançável** (retirado; código mantido pra evitar limpeza arriscada). Academias criadas não têm
dados de catálogo · `AcademyCanvasEditor` **sintetiza um `Academy` mínimo** do rascunho
(`fallbackName`/`fallbackThumbnail`) pra renderizar o shell da página (seções com empty states).

### Preview fixo + altura do editor

- **`FixedPreview`** · `components/studio/canvas/FixedPreview.tsx` envolve os dois editores.
  Largura = device da toolbar; scroll nativo. O antigo `ZoomablePreview` (Ajustar + stepper) foi
  removido.
- **Altura** · root de `academy/[id]/page.tsx` usa
  `height: calc(100dvh - var(--sl-topmenu-height))` (casa com o `StudioLayout` abaixo do TopMenu).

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

## Curadoria editorial (07/09/2026)

- Universidade é a raiz; academias são páginas filhas. Navegação à esquerda, canvas central, propriedades à direita.
- Biblioteca e destaque não são a mesma coisa: `academyContents`/`academyTrails` definem vínculos, `academyContent.featuredContentIds`/`featuredTrailIds` definem seleções editoriais ordenadas.
- Destaques não são sugestões por categoria. Sem seleção explícita não há destaque; o editor mantém um estado vazio configurável. Adicionar à seleção também vincula. Remover da seleção mantém o vínculo. Desvincular conteúdo remove referências editoriais; ocultar preserva a configuração sem exibir.
- `academy-collections.ts` centraliza normalização, vínculo atômico e resolução. `AcademyCollectionEditor` reutiliza a lista de seleção/ordenação do Studio para destaques, trilhas e categorias.
- `ConfiguredPageContent` e `AcademyCanvasEditor` passam os mesmos vínculos e seleções ao renderer. Uma academia sem vínculos não recebe implicitamente o catálogo global.
- Continue sua jornada e favoritos são pessoais, restritos à biblioteca da academia. Progresso e pessoas continuam demonstrativos, não autorização real.
- As abas são navegação, não controles de administração. O filtro redundante de escopo é opcional; o editor permite renomear, mas não deixar uma aba com rótulo invisível.
- Controles de curadoria existem só no editor. Listas curtas de destaques e a faixa do editor não duplicam itens para preencher um carrossel.

## Ordenação no painel de componentes (07/09/2026)

- `SectionsRailPanel` usa `@dnd-kit` para ordenar pela alça, com mouse, toque ou teclado (Espaço, setas e Escape). Menus de subir/descer continuam disponíveis.
- A lista mantém seções fixas no topo e não inclui a galeria no arraste. `section-order.ts` normaliza IDs e reordena apenas as posições visíveis, preservando componentes ocultos.
- O drop confirma uma única alteração via `onSectionOrderChange`, refletida no canvas e no histórico de desfazer/refazer. Cancelar não escreve na configuração. O fluxo é compartilhado entre universidade e academias.

## Fechamento dos pedidos da reunião de 31/08 (07/09/2026)

Rodada dirigida aos quatro grupos da reunião "Atualização da Universidade e Academias".
Substitui, onde houver conflito, as descrições anteriores de showcase, abas e modal de conteúdos.

### Showcase usa o sidebar do próprio DS

`AcademyShowcaseSection` voltou a passar `sidebarEyebrow={sidebarEyebrow}`. Uma tentativa
anterior desligava a lista lateral do pacote (`sidebarEyebrow={null}`) e a reimplementava
no Nutshell com um grid local de 144 px, só para conseguir pendurar um `+`. Custo medido no
preview: as demais seções começavam em x=349 e o showcase em x=513, terminando 184 px antes
da borda. Também violava a invariante 12 e perdia o ponto de marca, a seta do item ativo e
os 32 px de respiro do header. **Não desligar esse sidebar de novo**: o pacote já renderiza
`items[].sidebarLabel` (que carrega o override editável) e `goTo` já chama `onActiveChange`,
que é o mesmo callback usado para retargetar a seleção em modo curadoria.
A regressão `the academy showcase keeps the design system sidebar` guarda isso.

O `+` inline no fim da fileira de academias do showcase depende de um slot novo no pacote
(`.sml-ui-pending/2026-09-07-academy-showcase-sidebar-footer.md`). O checkout irmão
`../sml-ui` está em 0.10.0 contra 0.20.0 instalado, então não pode ser aplicado localmente.
Até subir, a curadoria fica na barra de chips abaixo do carrossel e no `LinkedAcademiesEditor`.

### Biblioteca da academia numa modal, dois escopos

`ContentsCatalogModal` virou a biblioteca da academia: abas **Conteúdos** e **Trilhas** no
mesmo dialog, cada uma com busca, filtros, checkbox, Catálogo/Selecionados e criação embutida.
Trilhas deixaram de ter picker inline próprio; `TrailsManager` aceita `selectedIds`,
`onSelectionChange`, `visibility` e `compactHeader`, no mesmo contrato do `ContentsManager`.

- Entrada única: botão **Biblioteca: N conteúdos · M trilhas** no cabeçalho do canvas
  (`StudioSetupPanel`). O wizard usa a mesma modal, abrindo na aba do escopo corrente.
- **Um Salvar, uma escrita**: a modal devolve `{ contents, trails }` por `onLibraryChange`.
  Dois callbacks separados reconstruiriam `PageConfig` a partir do mesmo `config` e o segundo
  descartaria o primeiro. Compor é `updateAcademyContentLinks(updateAcademyTrailLinks(config, trails), contents)`.
- `updateAcademyTrailLinks` espelha a regra de conteúdos: desvincular limpa `featuredTrailIds`
  e `gridTrailIds`; ocultar preserva.
- Os seletores por seção (`LinkedItemsEditor`) continuam: são curadoria editorial do bloco,
  não vínculo com a biblioteca.
- `AcademyContentsPanel` e `AcademySegmentationPanel` estavam órfãos e foram removidos.

### Textos de bloco: ocultar e restaurar

- `SectionCopyEditor` ganhou `onTitleReset`/`onSubtitleReset` e `onReset` por campo extra.
  O botão só aparece quando existe texto próprio a descartar.
- Campo vazio agora **apaga** o override na universidade também (`persistOverride` em
  `landing-sections-panel.tsx`). Antes gravava string vazia e o texto padrão ficava
  inalcançável depois da primeira edição.
- Restaurar resolve na origem certa: hero em `landing.heroTitle`, linhas por categoria em
  `categoryNames`/`categoryDescs`, banner da academia em `academyContent.hero`, resto em
  `textOverrides`.
- **Abas só renomeiam.** O `tabExtras` definia `hidden`/`onHiddenChange` que o painel
  descartava num `map`; o renderer nunca leu `tabs.*` de `hiddenTextKeys`. O código morto saiu.
  Ocultar uma aba individual exigiria prop nova no `LibraryToolbar` e deixaria botão sem rótulo.

### Terminologia e template

- O wizard dizia "Segmentação" com modos "Todos"/"Segmentado"; agora é **Público** com
  **Toda a organização** / **Público específico**, igual ao editor e ao `AcademySegmentationModal`.
- `tpl-acad-iniciante` define `conteudosLabel`, antes coberto só pelo fallback do código.

### Pendente de validação com produto

1. Lado do painel contextual: a reunião pediu à esquerda, o editor de 07/09 pôs propriedades
   à direita. Mantido à direita.
2. Ocultar aba individual (precisa de prop no `LibraryToolbar`).
3. Segmentação na aba "Páginas": a estrutura de abas mudou depois da reunião e Público já é
   ação de cabeçalho com modal.
4. `+` inline no showcase (depende do slot no `@smartleader/ui`).

Verificação: `node scripts/test-university-studio.mjs` (46 verificações), lint, build e
conferência no navegador do alinhamento do showcase, das duas abas da biblioteca com busca,
seleção e cancelamento, e da ausência de olho nos rótulos das abas.
