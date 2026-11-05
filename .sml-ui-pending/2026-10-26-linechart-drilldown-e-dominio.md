---
title: LineChart · clique no ponto, domínio Y e posição X própria
date: 2026-10-26
origin: módulo de OKR (feat/metas-okr-v2) · Saúde do Ciclo (burn-up) na Overview
author: Raphael + Claude
target: packages/components/src/charts/LineChart
status: proposta · discutir antes de implementar
summary: o burn-up não migra pro LineChart porque o gráfico é NAVEGÁVEL (clique abre semana e dia) e porque zoom precisa de domínio Y próprio · faltam três props
---

## Contexto

A revisão de DS pediu `BurnUpChartV7` (525 linhas, SVG à mão) → `LineChart`. A
análise de 26/10 diz que **não migra hoje**: a troca derrubaria a navegação da
Overview inteira, não só o desenho do gráfico.

Este documento é o inventário do que falta, pra a conversa no DS ser sobre props
e não sobre "por que vocês fizeram um gráfico próprio".

## O que o `LineChart` já resolve

Séries múltiplas em SVG puro, `xLabels`, legenda, `height`, `yTickCount`,
`formatYTick`, tooltip de hover (com `tooltipExtra` e `formatTooltipValue`),
paleta e `ariaLabel`. É a base certa · o que falta são três ganchos.

## O que falta · em ordem de peso

### 1 · Clique no ponto (bloqueante)

O burn-up **é a navegação da Overview**, não um gráfico de leitura. Clicar numa
semana abre o drill-down de três níveis (ciclo → semana → dia) e isso troca a
lista de baixo, colapsa o bloco da semana (`inert`), e reescreve os títulos e a
métrica da seção. Os rótulos do eixo X são `<button>`.

O `LineChart` **não tem nenhuma API de clique**. Proposta:

```ts
/** Clique num ponto · recebe o índice e o label. Quando presente, os rótulos
 *  do eixo X viram botões e o ponto ganha estado de foco. */
onPointClick?: (index: number, label: string) => void;
/** Ponto em destaque (o recorte aberto) · pinta o rótulo e a vertical. */
activeIndex?: number | null;
```

### 2 · Domínio Y explícito (bloqueante pro zoom)

O `LineChart` deriva o domínio dos dados (`0..max`). Medido na tela em 26/10: o
ciclo inteiro vai de 0 a 100%, mas a semana aberta vai de **5% a 30%** · num eixo
0-100 isso vira duas retas coladas e o zoom não mostra nada. `yTickCount` e
`formatYTick` não resolvem, porque mexem no rótulo, não no domínio.

```ts
/** Piso e teto do eixo Y. Omitidos, seguem derivados dos dados (como hoje). */
yMin?: number;
yMax?: number;
```

### 3 · Posição X própria (bloqueante pro eixo de semanas)

O `LineChart` distribui `xLabels` **uniformemente**. O burn-up posiciona por DIA
ACUMULADO, porque a primeira e a última semana do ciclo são parciais. Medido na
tela: os vãos entre os rótulos são 55, 63, 63, 63, 63, 63, 63, 63, 63, 62, 63,
51, 36 px · as pontas são visivelmente mais estreitas.

Não é capricho: é o que faz a linha Referência ser a diagonal real do plot (ver a
nota em `BurnUpData.positions`), e é por isso que o clique procura o ponto mais
PRÓXIMO em vez de arredondar a fração · com espaçamento uniforme, o clique abriria
a semana errada perto das pontas.

```ts
/** Posição X de cada ponto em fração 0..1. Omitido, distribui uniformemente. */
xPositions?: number[];
```

## O que fica fora da proposta

Coisas que o módulo resolve e que não precisam virar prop · dá pra viver com elas
no consumidor, desde que as três acima existam:

- **Marcador "Hoje"** · o `ChartMarker` já é exportado. Falta só o `LineChart`
  devolver a coordenada X de um índice (ou aceitar o marcador como children).
- **Esc volta um nível** · é do consumidor.
- **Animação de desenho** da linha (stroke-dashoffset, respeitando
  `prefers-reduced-motion`) · é enfeite, não funcionalidade.
- **Anti-colisão dos rótulos** · com 14 semanas os rótulos das pontas se ancoram
  pra fora em vez de centrados. Seria bom no DS, mas não bloqueia.

## Um detalhe que atrapalha quem for implementar

O `ChartShell` (grid, eixos, legenda, layout) está marcado como
**"Not exported from the package · only used by LineChart and BarChart"**. Isso
impede qualquer caminho intermediário: não dá pra montar um gráfico próprio
reusando a casca do DS, que seria a migração parcial óbvia. Ou o `LineChart`
ganha os ganchos, ou o consumidor redesenha tudo · que é exatamente o que o
módulo de OKR fez.

## Enquanto isso

`BurnUpChartV7` segue local, e o docblock dele aponta pra cá.
