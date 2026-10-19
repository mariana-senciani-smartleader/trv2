---
title: Desempenho · Avaliações (admin)
updated: 2026-10-09
author: claude
tags: [module, desempenho, avaliacoes, admin, sml-ui, table]
related: [./pesquisas.md, ../conventions/routing.md, ../conventions/port-handoff.md]
---

# Desempenho · Avaliações (admin)

Lista de ciclos avaliativos do admin, fiel ao Smartleader atual e montada só com
componentes do DS. Base da task [86ac49jh7](https://app.clickup.com/t/86ac49jh7)
(controle de visualização de blocos da dashboard de avaliações por perfil).

Código em `src/modules/admin/performance/`.

## Rota

`/performance/*`, resolvida em `PerformanceRoute` (`src/App.tsx`):

- **admin**: tudo abre o `PerformanceModule`, que tem `<Routes>` próprias. A aba
  ativa do cabeçalho vem da folha do menu (`tabForLeaf` em `paths.ts`); as folhas
  `ae-*` são da aba Avaliações Expressas.
- **líder e colaborador**: `/performance/evaluations` segue no fluxo de Avaliação
  Formal + PDI (`modules/collaborator/pdi`); as outras folhas, no placeholder.
- **líder** também abre `/performance/evaluations/:id/…` = a dashboard da avaliação na
  visão dele (`PerformanceModule viewer="leader"` → `EvaluationDetailView viewer`
  fixo, sem "Visualizar como"). Entrada: botão **Acompanhar** da lista "Avaliação
  Formal" (`collaborator/pdi/views/EvaluationListView.tsx`), só quando
  `relation === 'leader'`. A avaliação 7650 do mock do PDI também está no mock da
  lista do admin, pra mesma dashboard abrir pelos dois lados.
- **colaborador** não tem dashboard (como no legado) · o Acompanhar dele segue sem ação.

Dentro do módulo (admin):

| URL | Tela |
|---|---|
| `/performance/evaluations` | lista · aba de pasta Ciclo avaliativo |
| `/performance/evaluations/reports` | aba de pasta Relatórios (estático, vence o `:evaluationId`) |
| `/performance/evaluations/:id/results/overview` | **dashboard** da avaliação |
| `/performance/evaluations/:id/results/reports` · `/evaluated` · `/evaluator` | não migrado |

`?view=leader|collaborator` na dashboard = "Visualizar como" (admin é o padrão).

## O que existe

- `ModuleHeader` com as 5 abas do legado (Formulários, Avaliações, Avaliação em
  Massa, Avaliações Expressas, PDI). Só Avaliações tem tela; as outras abrem um
  `EmptyState` de "ainda não está no Nutshell".
- `SubHeader variant="tabs"` (Ciclo avaliativo / Relatórios) · o painel conectado
  faz o papel do container da tabela, sem `ContentContainer` dentro.
- `EvaluationCyclesPanel`: título + ações (Configurações, Nova Avaliação), busca,
  filtro de status (Ativas / Inativas / Todas) e `Table size="sm"` com sort em
  todas as colunas, `Toggle` com rótulo Sim/Não nas liberações, `DropdownMenu` em
  Ações e `Pagination aligned-right` de 10 linhas.
- Regras puras em `rules/evaluation-list.ts` (filtro, busca sem acento, ordenação,
  formatação de data e meta). Mock em `data/evaluations.ts` (a primeira linha vem do
  print do legado; as de teste tste, testd, testem, Com imagem e a Avaliação Andressa saíram em 14/10/2026).

## Controle de visualização da dashboard (task 86ac49jh7)

**A configuração é por avaliação** (decisão do Victor em 08/10/2026): cada ciclo
tem a sua. O botão **Configurações** fica no topo da dashboard da avaliação
(Overview, ao lado de Filtros e Apresentar) e abre o `DashboardVisibilitySheet`
(`Sheet size="lg"` do DS) direto, já no perfil que está em "Visualizar como". Só
quem pode configurar vê o botão (`canConfigureDashboard`), então o gestor não vê.
O botão Configurações da lista de ciclos ficou só visual (não abre nada).

- Estado em `OverviewTab` (`views/EvaluationDetailView.tsx`), montado com
  `key={evaluation.id}`: salvo + rascunho + aberto. Salvar grava no store por
  avaliação (`saveDashboardVisibility(evaluationId, …)`), registra o evento com
  `evaluationId` e a dashboard reflete na hora.
- **Gotcha:** dashboard e painel são irmãos e os dois trocam com o perfil · usar
  keys distintas (`dashboard-${viewer}` / `settings-${viewer}`). Com a mesma key,
  o React deixava a dashboard antiga no DOM (duas dashboards na tela).

- Estrutura copiada do painel "Configurações" do relatório consolidado do legado
  (`ng-app/components/development/review/reports/consolidated/ConsolidatedReportView.vue`):
  seletor de perfil + um cartão por bloco, com sub-itens que só aparecem com o
  bloco ligado. Visual 100% DS (`Select`, `Toggle` com `label` + `supportingText`,
  `Button`); o cartão é só borda/raio em token.
- **Conteúdo = blocos da dashboard**, não os do relatório: a lista vem da
  dashboard do legado (`ng-app/components/development/review/tabs/dashboard/DashboardTab.vue`)
  e mora em `DASHBOARD_BLOCKS` (`rules/dashboard-visibility.ts`).
- Perfis do card: **Administrador, Gestor, Colaborador** (`leader` = Gestor). Cada
  bloco tem `views` por perfil (rótulo + descrição da visão dele); perfil ausente
  = o bloco não existe na dashboard dele, então nem aparece na configuração
  (`blocksForProfile`). Recorte de dados igual ao legado: admin vê o ciclo
  inteiro, gestor vê a equipe, colaborador vê só o que é dele.

  | Bloco | Admin | Gestor | Colaborador |
  |---|---|---|---|
  | Indicadores (5 KPIs) | ciclo | equipe | dele |
  | Andamento > Avaliações do ciclo | sim | sim | sim |
  | Andamento > Ritmo do ciclo | sim | não | não |
  | Andamento > Pendências no ciclo | não | sim | sim |
  | Progresso por etapa | sim | sim | sim |
  | Progresso detalhado | sim | sim | vira "Meu progresso" |
  | Mapa de notas por avaliador (Calibração), Desligados no ciclo | sim | não | não |

- **Colaborador não chega na dashboard no legado**: na `DashboardPage.vue` a aba
  Resultados só existe pra admin e gestor (o colaborador abre em "Avaliado"). A
  visão de colaborador do catálogo vem dos ramos de código que existem no
  `DashboardTab.vue` mas são inalcançáveis · configurar o colaborador só faz
  sentido se o produto abrir a dashboard pra ele (decisão do PO).
- A tabela "Progresso por Líder" do print do card (Nota média, Percentual) é a
  versão ANTIGA · a dashboard foi redesenhada em ago-out/2026 e hoje a tabela por
  avaliador tem Unidade, Diretoria, Regional, Líder, Finalizadas e Engajamento.

- Sobreposição a alinhar: o legado já tem, por avaliação, a flag
  `hide_team_progress_table` ("Ocultar tabela Meu Progresso e da Minha Equipe"),
  que esconde o Progresso detalhado de quem não é admin. Com esta configuração,
  as duas precisam permitir · decidir com o PO se a flag migra pra cá.
- **Indicadores e Andamento do ciclo não têm chave mestre** (`itemsOnly` no
  catálogo, pedido do Victor em 08/10/2026): o admin escolhe peça a peça o que
  aparece, e os sub-itens ficam sempre à vista no painel. O bloco sai da dashboard
  só quando todos os itens estão desligados. Difere do legado (chave mestre que
  recolhe os sub-itens) de propósito.
- Regras puras: ausente = visível (padrão de hoje, todo mundo vê tudo);
  sub-item visível só com o bloco pai visível (`isBlockVisible`); Salvar só
  habilita quando a dashboard de algum perfil muda (`changedProfiles`); só admin
  configura (`canConfigureDashboard`, cenário 3).
- Rascunho dos três perfis é recriado do salvo a cada abertura (no clique, sem
  effect) e sobrevive à troca de perfil no seletor; Cancelar/X/Esc descarta. O `Sheet` fica
  montado pra manter a animação · remontar com `key` abriria sem slide.
- Persistência mock em memória do módulo (`data/dashboard-visibility.ts`) e
  telemetria `performance.dashboard_visibility.saved` com perfis alterados e ids
  ocultos por perfil (`buildSavedEvent`).
- Atenção ao Gherkin do card: o cenário 1 cita "Nota Final", que é bloco do
  relatório, não da dashboard. Ajustar o cenário com o PO quando a lista fechar.

## Dashboard da avaliação (Resultados > Overview)

Fiel ao `DashboardTab.vue` atual do ng-app (spec levantado em 08/10/2026), com o
cabeçalho do `DashboardPage.vue`: "Voltar para a Lista de Avaliações",
"Relatórios: {nome}", menu Resultados / Avaliado / Avaliador e abas Overview /
Relatórios. Clicar na linha da avaliação abre (`onRowClick`); o nome segue como
`Link` pra teclado e nova aba, e "Ver dashboard" no menu de ações também abre. Chaves
de liberação, menu de ações e o próprio link param a propagação (`stopRowClick`) ·
o menu é portado, mas o clique sintético sobe pela árvore do React até a linha.

- `views/EvaluationDetailView.tsx` · página + "Visualizar como" (`Select` no
  `titleTrailing` do `ModuleHeader`, valor na URL).
- `components/dashboard/EvaluationDashboard.tsx` · compõe os blocos e aplica
  `isBlockVisible(config, viewer, id)`. Bloco oculto não renderiza: a grade de KPIs
  é `auto-fit` (os cartões restantes dividem a linha) e o donut só fica com 30%
  quando divide a linha com Ritmo/Pendências · sem buraco no layout (DoD).
- Blocos: `KpiCards` (5 indicadores com popover de cálculo), `CycleStatusDonut`
  (SVG, legenda leva ao Progresso detalhado filtrado), `CyclePaceCard` (admin),
  `PendingActionsCard` (gestor: Minhas / Minha equipe · colaborador: Minhas),
  `StepProgressCard`, `DetailedProgressCard` (Agrupar por e Lembrar pendentes só
  admin), `CalibrationMapCard` e `TerminatedCard` (admin).
- Regras puras em `rules/dashboard.ts`: `honestPercent` (100 só completo, 0 só
  vazio), ritmo/dias restantes inclusivos, recorte por perfil
  (`evaluatorsInScope`), agrupamento por dimensão, faixa do mapa de notas (±10pp).
- Mock único em `data/dashboard.ts` pra qualquer avaliação · gestora = Marina
  Couto (p03), colaborador = Rafael Nunes (p07).
- `HubKpis` do DS NÃO serve pros KPIs: `aria-label` fixo "Indicadores da
  universidade" e seta de navegação · cartões compostos com `Icon`/`HelpIcon`/`Tag`.
- Tokens que não existem em runtime no Nutshell: `--sl-bg-tertiary` e
  `--sl-warning-200` (vazios nos dois temas) · não usar.
- **Seletor "Todos / Minhas / Minha equipe"** no topo, só na visão do gestor (legado:
  `kpiScope`, começa em Todos). Recorta a página inteira: indicadores, donut,
  etapas (`leaderScopes` no mock) e as linhas (`evaluatorsInScope` com
  `PanelScope`). Em "Todos", Pendências e Progresso detalhado ganham o pill local
  Minhas / Minha equipe (começa em Minhas, legado `progressLocalScope`); nos
  recortes específicos o topo decide e o pill some.
- Fora: filtros (botão visual), Apresentar/PDF, modais de detalhe de
  KPI/etapa/avaliador, ações das tabelas, persistir o recorte do gestor
  (o legado guarda em localStorage).

## Validação das Indicações (card 86ajjhzty)

Tela cheia (`Modal size="full"`) aberta pela coluna **Indicações** da lista (ícone
`target-04` + contagem em `Badge` azul, tooltip "Ver indicações"; a célula para a
propagação pra linha não abrir a dashboard). Estrutura do `ValidateIndicationModal.vue`
do ng-app: busca pelo avaliado, "Situação de aprovação" (Todas / Não validadas /
Validadas), menu Ações (relatórios, só visual) e um cartão por avaliado com os
indicados lado a lado. Paginação do DS, 10 avaliados por página.

**Alerta de avaliação cruzada** (HU gravada no card, épico Indicações 2.0 86a2ea639,
decisão D8: só alerta, ciclo atual): o avaliado já avalia o indicado no ciclo, por
qualquer relação (hierarquia, configuração do ciclo, carga, indicação inversa aceita)
ou por indicação inversa pendente. Selo `Badge` warning "Avaliação cruzada" no topo do
indicado, detalhe no `Tooltip` (hover e foco) + texto só pra leitor de tela. Aceitar
com cruzamento abre `AcceptConfirmModal` ("Aceitar mesmo assim"); "Aceitar todos" com
cruzamento confirma com "2 de 3 indicações têm avaliação cruzada: ...". Rejeitar não
pede confirmação. Aceite com cruzamento grava evento de log
(`performance.indication.accepted_with_cross_evaluation`, individual ou lote).

- O aviso antigo `already_is_evaluator` ("Já é avaliador", selo cinza) é o sentido
  OPOSTO: o indicado já avalia o avaliado. Quando os dois valem, UMA confirmação cita
  os dois.
- Regras em `rules/indications.ts` (cruzamento, avisos do aceite, resumo do lote,
  transições, filtro, visibilidade admin/líder, textos, eventos). Mock em
  `data/indications.ts`: um modelo de pessoas/relações/indicações copiado por
  avaliação, com um caso de cada cenário da HU (ver o cabeçalho do arquivo).
- Indicados em grade com `subgrid` (5 linhas por indicado): a linha dos selos fica
  com a altura do maior selo do cartão, então os avatares continuam alinhados.
- Ícone de Desfazer = `refresh-ccw-01` (o single vira `RotateCcw`, o ↺ do legado);
  `reverse-left` e `flip-backward` viram seta simples.
- Avatares sem foto usam o cinza padrão do `Avatar` (o legado pinta por nome; as
  cores 700 viram tons claros no tema escuro e o texto branco perde contraste).
- Só visual: Notificar, Relatório de indicação, Relatório sem indicações. Fora:
  período de validação, limite de indicações por avaliador, visão do líder.

## Diferenças do print que são do DS (não ajustar localmente)

- Toggle azul (brand) em vez do verde do legado.
- Menu de ações com reticências horizontais (trigger padrão do `DropdownMenu`).
- Ícone de sort e alturas de linha/cabeçalho da `Table`.
- Respiro do painel do `SubHeader` = 24px (o legado usa 32px).

## Pendente

Configurações > Geral, Nova Avaliação e os itens do menu de ações ainda são só
visuais. Falta feedback de sucesso ao salvar (o DS não tem toast).

Animação suave de abrir/fechar o menu Configurações (e todo `DropdownMenu`): fica no
DS, registrada em `.sml-ui-pending/2026-10-08-dropdown-menu-enter-exit-animation.md`.
