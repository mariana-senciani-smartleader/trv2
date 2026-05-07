---
title: Charts (DS 4.0 Tier 1)
updated: 2026-05-04
author: Allan Mineiro
tags: [components, charts, ds-4]
related: [../references/figma-ds-4.md, ../conventions/sml-ui-sync.md]
---

# Charts · `@smartleader/ui`

Família completa migrada do Figma DS 4.0 em 2026-05-04 · 7 componentes Tier 1, todos pure SVG/CSS, zero deps externas (chart.js / react-chartjs-2 saíram do escopo).

## Componentes públicos

| Componente | Mapeamento Figma DS 4.0 | Notas |
|---|---|---|
| `LineChart` | Line and bar chart · `Chart style=Line` | Multi-série, fill opcional, axis labels, legend none/top/right |
| `BarChart` | Line and bar chart · `Chart style=Bar` | Vertical multi-série, mesmo shell do LineChart |
| `HorizontalBarChart` | (sem mapeamento direto · ranking horizontal) | CSS-only · ideal para rankings, label + valor inline |
| `PieChart` | Pie chart | xxs/xs/sm/md/lg, hole 0-95%, legend on/off |
| `ActivityGauge` | Activity gauge | Até 3 anéis concêntricos, legend none/bottom/right, valor central |
| `RadarChart` | Radar chart | Multi-série polígonos com fill 18%, pílulas Y opcionais, legend none/right/bottom |
| `ChartMarker` | Chart marker | Vertical event annotation · line/dash/minimal + tooltip |

## Decisões de design

- **`AreaChart` foi descontinuado** · era subset do `LineChart` com `series[].fill={true}`. Removido em 2026-05-04 junto com o local `./charts/AreaChart.tsx` do SmartConnector. Migração: `<LineChart series={[{ name, data, fill: true }]} xLabels={...} />`.
- **`BarChart` agora é vertical** (era horizontal antes do DS 4.0). O horizontal virou `HorizontalBarChart` · breaking rename intencional para alinhar com a nomenclatura do Figma.
- **Sem dots secundários** · o caso de uso (marcadores de erro no SmartConnector) foi descontinuado por preferência do Allan.
- **Compartilhamento via `ChartShell` interno** · LineChart e BarChart usam o mesmo helper para axis + legend. Não exportado.
- **`niceYTicks` em `chartUtils.ts`** · arredonda max value para incrementos limpos (1, 2, 2.5, 5, 10 × 10^n) · evita ticks tipo "917.5".

## Legacy substituído

Removidos do barrel `legacy/index.ts` (pasta mantida no fonte para histórico):

- `legacy/pie-chart` → `PieChart`
- `legacy/activity-gauge` → `ActivityGauge`
- `legacy/radar-chart` → `RadarChart`
- `legacy/chart-marker` → `ChartMarker`
- `legacy/line-and-bar-chart` → `LineChart` + `BarChart`

`legacy/chart-mini` mantido por enquanto · não tem mapeamento 1:1 no DS 4.0.

## Padrões compartilhados

- Multi-série · cor default por índice via `getSeriesColor(i)` (paleta brand-600/400/300/700/200)
- Plot SVG com `preserveAspectRatio="none"` · estica fluido
- Labels HTML overlay (não dentro do SVG) · evita distorção horizontal
- Tokens DS exclusivamente · `var(--sl-*)`, dark mode automático
- `formatYTick`/`formatYLabel` aceitam `(v: number) => string` · default PT-BR locale

## Roteiro para adicionar nova família

1. Pull design context do Figma (canonical variant)
2. Criar `[Name]Chart.tsx` em `packages/components/src/charts/`
3. Adicionar classes em `charts.module.css`
4. Adicionar export em `charts/index.ts`
5. Se promovendo de legacy: remover do `legacy/index.ts` (manter pasta)
6. Adicionar entry em `apps/nutbook/src/manifest/charts.tsx`
7. Build · `pnpm --filter @smartleader/ui build && pnpm --filter @smartleader/nutbook build`
8. Sync via yalc no Nutshell se quiser validar local
