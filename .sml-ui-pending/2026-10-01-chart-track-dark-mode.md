---
date: 2026-10-01
target: packages/components/src/charts (StackedBarChart, SemicircleGauge)
summary: trilha padrão dos charts com hex fixo (#EAECF0) fica clara no dark mode
---

## Diff

```diff
- trackColor default: '#EAECF0'
+ trackColor default: 'var(--sl-bg-secondary)'
```

Aplicar no default de `trackColor` do `StackedBarChart` e do `SemicircleGauge` (e conferir
`StackedProgressBar`, `NeedleGauge`), sem mudar a API.

## Motivo

No tema escuro a trilha fica quase branca atrás das barras (visto no painel de uso do Smart
Connector e da SIA). No Nutshell a SIA passa `trackColor="var(--sl-bg-secondary)"` pela prop
enquanto o default não muda · o Connector (`panels/UsagePanel.tsx`) ainda usa o default.
