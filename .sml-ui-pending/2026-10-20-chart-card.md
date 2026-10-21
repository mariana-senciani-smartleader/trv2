---
title: ChartCard · cartão de gráfico com título, faixa de controles e rodapé de métricas
status: pending
origin: nutshell · Equipe > Turnover (PR #100, review de DS do Bruno em 20/10/2026)
created: 2026-10-20
---

# O DS não tem o cartão que embrulha um gráfico

## O caso

Todo gráfico de dashboard vive num cartão com a mesma anatomia, e cada tela
está montando o seu:

- `src/modules/shared/turnover/components/ChartCard.tsx` (+ `.module.css`) ·
  Contagem total, Comparativo de status e Inativações por tipo.
- `src/modules/admin/smartapps/panels/usagePanel.module.css` (`.chartCard`,
  `.chartHeader`, `.chartTitle`, `.chartSubtitle`, `.chartBody`) · painéis de
  uso dos SmartApps (Admissões, SIA).

Os dois já divergem em detalhe (raio `xl` × `lg`, título `text-lg` × `text-md`,
recuo do corpo), e o próximo dashboard vai criar o terceiro.

## Anatomia (a do Turnover, que espelha o `TurnoverBox` do legado)

1. **Cabeçalho** · título (fonte display, `--sl-text-lg`, peso de título) e,
   opcional, subtítulo e um slot de ações à direita.
2. **Faixa de controles** (opcional) · entre hairlines, alinhada à direita,
   para os `Select` do gráfico ("Agrupamento: Período", "Ver por: Mês"). Os
   controles ficam no tamanho do conteúdo e numa linha só (foi o que a review
   pediu).
3. **Corpo** · o gráfico do DS (`BarChart`, `StackedBarChart`...), com
   `min-width: 0` pra ele encolher dentro de flex/grid.
4. **Rodapé de métricas** (opcional) · faixa `--sl-bg-secondary` com uma ou
   mais métricas centradas: rótulo pequeno (`--sl-text-sm`, terciário, aceita
   `HelpIcon` ao lado) em cima, valor grande (`--sl-display-xs`, tabular) embaixo.

Cartão: `--sl-bg-primary`, borda `--sl-border-secondary`, `--sl-radius-xl`.
**Sem `overflow: hidden`** · o tooltip do gráfico precisa sair do cartão; o
raio de baixo vai no próprio rodapé.

## Proposta de API

```tsx
<ChartCard
  title="Contagem total no período"
  subtitle="opcional"
  actions={<Button ... />}          // à direita do título
  controls={<><Select .../><Select .../></>}
  footer={
    <ChartCardMetric
      label={<>Taxa de Turnover no período <HelpIcon text="..." /></>}
      value="14,33%"
    />
  }
>
  <BarChart ... />
</ChartCard>
```

`footer` aceita várias `ChartCardMetric` lado a lado (Inativações por tipo tem
duas: "Total de inativações no período" e "Total de inativações").

## Depois de publicar

Trocar o `ChartCard` local do Turnover e o `.chartCard` dos painéis de uso dos
SmartApps pelo do DS, e apagar este arquivo.
