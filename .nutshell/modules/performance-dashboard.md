---
title: Dashboard único de Desempenho
updated: 2026-10-26
author: raphael
tags: [modules, performance, dashboard, mass-evaluation, formal-evaluation]
related: [../conventions/routing.md]
---

# Dashboard único de Desempenho

Card ClickUp `86a9rz6n9` ("Relatórios e dash de desempenho"). Branch `feat/performance-dashboard`, worktree `nutshell-wt-performance-dashboard`, porta 5193.

## Direção

Um modelo só de dashboard e relatórios de Desempenho, preenchido com os dados de cada módulo (Avaliação Formal e Avaliação em Massa). A base é o dashboard da Formal, por ser o mais completo. Blocos que dependem de dados exclusivos da Formal (etapas do workflow, grupos de avaliador, matriz) só aparecem quando o módulo tem esses dados.

## Produção hoje (levantamento de 23/10/2026)

- **Formal** (`ng-app components/development/review/`, card `86a35zcxg`): KPIs, Smart Filter, progresso por etapa e por agrupamento (endpoint por agrupamento, cache de 60s no backend), Central de Relatórios.
- **Massa** (`ng-app components/development/bulkEvaluation/admin/dashboard/`): modelo antigo. Progresso por agrupamento sem cache, Smart Filter ignorado nessa consulta, N+1 no agrupamento por líder; "Comparativo das últimas avaliações" com o filtro fora da requisição e ordem aleatória.
- Faltam nos dois: variação vs ciclo anterior (US-03), segmento vs média geral (US-06), histórico entre ciclos no dashboard (US-07/08), anonimização de grupos com menos de 3 pessoas e telemetria. Visibilidade por perfil (US-04) não está em produção, mas já existe no Nutshell (abaixo).

## O que a branch tem

- **Formal:** o dashboard que já está na `main` (`src/modules/admin/performance/`, Victor), com a configuração de visibilidade por perfil e por avaliação (card `86ac49jh7`).
- **Massa:** só o acompanhamento (Dashboard, Avaliado, Avaliador, Competências), copiado da réplica em `feat/performance-mass-evaluation` (`nutshell-wt-mass-evaluation`). A lista da aba "Avaliação em Massa" é o `MassEvaluationsPanel` do Desempenho; o acompanhamento abre em `/performance/mass-evaluation/:id/dashboard`, montado pelo `App.tsx` via `mass-evaluation/tracking.tsx`. Criar, editar e avaliar seguem só na branch da réplica.
- **Dashboard único (28/10/2026):** a aba Dashboard da Massa é o `MassDashboard` (`mass-evaluation/components/tracking/`), que renderiza o `EvaluationDashboard` da Formal alimentado pelo adaptador `mass-evaluation/rules/dashboard-data.ts` (`massDashboardData`), com Filtros e Configurações ligados. O `DashboardTab` antigo da Massa foi removido (29/10/2026), e o `DashboardPanels` e o `ProgressByPanel`, órfãos, saíram na revisão de 30/10/2026; os blocos que ainda podem entrar (resultado por grupo) estão descritos no mapa abaixo.

## Decisões do modelo (28/10/2026)

