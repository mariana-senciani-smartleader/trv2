---
title: Icon · oito nomes canônicos que o módulo de OKR precisa e o DS não tem
date: 2026-10-25
origin: módulo de OKR (feat/metas-okr-v2) · migração de lucide-react para o Icon do DS
author: Raphael + Claude
target: packages/components/src/Icon · iconMap.overrides.ts (match imediato) ou SVG custom
status: pendente · aplicar no sml-ui na primeira oportunidade
summary: 7 arquivos do módulo seguem importando lucide-react direto porque o Icon não tem nome para 8 desenhos
---

## Problema

A revisão de DS pediu `lucide-react` → `Icon`. No módulo de OKR a troca saiu em
**32 de 36 arquivos** (41 ícones distintos resolvidos para nomes canônicos que
apontam exatamente para o mesmo componente Lucide que já renderizava · zero
mudança visual).

Sobraram **8 desenhos sem nome canônico no `ICON_LUCIDE_MAP`**. Forçá-los para o
nome mais próximo mudaria o ícone na tela, então esses 7 arquivos seguem
importando `lucide-react`:

| Lucide | onde | mais perto no DS hoje | por que não serve |
|---|---|---|---|
| `ArrowUpNarrowWide` | `OverviewSortToggle` · ordenar crescente | `arrow-up` | seta simples não comunica ordenação |
| `ArrowDownUp` | `OverviewSortToggle` · ordenar decrescente | `switch-vertical-01` → `StretchVertical` | desenho errado (barras, não setas) |
| `ListChecks` | `VisibilityFilter`, `CycleVisibilitySelect`, `KrEditRolesSelect` | `check-square`, `list` | um é caixa única, o outro é lista sem checks |
| `CalendarClock` | `CycleStandbyBanner` · ciclo agendado | `calendar`, `calendar-check-01` | nenhum tem o relógio, que é o ponto (ainda vai começar) |
| `ChartNoAxesColumnIncreasing` | `SurplusBadge` · "contém superávit" | `bar-chart-*` → `ChartBar`, `trend-up-01` | um desenha os eixos, o outro é seta |
| `AlignLeft`, `AlignJustify`, `AudioLines` | `SiaTextarea` | — | sem nada próximo |

## O que fazer no sml-ui

Para os que já têm um Lucide pronto, basta `iconMap.overrides.ts`:

```ts
import { ArrowDownUp, ArrowUpNarrowWide, CalendarClock, ListChecks } from "lucide-react";

export const ICON_OVERRIDES: Partial<Record<IconName, LucideIconComponent>> = {
  "sort-ascending": ArrowUpNarrowWide,
  "sort-descending": ArrowDownUp,
  "calendar-clock": CalendarClock,
  "list-checks": ListChecks,
};
```

⚠️ Os nomes acima **ainda não existem em `IconName`** · é preciso adicioná-los ao
union em `Icon/types.ts` (ou ao gerador) junto com o override. Se o Figma DS 4.0
já tiver nomes equivalentes com outra grafia, usar os do Figma · é ele a fonte de
verdade, não esta lista.

Alinhamento de texto (`AlignLeft`, `AlignJustify`) e `AudioLines` são da barra do
SIA e provavelmente entram junto com o `SiaTextarea` (ver
`2026-06-19-sia-textarea-ai-assist.md`), não isolados.

## Quando isso cair

Trocar os 7 imports de `lucide-react` por `Icon` no módulo e apagar este arquivo.
Os arquivos são: `OverviewSortToggle`, `VisibilityFilter`, `CycleVisibilitySelect`,
`KrEditRolesSelect`, `CycleStandbyBanner`, `SurplusBadge` e `SiaTextarea`.
