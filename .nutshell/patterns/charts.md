---
title: Charts · SVG puros + labels HTML
updated: 2026-04-18
author: allan
tags: [patterns, charts, svg]
related: [../modules/smart-connector.md]
---

# Charts · SVG puros sem deps

Usamos SVG inline pra não adicionar bundle. Referências: `AreaChart`, `BarChart` (em `src/modules/admin/smartapps/panels/charts/`).

## Labels HTML fora do SVG (referência: AreaChart)

Quando um chart SVG usa `preserveAspectRatio="none"` com `width="100%"` pra fluidez, os `<text>` internos esticam ou comprimem junto com o container. Solução: renderizar labels como `<span>` HTML absolutamente posicionados em percentual abaixo do SVG. Texto HTML não escala.

### Estrutura

```tsx
<div className="area-chart-wrap">
  <svg preserveAspectRatio="none" width="100%" ... />
  <div className="area-chart-labels">
    <span style={{ left: '0%', transform: 'translateX(0)' }}>Início</span>
    <span style={{ left: '50%', transform: 'translateX(-50%)' }}>Meio</span>
    <span style={{ left: '100%', transform: 'translateX(-100%)' }}>Fim</span>
  </div>
</div>
```

### CSS

```css
.area-chart-wrap { position: relative; width: 100%; }
.area-chart-labels { position: relative; height: 18px; }
.area-chart-labels span { position: absolute; }
```

### Edge fix

- Primeiro label: `translateX(0)`
- Último label: `translateX(-100%)`
- Intermediários: `translateX(-50%)`

Evita clipping nas bordas.

### Aplicação

Aplicar a qualquer chart SVG novo que precise de legibilidade em larguras variáveis.

## Números fixos nas barras (`BarChart showValues`)

Desde o Turnover (card 86afa8v7n), o `BarChart` do DS imprime o valor de cada
barra com `showValues` · rótulo HTML sobre o plot (mesmo motivo dos labels
acima: o SVG estica). `0` vira linha de 2px com o "0", `null` é "sem dado"
(sem barra nem rótulo). Não desenhar rótulo por cima do `BarChart` no Nutshell:
é do pacote. Detalhes em [modules/turnover.md](../modules/turnover.md).