- **Unidade de contagem:** a Massa conta por avaliação, igual à Formal. Avaliação = par avaliador → avaliado. Decisão do Raphael. Na Massa o avaliador finaliza todos os pares de uma vez, então todos os pares dele finalizam na mesma data.
- **Ritmo do ciclo:** fica o formato da Formal (barras acumuladas por semana ou mês). A "Evolução da Avaliação" da Massa (linha por dia) sai.
- **Percentual médio:** média da Porcentagem final dos avaliados, que é a "Média da Empresa" (`companyAverage`) da produção da Massa. A "Média das Avaliações" e a "Média de Engajamento" não viram cartão: a primeira é outra fórmula e a segunda é o mesmo número de Avaliações finalizadas.
- **Blocos por dado do módulo:** `EvaluationDashboardData.capabilities` (tipo e regra `moduleHasBlock` em `rules/dashboard-visibility.ts`): `steps` (Progresso por etapa), `terminated` (Desligados no ciclo), `segments` (Comparativo entre segmentos), `evaluatedTab` (Aba Avaliado) e `dashboardProfiles` (quem abre a dashboard). Bloco sem o dado não aparece, nem no dashboard nem no controle de visualização (`blocksForProfile(profile, capabilities)`). A Formal declara `FORMAL_CAPABILITIES` (sem `segments`, porque o filtro segue só visual, e sem `evaluatedTab`); a Massa declara `MASS_CAPABILITIES` (sem `steps` e `terminated`, dashboard só para admin e gestor).
- **Configurações na Massa:** mesmo `DashboardVisibilitySheet` da Formal. Os perfis do seletor saem de `configurableProfiles(capabilities)`: na Massa, Administrador e Gestor com os blocos da dashboard, e o Colaborador só com a Aba Avaliado.
- **Visibilidade global + exceção (29/10/2026, decisão do Raphael, alinhada ao Discovery):** o Configurações da lista de avaliações (Formal em Avaliações > Ciclo avaliativo, Massa em Avaliação em Massa, onde a feature foi criada) edita o padrão do módulo (`GlobalVisibilitySettings`). A dashboard de cada avaliação nasce com esse padrão e o Configurações dela cria uma exceção só daquela avaliação; sem exceção, mudanças no padrão chegam na hora. Salvar igual ao padrão (ou "Restaurar padrão") desfaz a exceção, e salvar um padrão igual a uma exceção também a apaga (30/10/2026), senão ela ficava presa sem acompanhar o padrão. O painel global avisa quantas avaliações têm exceção. Admin e superadmin configuram (`canConfigureDashboard`). Persistência em `data/dashboard-visibility.ts` (`loadGlobalDashboardVisibility`, `loadDashboardVisibility(module, id)`); o evento de telemetria leva `module` e `evaluationId: null` no global.
- **Filtros na Massa:** os 8 campos da produção (`DashboardFiltersSheet`, extraído do antigo `DashboardTab`, já removido) recortam as relações antes do adaptador, então valem para todos os blocos. O `EvaluationDashboard` ganhou `onOpenFilters` e `activeFilterCount`; sem eles, o botão Filtros segue só visual, como na Formal da `main`.
- **Quem é o gestor e o colaborador:** `viewerIds` virou prop do `EvaluationDashboard` (padrão: o mock da Formal), porque cada módulo tem seu quadro de pessoas.
- **Mapa de notas na Massa:** percentual de cada par finalizado, por avaliador; a média do ciclo é a média desses pares.
- **Pendências do gestor na Massa:** um item por avaliado dele; a coluna Etapa mostra o status (Não iniciada, Em progresso, Finalizada), porque só há uma etapa.

## US-03 · indicadores com variação vs ciclo anterior (28/10/2026)

- **Cards:** os indicadores viraram duas linhas. Andamento: Total de avaliados, Avaliações finalizadas, Pendentes, Dias restantes. Resultados: Percentual médio (a "média geral" da HU), Resultado de competências e Resultado comportamental (novos, `indicators.competences` e `indicators.behaviors` no controle de visualização).
- **Taxa de engajamento** da HU é o card Avaliações finalizadas (finalizadas ÷ avaliações), não um card novo.
- **Variação:** em pp com 1 casa (`cycleVariation`), seta verde para cima e vermelha para baixo. Só nos 4 indicadores percentuais; contagens e prazo não têm. Sem ciclo anterior: "Sem ciclo anterior para comparar". Sem valor de um dos lados: "Sem resultado para comparar".
- **Ciclo anterior** (a inferência aberta da HU): a avaliação mais recente do mesmo módulo, já encerrada (concluída ou arquivada), que terminou antes do início desta (`previousCycleOf` na Massa). O nome dele fica no `title` da linha de variação.
- **Mesmo recorte:** o ciclo anterior recebe o mesmo perfil (gestor: Todos, Minhas, Minha equipe) e os mesmos filtros do atual, senão a variação compara populações diferentes.
- **Engajamento no mesmo ponto do prazo:** a variação do engajamento compara com o que o ciclo anterior tinha finalizado na mesma fração do prazo ("vs mesmo ponto do ciclo anterior"). Comparar com o final dele faria todo ciclo em andamento "cair". Se o atual já encerrou ou não tem prazo, vale o final. Os resultados comparam com os finais do anterior.
- **Competências e comportamental na Massa:** média do `entityScore` de cada competência e de cada comportamento (`UpdateCompetencySummariesJob` da produção), no recorte de avaliados.
- **Na base fictícia** o ciclo anterior da me-1 é a "Avaliação 360 Comercial" (junho), com todos finalizando nos primeiros dias, então o engajamento mostra uma queda grande. É o dado, não um erro.
- **Fora do protótipo, da HU:** cálculo da variação no backend, telemetria de visualização e de troca de segmentação.

