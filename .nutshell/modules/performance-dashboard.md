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

## Relação com a branch da réplica

Esta branch sai antes da réplica, então é independente dela. Os arquivos copiados mantêm os mesmos caminhos para o merge futuro ser direto. Diferenças em relação à réplica, para resolver no merge:

- `tracking.tsx` é novo (a réplica monta tudo pelo `index.tsx`).
- `EvaluatedTab.tsx`, `EvaluatorTab.tsx` e `ProgressByPanel.tsx`: `stopRowClick` do `TableColumn` virou um `span` que segura o clique, porque o recurso ainda não está publicado no `@smartleader/ui` (a réplica usa o `sml-ui` local via yalc). Quando o DS publicar, voltar ao original. O `Sheet size="xl"` já voltou ao original com o `@smartleader/ui` 0.31.0 (28/10/2026).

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
| Exportações | Fora do Overview (Relatórios) | Menu "Ações" no dashboard | Decidir onde ficam no modelo |

### Exclusivos da Formal

| Bloco | Por quê |
|---|---|
| Progresso por Etapa (`step-progress`) | A Massa não tem workflow: é uma etapa só (avaliar). Mostrado na Massa, viraria uma linha igual ao donut. |
| Desligados no ciclo (`terminated`) | O `Employee` da Massa não tem desligamento. A confirmar se a produção da Massa trata desligado. |
| Lembrete por etapa (`canRemind` no Progresso por Etapa) | Depende das etapas. |
| Visualizar como colaborador | Na Massa o colaborador não vê o Dashboard (`trackingSections`); o líder vê. |

### Exclusivos da Massa hoje (candidatos a entrar no modelo)

- Resultado por grupo no Progresso (nota, média, escala), com drawer de pessoas e competências. Na Formal da produção isso está no relatório "Resultados por agrupamento".
- Aba Competências (resultados por competência). Na Formal da produção é o relatório "Resultados por competência".
- Comparativo das últimas avaliações.

### Fora do Overview

- Abas Avaliado e Avaliador existem nos dois. Na Formal da `main` ainda são "não migrado".
- Relatórios (Central de Relatórios) só na Formal, e na `main` ainda "não migrado".
- Grupos de avaliador (relações) existem nos dois modelos de dados (`EvaluatorGroup` na Massa). O detalhamento por relação não é exclusivo da Formal.

### Consequência para o modelo

O Overview da Formal serve de esqueleto. Para a Massa entrar:

1. Cada módulo entrega um adaptador para o mesmo contrato do `EvaluationDashboardData`, com a unidade de contagem declarada.
2. O bloco `step-progress` e o `terminated` ficam condicionados a "o módulo tem etapas" e "o módulo tem desligamento". Não aparecem como vazios.
3. Ritmo e Evolução viram um bloco só.
4. Resultado por grupo, Competências e Comparativo entram como blocos novos do modelo, para os dois módulos.

## Próximos passos

1. Decidir a unidade de contagem da Massa e o formato único de Ritmo/Evolução.
2. Adaptador da Massa para o contrato do dashboard da Formal.
3. US-03, US-06, US-07/08, nessa ordem.
