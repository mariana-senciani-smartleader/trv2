---
title: Icon (DS 4.0 Tier 1)
updated: 2026-05-12
author: Allan Mineiro
tags: [components, icon, ds-4, foundations]
related: [../references/figma-ds-4.md, ../conventions/sml-ui-sync.md]
---

# Icon · `@smartleader/ui`

Primitivo de ícone com 1.172 nomes canônicos do Figma DS 4.0 type-safe. Primeiro componente registrado no grupo `Foundations` da NutBook (antes só vivia tokens lá).

Figma source · [DS 4.0 node 3463:407484 · "1.100+ Smartleader UI Icons"](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-?node-id=3463-407484)

## Arquitetura

Híbrido Lucide + custom (decisão Allan 2026-05-12):

- **585 ícones (49.9%)** mapeiam direto pra Lucide React 1.x via auto-mapping (heurística kebab→PascalCase + 80 aliases hand-curated).
- **587 ícones (50.1%)** ainda sem Lucide equivalente · renderiza placeholder dashed square com question mark. Backlog fase 2 · custom SVGs extraídos do Figma.

Type union é completa · todos os 1.172 nomes são válidos no `name` prop, mesmo os que renderizam placeholder. Auto-complete + narrow funciona em consumers.

## Arquivos

```
sml-ui/packages/components/src/Icon/
├── Icon.tsx                # <Icon /> · forwardRef · 1 SVG fallback inline
├── Icon.module.css         # só placeholder styling (opacity + color)
├── types.ts                # IconName, IconProps
├── resolveIcon.ts          # overrides → generated → unmapped
├── iconMap.overrides.ts    # manual · vazio inicialmente
├── iconMap.generated.ts    # auto · 585 imports Lucide + map
├── _data.generated.ts      # ICON_NAMES (1172) + ICON_CATEGORIES (19) as const
└── index.ts                # barrel
```

## Regenerar dados

Quando muda a referência (Figma DS update) ou as regras do mapper:

```bash
cd ../sml-ui
python3 scripts/generate-icon-data.py
```

Lê de:
- `smartleader-nutshell/.nutshell/references/figma-icons-3463-407484.json` · 1.172 nomes verbatim
- `smartleader-nutshell/.nutshell/references/figma-icons-lucide-coverage.json` · Figma→Lucide map

Reescreve `_data.generated.ts` + `iconMap.generated.ts`. `iconMap.overrides.ts` é hand-edit (não tocado pelo script).

## Política de overrides

Quando aparecer auto-match ruim OU usuário precisa de um ícone unmapped urgente:

```ts
// sml-ui/packages/components/src/Icon/iconMap.overrides.ts
import { Megaphone } from "lucide-react";
import type { LucideIconComponent } from "./iconMap.generated.js";
import type { IconName } from "./types.js";

export const ICON_OVERRIDES: Partial<Record<IconName, LucideIconComponent>> = {
  "announcement-01": Megaphone,  // fallback temporário até existir SVG custom
};
```

Override tem precedência sobre generated. Logado em `data-icon-source="override"` no SVG render.

## Cobertura por categoria

| Categoria | Lucide | Total | % |
|---|---:|---:|---:|
| Arrows | ~85 | 92 | ~92% |
| General | ~140 | 193 | ~73% |
| Communication | ~40 | 58 | ~69% |
| Users | ~28 | 41 | ~68% |
| Files | ~38 | 57 | ~67% |
| Editor | ~65 | 104 | ~63% |
| Security | ~22 | 36 | ~61% |
| Education | ~18 | 31 | ~58% |
| Media & devices | ~60 | 108 | ~56% |
| Finance & eCommerce | ~42 | 79 | ~53% |
| Weather | ~25 | 52 | ~48% |
| Maps & travel | ~22 | 45 | ~49% |
| Time | ~13 | 28 | ~46% |
| Shapes | ~11 | 25 | ~44% |
| Images | ~12 | 29 | ~41% |
| Alerts & feedback | ~9 | 26 | ~35% |
| Development | ~15 | 57 | ~26% |
| Layout | ~8 | 63 | ~13% |
| **Charts** | **0** | **49** | **0%** |

Charts/Layout têm gap estrutural · vocabulário UUI não compõe no Lucide (`bar-chart-square-up`, `layout-alt-01..04`). Numbered variants (`foo-01..08`) só têm um equivalente Lucide quando muito · 231 nomes com sufixo `-NN` são gap natural.

Cobertura precisa em `.nutshell/references/figma-icons-lucide-coverage.{md,json}`.

## API

```tsx
import { Icon, ICON_CATEGORIES, type IconName } from '@smartleader/ui';

<Icon name="arrow-up" />                                    // size=24, currentColor
<Icon name="rocket-01" size={20} />                         // size em px
<Icon name="zap" color="var(--sl-warning-500)" />           // cor explícita
<Icon name="zap" strokeWidth={1.5} />                       // stroke decimal
<Icon name="alert-triangle" title="Atenção" />              // role="img" + screen reader

// Decorativo (default) · aria-hidden, screen reader pula
<button>
  <Icon name="check" /> Confirmar
</button>

// Iterar catálogo
{ICON_CATEGORIES.map((cat) => (
  <section key={cat.name}>
    {cat.icons.map((name) => <Icon name={name} />)}  {/* name narrow pra IconName */}
  </section>
))}
```

## Acessibilidade

- Sem `title` · ícone é decorativo · `aria-hidden` automático.
- Com `title` · vira `role="img"` · screen reader anuncia o texto.
- Cor herda via `currentColor` por default · respeita o foreground do parent (dark mode safe).

## Bundle

Vite externaliza `lucide-react` como peer no `@smartleader/ui`. Quando consumer importa `<Icon />`, o bundler do consumer puxa os 301 Lucide components únicos do mapping (~30-40 KB gzipped). Quem nunca usa Icon não paga · tree-shake remove o módulo todo.

## NutBook

Entry `Foundations / Icon` · 6 exemplos · `Catálogo completo` é o showcase replicando a página doc Figma (search por nome, click pra copiar snippet `<Icon name="..." />`, badge laranja pros unmapped).

## Backlog

- **Fase 2** · custom SVGs pros 587 unmapped · prioridade Charts (0%) e Layout (13%).
- **Suffix-flip rule** · `check-square` ↔ `SquareCheck` no auto-mapping subiria coverage pra ~65%.
- **Numbered variants policy** · `bell-01..04` poderiam todos apontar pro mesmo `Bell` (lossy) OU ganhar SVGs próprios (fiel ao Figma) · decisão pendente quando começarem a aparecer demanda real.

## Sync com sml-ui

Componente vive em `sml-ui` (não tem cópia no Nutshell). Yalc pega mudanças live. Política Nutshell-empurra · qualquer evolução nasce aqui na decisão de design e o código nasce direto no `sml-ui`.