## US-06 · comparativo do segmento vs média geral (28/10/2026)

- **Bloco novo, só do admin:** "Comparativo entre segmentos" (`segment-comparison`, `SegmentComparisonCard`), entre o Progresso detalhado e o Mapa de notas. Linhas com `ProgressBar` do DS: Segmento, Média da Empresa (referência), Média da Função, da Área, da Unidade e da Diretoria (as dimensões do PDF consolidado que existem no modelo da Massa). Cada linha mostra a diferença para a empresa em pp.
- **Segmento = o filtro aplicado.** O nome vem de `describeFilters` ("Área: Produção · Cargos: Analista, Gerente"), com a contagem de avaliados. Sem filtro, o bloco mostra um estado vazio pedindo para usar Filtros.
- **Média da Empresa sempre da avaliação inteira**, com ou sem filtro (DoD da HU). O adaptador recebe a avaliação sem filtro (`segment.full`).
- **Média de dimensão:** só quando o segmento cabe em um valor dela (ex.: todo o segmento é da área Produção), e então é a média de todos os avaliados daquele valor, não só do segmento. Quando o segmento abrange vários valores, a linha diz "O segmento abrange 9 cargos" em vez de inventar uma média.
- **Mesma conta do Percentual médio:** média da Porcentagem final de cada avaliado, com todos os avaliadores dele (como o PDF consolidado).
- **Capability `segments`:** o bloco só existe no módulo com filtro que funciona. A Massa declara `true`; a Formal `false` até o Smart Filter entrar, então o bloco não aparece nem no controle de visualização dela.
- **Fora do protótipo, da HU:** fonte unificada com o PDF consolidado no backend e o teste de regressão do PDF; telemetria da seção.

## US-07/08 · histórico entre ciclos com seletor (28/10/2026)

- **Bloco novo, admin e gestor:** "Histórico entre ciclos" (`cycle-history`, `CycleHistoryCard`), entre o Progresso detalhado e o Comparativo entre segmentos. `BarChart` do DS em barras agrupadas: um grupo por indicador (Resultado geral, Competências, Engajamento, a lista da HU) e uma barra por ciclo, do mais antigo ao atual.
- **Seletor (US-08):** `MultiSelect` do DS com os ciclos finalizados do módulo, rotulados com nome e período. Na Massa, finalizado = concluída ou arquivada (`finishedCyclesOf`), da mais recente à mais antiga.
- **Teto de 3 ciclos finalizados por comparação** (decisão de DS, 17/11/2026). Acima de três séries o gráfico perde a leitura: as cores ficam parecidas e as barras se cruzam demais. O teto é do `maxSelected={3}` do `MultiSelect` (DS 0.34), não de trava local · no limite as opções não marcadas ficam **visíveis e apagadas**, com o motivo anunciado ("Compare até 3 ciclos por vez"), e as marcadas seguem desmarcáveis. A constante vive em `CycleHistoryCard.tsx` e é o tamanho da própria paleta, porque é a paleta que impõe o teto: ver lá a tabela de luminâncias e `.sml-ui-pending/2026-11-18-chart-palette.md`. A primeira tentativa travava marcando as restantes como `disabled`, e o DS trata option `disabled` sem `onSelect` como linha de ação · elas sumiam do painel, o oposto do pretendido.
- **O ciclo atual está sempre no gráfico**, marcado "(atual)", e não está no seletor (que só lista finalizados, como pede a HU). Por isso o "mínimo 2 ciclos" da HU vira "o atual e mais um": com nenhum finalizado escolhido, o estado vazio pede para escolher. Sem nenhum ciclo finalizado no módulo, o estado vazio diz que o histórico aparece quando outra avaliação for finalizada.
- **Seleção padrão e da sessão:** começa com o ciclo atual e o imediatamente anterior (o finalizado mais recente); os demais entram pelo seletor. A escolha fica em memória (`data/cycle-history-selection.ts`, por ciclo atual) e sobrevive a trocar de aba, de filtro e de perfil, como pede a US-08. Recarregar a página volta ao padrão.
- **Mesmo recorte:** perfil (e Todos, Minhas, Minha equipe do gestor) e filtros valem para todos os ciclos do gráfico. Os indicadores dos finalizados são os finais; os do atual são os de agora, então o engajamento do atual em andamento fica abaixo dos encerrados por natureza.
- **Formal:** o mock traz três ciclos finalizados; a seleção é guardada pelo id fixo do mock.
- **Inferências da HU respondidas no protótipo:** barras agrupadas (não linhas), teto de três finalizados (ver acima), cálculo no front a partir dos dados de cada avaliação (no backend, endpoint dedicado com o filtro de status, como o DoD pede).
- **Fora do protótipo, da HU:** endpoint histórico no backend e telemetria de visualização e de troca de ciclos.

