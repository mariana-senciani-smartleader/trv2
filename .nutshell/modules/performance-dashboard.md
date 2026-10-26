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
- `EvaluatedTab.tsx`, `EvaluatorTab.tsx` e `ProgressByPanel.tsx`: `Sheet size="xl"` virou `lg` e `stopRowClick` do `TableColumn` virou um `span` que segura o clique. Os dois recursos ainda não estão publicados no `@smartleader/ui` (a réplica usa o `sml-ui` local via yalc). Quando o DS publicar, voltar aos originais.

## Próximos passos

1. Marcar os blocos do dashboard como comuns ou exclusivos da Formal e encaixar a Massa no mesmo modelo.
2. US-03, US-06, US-07/08, nessa ordem.
