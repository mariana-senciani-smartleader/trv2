---
title: Equipe · Turnover
updated: 2026-10-08
author: claude
tags: [module, equipe, turnover, charts, sml-ui]
related: [./equipe-colaboradores.md, ../patterns/charts.md, ../conventions/port-handoff.md]
---

# Equipe · Turnover

Releitura do dashboard legado (`ng-app/components/employee/turnover/`) sobre o
DS 4.0, com a mudança pedida pelo CS no card 86afa8v7n: **os números das barras
ficam sempre visíveis**, sem hover.

Código em `src/modules/shared/turnover/` · handoff em `PORT.md` do módulo
(rotas, mapa da API, regras, permissões, o que não está resolvido).

## Rota

`/team/turnover` (item **Equipe · Turnover**, só no menu do Admin). Líder entra
pela URL se a conta tiver `leader_can_view_turnover`; colaborador volta pra `/home`.

## O que é do DS e o que é local

**Do DS, sem customização**: `ModuleHeader` (com `leading` pro "Voltar para
Equipe" e `titleTrailing` pro período + Filtro Smart), `ContentContainer`,
`BarChart` (com `showValues` e `colors`), `StackedBarChart` (inativações, escala 0-100%),
`Select` com `triggerText` ("Agrupamento: Período", "Ver por: Mês"), `Sheet`
(Filtro Smart), `Table` + `Pagination` `aligned-right`, `Badge`, `Avatar`,
`HelpIcon`, `DropdownMenu`, `Tooltip`.

**Local**: `ChartCard` (título, linha de controles, corpo, rodapé em faixa ·
anatomia do `TurnoverBox` legado) e `FooterMetric`. É padrão de dashboard que
o DS ainda não tem · proposta em `.sml-ui-pending/2026-10-20-chart-card.md`.

## Ajustes da review de DS (PR #100, 20/10/2026)

**Controles do Comparativo sempre numa linha.** Os `Select` ficam no tamanho
do texto (sem largura fixa). Os três da visão por ano somam ~600px, então o
cartão do Comparativo tem base de 620px: abaixo disso (tela menor que ~1290px)
os dois cartões empilham em vez de os seletores quebrarem.

**Tabela sem rolagem lateral.** Área, Unidade, Diretoria, Regional e Célula
viraram a coluna **Lotação** em duas linhas (Área em cima, o resto embaixo
separado por "·", como o cargo embaixo do nome), com tudo rotulado no hover
(`allocationLines` em `rules/employees.ts`). A 1440px a tabela de inativos
cabe inteira, com a coluna Ações à vista.

## Decisões

**Os números nas barras nasceram no DS.** O `BarChart` não tinha rótulo fixo;
em vez de desenhar por cima dele no Nutshell (override proibido, invariante 12),
ganhou `showValues` no `sml-ui`. Junto vieram `0` como linha de 2px com o "0"
em cima, `null` como "sem dado" (sem barra, rótulo nem tooltip) e folga no topo
da escala. Regra de encaixe do rótulo em `chartUtils.fitBarValueLabel`.

**Abreviar não encurta em PT-BR.** "1,2 mil" tem 7 caracteres, "1.240" tem 5.
O encaixe tenta o inteiro, depois o compacto (que só ajuda a partir de milhões,
"1,2 mi") e, se nada couber, põe o número na vertical · nunca sobrepõe o vizinho.

**Cores claras (300), por pedido do Victor.** Ativos `brand-300`, Entradas
`success-300`, Saídas `error-300` · quase os valores do legado. A primeira
versão usava 500/600 (passavam no validador da skill dataviz) e ficou "forte
demais". Trade-off aceito: o par verde/vermelho 300 fica igual para
deuteranopia (ΔE 2,4) e abaixo de 3:1 no fundo claro; segura a leitura o número
escrito em toda barra, a legenda e a ordem fixa.

**Contagem total = uma série, três categorias.** Com três séries num grupo só,
as barras ficavam coladas e o hover realçava o gráfico inteiro. Agora cada
contagem é uma coluna do X (como o legado), com cor por barra
(`BarChartSeries.colors`, novo no DS) e sem legenda (o X nomeia as barras).

**Inativações por tipo é gráfico de barras.** `StackedBarChart` com
`maxValue=100`, marcas de 0% a 100% (`formatScaleTick`, novo no DS), rótulo
"Motivo (N)" alinhado à barra e a % no fim · a anatomia do legado. A variante
`frequency` do `HorizontalBarChart` (linhas-cartão) foi recusada: não lê como
gráfico. Motivo zerado = traço azul de 2px + "0,00%" (`showZero`, novo no DS),
pedido do Victor pra casar com o 0 do comparativo. Hover realça a linha inteira
(faixa `brand-100` a 40%, igual à coluna do `BarChart`) e abre o tooltip no
formato do legado (pedido do Victor): título "Sem motivo (20)" e a linha
"Inativações (%) 95,24%" · o nome do segmento é o rótulo da linha.

**Barras vizinhas com folga.** O `BarChart` passou a deixar 2px entre barras
lado a lado no mesmo grupo (antes encostavam).

**Filtro Smart em `Sheet`, não `Popover`.** `Select` dentro de `Popover` corre o
risco do clique na opção (portada pro body) contar como clique fora e fechar o
painel. Gaveta também é o que o legado usa.

## Mock

Histórico mensal 2021-2026 calibrado nos prints do card: 2026 fecha com 30
entradas, 21 saídas, 178 ativos (taxa 14,33%), 20 saídas "Sem motivo" e 1 por
acordo; 2021 tem 6 entradas e 206 saídas; 336 inativações no histórico. Os
ativos saem de um quadro inicial + entradas - saídas acumuladas, então qualquer
período bate entre os cartões. Faixas de tempo de casa e idade são inventadas.