## Comparar entre segmentos (29/10/2026, pedido do Raphael)

O bloco virou "Comparativo entre segmentos". Além do segmento filtrado contra a empresa (US-04), mostra um ranking dos grupos de uma dimensão escolhida em **Comparar por** (Área, Cargo, Unidade, Diretoria, Regional, Líder), no padrão do "Agrupar por" do Progresso detalhado.

- **Ranking respeita o filtro**, como o resto da dashboard: com Diretoria Comercial filtrada, "Comparar por Área" ordena as áreas dessa diretoria. A Média da Empresa continua sendo a avaliação inteira.
- **Do melhor ao pior**, com barra, resultado e diferença para a empresa em pp. Mostra 8 grupos e "Mostrar todos os N grupos".
- **Anonimização (US-05):** grupo com menos de 3 avaliados (`MIN_GROUP_SIZE`) não entra no ranking nem na contagem do título. Os pequenos viram uma nota só com a contagem, sem nomes; listar 31 cargos poluía mais do que informava.
- **Anonimização no recorte inteiro (29/10/2026):** filtro que deixa menos de 3 avaliados passa por `hideResults` (`rules/anonymity.ts`): percentuais dos cards, do ciclo anterior, do histórico e do comparativo viram "Sem resultado", o Mapa de notas sai (entregaria a nota de alguém) e um Alert no topo explica. O andamento (contagens, ritmo, pendências, progresso) continua visível. Média de dimensão com menos de 3 na empresa também fica nula.
- **Anonimização em todo recorte (30/10/2026):** na Massa, `resultsOf` (`mass-evaluation/rules/dashboard-data.ts`) devolve resultado nulo para qualquer recorte com 1 ou 2 pessoas com nota: perfil (Minhas, Minha equipe, gestor), filtro e ciclo comparado (variação e histórico). Conta quem tem nota, não quem está no recorte. Esse caso mostra "Sem resultado" sem o Alert, que continua só para o filtro.
- **Notas da aba Avaliado no controle de visualização (30/10/2026):** o bloco "Aba Avaliado" (`evaluated-tab`, `outsideDashboard`) vive no mesmo Configurações (padrão da Massa e exceção por avaliação), só para Gestor e Colaborador; o admin sempre vê. Itens: Nota final (colunas Média, Nota Final, Escala, Porcentagem, o Configurar Tabela e os filtros por nota e escala) e Nota de cada avaliador (coluna Nota no detalhe). Só a Massa tem (`evaluatedTab` nas capabilities); `dashboardProfiles` diz quem abre a dashboard, e os perfis do painel saem de `configurableProfiles`, então o Colaborador da Massa aparece só com esse bloco. Padrão: visível, como todo bloco sem configuração. As gavetas de detalhe de Avaliado e Avaliador usam Sheet `2xl` para a tabela caber sem rolagem lateral.
- **Escolhido em vez de "Segmento A vs Segmento B"** montado à mão: dois filtros na mesma página repetiriam o problema do controle local, e quem compara quer achar onde está o problema, o que o ranking entrega sem montar nada.
- **Backlog:** fora do critério da US-04 (bater com o PDF consolidado, que não tem ranking). Virou a US-10 no Épico 2 (17tt2gkarh4), sexta na ordem de desenvolvimento, depois da US-05.
- Contrato: `SegmentComparison.groups: Record<ComparisonDimension, SegmentGroupResult[]>`; a Formal segue com `segmentComparison: null` (bloco escondido).

## Ordem dos blocos (29/10/2026, decisão do Raphael)

A página tem dois momentos, sem título de seção (testado e descartado):

1. **Análise resumida**, nas cinco primeiras faixas:
   - Faixa 1 · contexto geral: Total de avaliados, Avaliações finalizadas, Pendentes, Dias restantes.
   - Faixa 2 · quanto já foi feito e o ritmo: Avaliações do ciclo (donut) e Ritmo do ciclo (ou Pendências, para gestor e colaborador).
   - Faixa 3 · o resultado gerado: Percentual médio, Resultado de competências, Resultado comportamental.
   - Faixa 4 · comparativo entre períodos: Histórico entre ciclos, logo abaixo dos cards, porque expande o "vs ciclo anterior" deles.
   - Faixa 5 · comparativo entre recortes: Comparativo entre segmentos (só admin). É um número contra outro, não tabela, por isso saiu do meio das tabelas.
2. **Análise detalhada**, com as tabelas: Progresso por etapa, Progresso detalhado, Mapa de notas por avaliador, Desligados no ciclo.

Ao criar bloco novo, decidir primeiro em qual dos dois momentos ele entra. Resumo vai até a faixa 5; o resto é detalhe.

**Comparativo entre segmentos não tem filtro próprio.** O recorte é o filtro da dashboard: sem recorte, o bloco é uma linha de convite com "Filtrar segmento"; com recorte, "Alterar filtros" no cabeçalho. Os dois abrem a mesma gaveta de Filtros do topo. Um filtro local que recalculasse a página inteira pediria aviso, e o aviso seria sinal de controle no lugar errado. As dimensões sem média única (o segmento abrange mais de um cargo, área etc.) viram uma nota só no rodapé, não uma linha vazia cada. Diferença zero aparece como "Igual à média". A Média da Empresa abre a lista, por ser a régua de todas as linhas; o segmento vem logo abaixo, em negrito.

Achado de passagem (não é desta frente): no tema escuro, a tabela do Mapa de notas (`CalibrationMapCard`, já na `main`) fica com linhas claras e o nome do avaliador quase ilegível.

Fica para depois: a Formal ainda não tem filtro de verdade (o Smart Filter da produção). Exportações da Massa (decisão de 29/10/2026): o botão "Ações" do dashboard sai e os relatórios dele (Completo, Simplificado, Assinaturas Individuais e Consolidado; o líder recebe o Consolidado no lugar do Completo) vão para a sub-aba **Resultados > Relatórios**, ao lado do Overview, como na Formal (`components/tracking/ReportsTab.tsx`). A aba Dashboard da Massa virou **Resultados**, com as sub-abas Overview (o dashboard, `dashboard`) e Relatórios (`dashboard/reports`). Os relatórios ficam apartados por módulo: a Massa não entra na Central de Relatórios da Formal. Na lista, clicar na linha abre a dashboard (produção: menu ⋯ > Acompanhar).

## Relação com a branch da réplica

**Decisão de 04/11/2026 (Raphael): esta branch é a dona do acompanhamento da Massa.** A réplica (`feat/performance-mass-evaluation`) fica com o resto do módulo e, quando voltar, apaga as cópias dela dos arquivos compartilhados e refaz a base na `main`.

O recorte, medido em 04/11/2026:

| | arquivos em `admin/mass-evaluation/` |
|---|---|
| réplica | 107 |
| esta branch | 34 |
| em comum | 28 · 18 idênticos, 10 divergentes |
| só aqui | 6 (`MassDashboard`, `DashboardFiltersSheet`, `ReportsTab` + CSS, `rules/dashboard-data.ts`, `tracking.tsx`) |
| só na réplica | 79 (lista, formulário, fluxo guiado, responder, participantes, competências, traduções, notificações) |

Esta branch é uma **fatia**, não uma cópia: pega o acompanhamento e constrói a dashboard em cima. Ela se sustenta sozinha · a lista da aba é o `MassEvaluationsPanel`, que vive no módulo Desempenho, e nenhum dos 79 arquivos da réplica é necessário para a tela rodar.

Por que o acompanhamento ficou aqui, e não na réplica:

- **O merge é add/add dos dois jeitos.** O merge-base das duas branches é de 17/09/2026, anterior ao módulo existir: os 10 arquivos divergentes foram adicionados dos dois lados, então o git não tem três vias para comparar. Basear esta branch na réplica não compra merge limpo · só aumenta a superfície da resolução manual de 34 para 107 arquivos. *(A versão anterior desta seção dizia que os mesmos caminhos deixariam "o merge futuro direto". Não deixam.)*
- **A réplica está parada desde 16/10/2026 e nunca teve PR.** Fazer dela a base põe esta entrega atrás de uma revisão de DS de 107 arquivos de protótipo que ninguém começou.
- **O custo é assimétrico.** A réplica apagar 28 arquivos e manter 79 é mecânico. Portar para trás, numa branch dormente, um trabalho já revisado pelo Bruno e depois revisar tudo de novo, não é.

**Consequência a declarar na PR:** a `main` passa a ter `mass-evaluation` como módulo parcial · acompanhamento e dashboard, sem criar, editar nem responder. Mesmo padrão do `GoalsModule`, que entrou com placeholder nas abas que esperavam os PRs donos de cada tela.

Diferenças em relação à réplica, para quem for reconciliar:

- `tracking.tsx` é novo (a réplica monta tudo pelo `index.tsx`).
- `EvaluatedTab.tsx` e `EvaluatorTab.tsx`: `stopRowClick` do `TableColumn` virou um `span` que segura o clique, porque o recurso ainda não está publicado no `@smartleader/ui` (a réplica usa o `sml-ui` local via yalc). Quando o DS publicar, voltar ao original.
- `EvaluatedTab.tsx` e `EvaluatorTab.tsx` (30/10/2026): gavetas de detalhe em `Sheet size="2xl"` (a réplica usa `xl`) para a tabela caber sem rolagem lateral; menus ⋯ com o trigger padrão do `DropdownMenu` (o `MoreVertical` deixava o menu sem nome acessível); "Notificar pendentes" do Avaliador só com notificação ligada; a aba Avaliado esconde notas e filtros por nota conforme a Aba Avaliado do controle de visualização (prop `scores`).
- `data/store.ts` (30/10/2026): as respostas semeadas usam a posição da etapa no hash, não `step.key` (que carrega um id de `Date.now()` e mudava as notas a cada carga).
- `views/TrackingView.tsx` (30/10/2026): "Voltar" e os redirecionamentos levam gestor e colaborador para `/performance/evaluations` (`MEMBER_LIST_PATH`); a lista da Massa é só do admin.
- **Revisão de DS de 04/11/2026** · estes arquivos andaram mais depois da revisão do Bruno no PR #114, e a réplica não tem nada disso: `lucide-react` trocado pelo `Icon` do DS em 6 arquivos; `TrackingView` com o `ModuleHeader` da Formal no lugar do `.hero` + `Tabs` à mão; `CompetenceResultsTab` com a `Table` do DS (árvore achatada, porque a `Table` não tem linha expansível); "Trocar relação" do `EvaluatedTab` como `Button` em vez de `span role="button"`; filtros do `EvaluatedTab` numa gaveta (líder, nota, condição, valor e escala saíram da barra, que quebrava em duas linhas a 1200px) e `size="sm"` nos `Select` das duas barras; `paths.ts` reduzido a `BASE_PATH` e `MEMBER_LIST_PATH`; `styles/form.module.css` apagado (só `.bodyPlain` era usada, e foi para o `tracking.module.css`, que perdeu 33 regras mortas).

## Toast (04/11/2026)

`src/components/Toast` + `src/hooks/useToast` é **o toast da app** (fora o `ActionPlanToast` das Pesquisas, que é outro componente). As cópias do PDI e do Recrutamento saíram: eram o mesmo componente, byte a byte nos três `.tsx`, com uma única diferença de CSS · `box-shadow` com `var(--sl-shadow-lg)` aqui e `rgba(10,13,18,.1)` cru lá.

O compartilhado é superconjunto: três variantes (`success`, `error`, `info`) com o mapa `satisfies Record<ToastVariant, string>` que veio do PDI, mais o `action` que nasceu aqui. **A cópia tinha perdido o `info`**, trocando o mapa por um ternário binário, e as cinco chamadas do PDI caíam no ícone de erro. Duração padrão 4000ms (a do PDI era 3500).

O `src/components/shared/Toast` do PR #78 é o mesmo componente noutro caminho. Os dois caminhos nunca conflitam em arquivo · só o `src/hooks/useToast.ts` colide, numa linha de import. A `main` não tem `components/shared/`, então o caminho daqui é o dela; a reorganização do #78 (que leva o `email/` junto) é decisão da PR dele.

Desde a revisão de DS de 05/11/2026 o cartão é o `Notification` do DS (ícone por variante, `Button` tertiary na ação, `onClose`), como no `SetupToastProvider`. O que continua da app é o que o DS ainda não tem: fila, auto-dismiss, posição e animação (`.sml-ui-pending/2026-11-03-toast.md`).

## Mapa de blocos (26/10/2026)

Base: o Overview da Formal na `main` (`components/dashboard/EvaluationDashboard.tsx`, ids de `rules/dashboard-visibility.ts`) contra o acompanhamento da Massa (`mass-evaluation/components/tracking/`). "Dado" diz se o modelo de dados da Massa (`mass-evaluation/types.ts`) já tem o que o bloco precisa, não se a Massa mostra o bloco hoje.

### Diferença de base: unidade de contagem

- **Formal** conta **avaliações** (par avaliador → avaliado, por etapa). "Avaliações finalizadas: 18 de 40".
- **Massa** conta **avaliadores**. Um avaliador avalia vários de uma vez e finaliza tudo junto. "Avaliadores que finalizaram: 16 / 40". O engajamento (`engagementOf`) é avaliadores finalizados / avaliadores.
- A Massa tem `pairStatus`, então dá para contar por par também. O modelo precisa escolher a unidade por módulo e dizer qual é no rótulo, senão os números dos dois não se comparam.

### Comuns (os dois módulos têm os dados)

| Bloco do modelo (id na Formal) | Formal (main) | Massa (réplica) | Diferença a resolver |
|---|---|---|---|
| Total de avaliados (`indicators.evaluated`) | Sim | Sim | Nenhuma |
| Finalizadas (`indicators.finished`) | Avaliações, com % | Avaliadores, "X / Y" | Unidade de contagem |
| Pendentes (`indicators.pending`) | Sim | Não mostra, deriva de finalizadas | Unidade de contagem |
| Dias restantes (`indicators.days-remaining`) | Sim | Não mostra, tem `startDate`/`endDate` | `endDate` nulo vira "Sem prazo", já tratado |
| Percentual médio (`indicators.average`) | Média dos % finais | "Média das Avaliações" (`evaluationAverage`, média dos % médios) | Fórmulas diferentes; a "Média da Empresa" da Massa (`companyAverage`) é a média dos % finais desta avaliação, não da empresa, e equivale ao Percentual médio da Formal |
| Engajamento | Dentro de Finalizadas (%) | "Média de Engajamento" | Mesmo número da Finalizadas na Massa; não precisa de cartão próprio |
| Avaliações do ciclo, donut (`cycle-progress.status`) | Sim | Não mostra, tem `evaluatorStatus` (não iniciada, em progresso, finalizada) | Nenhuma além da unidade |
| Ritmo do ciclo (`cycle-progress.pace`) | Barras acumuladas por semana ou mês | "Evolução da Avaliação", linha por dia ou mês | Mesmo propósito; ficar com um formato só |
| Pendências no ciclo (`cycle-progress.pending-actions`) | Gestor e colaborador | Lista do avaliador fica fora do dashboard (só na réplica) | Massa tem os dados (`answers` por avaliador) |
| Progresso detalhado (`detailed-progress`) | Avaliador, Cargo, Área, Unidade, Regional, Diretoria, Nível | "Progresso por" Líder, Cargo, Área, Unidade, Regional, Diretoria, Nível | Massa também mostra resultado (nota, média, escala) por grupo e tem drawer de pessoas e competências; Formal só progresso |
| Mapa de notas por avaliador (`calibration`) | Sim, admin | Não mostra | Massa tem nota por avaliador e escala, dá para calcular |
| Filtros | Botão só visual na main (Smart Filter existe na produção) | Funciona: 8 campos | Usar o da Massa como ponto de partida |
| Recorte do gestor | Todos / Minhas / Minha equipe | Fixo em "Meu Progresso e da Minha Equipe" | Formal é mais completo |
| Comparativo entre ciclos | Não existe no dashboard | "Comparativo das últimas avaliações" (resultado e engajamento) | É a base da US-07/08 |
| Exportações | Fora do Overview (Relatórios) | Menu "Ações" no dashboard | Sub-aba Resultados > Relatórios ao lado do Overview, por módulo (29/10) |

### Exclusivos da Formal

| Bloco | Por quê |
|---|---|
| Progresso por Etapa (`step-progress`) | A Massa não tem workflow: é uma etapa só (avaliar). Mostrado na Massa, viraria uma linha igual ao donut. |
| Desligados no ciclo (`terminated`) | O `Employee` da Massa não tem desligamento. A confirmar se a produção da Massa trata desligado. |
| Lembrete por etapa (`canRemind` no Progresso por Etapa) | Depende das etapas. |
| Visão do colaborador | Na Massa o colaborador não vê o Dashboard (`trackingSections`); o líder vê. O colaborador vê as abas Avaliado e Avaliador, com as notas da Avaliado sob a Aba Avaliado do controle de visualização (30/10/2026). |

### Exclusivos da Massa hoje (candidatos a entrar no modelo)

- Resultado por grupo no Progresso (nota, média, escala), com drawer de pessoas e competências. Na Formal da produção isso está no relatório "Resultados por agrupamento".
- Aba Competências (resultados por competência). Na Formal da produção é o relatório "Resultados por competência".
- Comparativo das últimas avaliações.

### Fora do Overview

- Abas Avaliado e Avaliador existem nos dois. Na Formal da `main` ainda são "não migrado".
- Relatórios (Central de Relatórios) só na Formal, e na `main` ainda "não migrado".
- Formal · página da avaliação (29/10/2026): o seletor "Visualizar como" (herdado da dashboard do Victor na `main`) saiu. A visão é a do perfil da dev-bar: admin (`PerformanceModule`), gestor e colaborador (`viewer` fixo; o colaborador passou a abrir `evaluations/{id}` também), com a configuração de visibilidade de cada perfil.
- Formal · Resultados > Relatórios (29/10/2026): **o mock vai até o catálogo** (`results/reports`), decisão do Raphael. `components/reports/EvaluationReports.tsx` mostra os 6 relatórios da produção (`ReportsCatalog.vue`) com o que cada um contém e quem acessa, e o gating de lá (Agrupamento só admin, Competências do líder pela flag do ciclo, Auditoria e "Quem acessa" só Admin Master; o admin do protótipo é o Master); o perfil da dev-bar filtra. Os cards mantêm o chevron da produção mas não abrem relatório (botão sem ação, fora do escopo). A réplica dos 6 relatórios e o construtor de colunas/modelos ficaram na branch local `feat/performance-reports-builder`. A Massa usa a lista `ReportList` (título com divisor, uma linha por relatório que gera o arquivo).
- Grupos de avaliador (relações) existem nos dois modelos de dados (`EvaluatorGroup` na Massa). O detalhamento por relação não é exclusivo da Formal.

### Consequência para o modelo

O Overview da Formal serve de esqueleto. Para a Massa entrar:

1. Cada módulo entrega um adaptador para o mesmo contrato do `EvaluationDashboardData`, com a unidade de contagem declarada.
2. O bloco `step-progress` e o `terminated` ficam condicionados a "o módulo tem etapas" e "o módulo tem desligamento". Não aparecem como vazios.
3. Ritmo e Evolução viram um bloco só.
4. Resultado por grupo, Competências e Comparativo entram como blocos novos do modelo, para os dois módulos.

## Lacunas fechadas contra a documentação (29/10/2026)

- **Escopo do líder nos Filtros (Massa):** as opções da gaveta saem só das pessoas do recorte do gestor (avaliadores e avaliados em que ele é o avaliador ou o líder do avaliador).
- **Histórico em avaliação encerrada (Massa):** ciclo anterior e finalizados são só os que terminaram antes do início da avaliação aberta, então uma avaliação antiga não compara com ciclos posteriores.
- **Progresso detalhado:** troca de agrupamento, status ou Minhas/Minha equipe mostra o skeleton da Table (600 ms simulados); `?simulate=progress-error` abre o erro com "Tentar novamente". Agrupar por ganhou **Líder** (gestor direto; sem gestor vai para "Sem líder"). Célula e Turno não existem no mock.
- **Histórico da Formal:** a escolha do seletor é salva pelo id da avaliação (o mock usava `'current'` e vazava entre avaliações).
- **Catálogo da Formal:** o subtítulo não diz mais que os filtros do Overview valem, porque o filtro da Formal segue inerte (`segments: false`).
- **Doc a atualizar no ClickUp:** o vazio do histórico pede "um ou mais" ciclos finalizados, porque o atual entra sempre; o filtro da Formal segue só visual.

## Próximos passos

1. ~~Decidir a unidade de contagem da Massa e o formato único de Ritmo/Evolução.~~ Feito em 28/10
2. ~~Adaptador da Massa para o contrato do dashboard da Formal, com Filtros e Configurações.~~ Feito em 28/10.
3. ~~US-03, US-06 e US-07/08.~~ Feitas em 28/10.
