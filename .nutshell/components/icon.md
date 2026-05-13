---
title: Icon (DS 4.0 Tier 1)
updated: 2026-05-13
author: Allan Mineiro
tags: [components, icon, ds-4, foundations]
related: [../references/figma-ds-4.md, ../conventions/sml-ui-sync.md]
---

# Icon · `@smartleader/ui`

Primitivo de ícone com 1.172 nomes canônicos do Figma DS 4.0 type-safe. Primeiro componente registrado no grupo `Foundations` da NutBook (antes só vivia tokens lá). Suporta 2 variants visuais via prop `variant` · single (Lucide stroke) e duo (custom SVG fill).

Figma sources:
- Single · [DS 4.0 node 3463:407484 · "1.100+ Smartleader UI Icons"](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-?node-id=3463-407484)
- Duo · [DS 4.0 node 18521:817 · página duo color icons](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-?node-id=18521-817)

## Cobertura final · 2026-05-13

| Variant | Mapeado | Total | % |
|---|---:|---:|---:|
| **Single (Lucide React 1.x)** | 1.172 | 1.172 | **100%** |
| **Duo (custom SVG fill)** | 1.170 | 1.172 | **99.83%** |

**Single 100%** via 943 aliases hand-curated + suffix-flip + strip-NN rule + direct kebab→Pascal. 15 mappings finais lossy aceitos (brands sem logos no Lucide · `figma→Frame`, `youtube→Play`, `train→TrainFront`, etc.). Coverage detalhada em `.nutshell/references/figma-icons-lucide-coverage.{md,json}`.

**Duo 99.83%** · extraídos da página oficial Figma DS 4.0 via Figma REST API (script Python `sml-ui/scripts/extract-figma-duos.py`). 15 SideMenu duos migrados do Nutshell (`Inicio`, `Jornada`, `Marketplace`, etc) + 1.155 baixados em batches do canvas 18521:817. 2 ícones (`globe-slated-01/02`) sem versão duo no Figma · fallback automático pra single.

## Arquitetura

**Lucide é first-class · duo é fallback-aware:**

1. Override manual (`iconMap.overrides.ts`) → Lucide específico (escape hatch)
2. Variant `duo` + duo registrado → SVG custom (lazy-loaded)
3. Variant `single` (default) ou fallback → Lucide auto-mapped
4. Sem nada → placeholder dashed (defensive · nunca aparece em runtime hoje)

**Bundle · lazy-loaded duos:**

Cada arquivo `Icon/duo/<name>.tsx` é `React.lazy(() => import(...))` no `duoIconMap.generated.ts`. Bundle inicial do `@smartleader/ui` só inclui o mapa de chunks · cada duo SVG (~3-15KB) é baixado under-demand quando user renderiza `<Icon variant="duo" />`. Vite/Rollup gera 1 chunk por arquivo.

Resultado:
- `dist/index.js` (sml-ui) · 828KB / **203KB gzip** (era 3.8MB pre-lazy)
- NutBook bundle · 1.77MB / **481KB gzip** (era 4.6MB pre-lazy)
- Single icons (Lucide) · externalize via peer dep · zero cost se consumer já usa Lucide

## Arquivos

```
sml-ui/packages/components/src/Icon/
├── Icon.tsx                    # <Icon /> · forwardRef · Suspense wrapper pra duo
├── Icon.module.css             # placeholder styling (opacity + color)
├── types.ts                    # IconName, IconVariant, IconProps
├── resolveIcon.ts              # chain: override → duo → lucide → unmapped
├── iconMap.overrides.ts        # manual · vazio inicialmente
├── iconMap.generated.ts        # auto · 514 Lucide imports static + map (1.172)
├── duoIconMap.generated.ts     # auto · React.lazy() pra 1.170 duos · auto-discovery
├── _data.generated.ts          # ICON_NAMES + ICON_CATEGORIES as const
├── duo/                        # 1.170 .tsx · 1 SVG fill por ícone
│   ├── home-01.tsx
│   ├── flag-04.tsx
│   ├── ...
│   └── youtube.tsx
└── index.ts                    # barrel
```

## Regenerar

**Quando muda Figma DS (nomes, paths, nodeIds):**

```bash
cd ../sml-ui

# 1. Single mapping · regenera figma-icons-lucide-coverage.{json,md}
python3 scripts/generate-icon-coverage.py

# 2. Extrair duos novos (requer FIGMA_TOKEN com scope file_content:read)
export FIGMA_TOKEN=fig_...
python3 scripts/extract-figma-duos.py    # idempotente · pula os que já existem

# 3. Regen TS files (ICON_NAMES + iconMap + duoIconMap auto-discovery)
python3 scripts/generate-icon-data.py

# 4. Validate
cd packages/components && npm run typecheck
cd ../../apps/nutbook && npm run typecheck

# 5. Push pro Nutshell
cd ../../packages/components && yalc push
```

**Inputs · `smartleader-nutshell/.nutshell/references/`:**
- `figma-icons-3463-407484.json` · 1.172 nomes verbatim do single
- `figma-icons-nodeids.json` · single name → nodeId
- `figma-icons-duo-nodeids.json` · duo name → nodeId (1.171 entries · diff de 1 com single)
- `figma-icons-lucide-coverage.json` · Figma→Lucide map (regenerado pelo coverage script)

## Política de overrides

Pra trocar mapping específico:

```ts
// sml-ui/packages/components/src/Icon/iconMap.overrides.ts
import { Megaphone } from "lucide-react";
import type { LucideIconComponent } from "./iconMap.generated.js";
import type { IconName } from "./types.js";

export const ICON_OVERRIDES: Partial<Record<IconName, LucideIconComponent>> = {
  "announcement-01": Megaphone,  // sobrescreve mapping default
};
```

Override tem precedência sobre generated. Logado em `data-icon-source="override"` no SVG render.

Pra trocar duo · adicionar/substituir arquivo em `Icon/duo/<name>.tsx`. Auto-discovery pega no próximo regen.

## API

```tsx
import { Icon, ICON_CATEGORIES, type IconName, type IconVariant } from '@smartleader/ui';

// Single (default) · Lucide stroke clean
<Icon name="arrow-up" />                                    // size=24, currentColor
<Icon name="rocket-01" size={20} />                         // size em px
<Icon name="zap" color="var(--sl-warning-500)" />           // cor explícita
<Icon name="zap" strokeWidth={1.5} />                       // stroke decimal
<Icon name="alert-triangle" title="Atenção" />              // role="img" + screen reader

// Duo · SVG fill com 0.12 opacity + main shape · padrão SideMenu
<Icon name="home-01" variant="duo" />
<Icon name="users-02" variant="duo" size={32} color="var(--sl-brand-500)" />

// Decorativo (default) · aria-hidden, screen reader pula
<button>
  <Icon name="check" /> Confirmar
</button>

// Iterar catálogo
{ICON_CATEGORIES.map((cat) => (
  <section key={cat.name}>
    {cat.icons.map((name) => <Icon name={name} variant="duo" />)}
  </section>
))}
```

**Quando usar cada variant:**
- `single` · inline em botões, formulários, badges, texto · peso visual leve
- `duo` · SideMenu, empty states, onboarding, hero icons · peso visual

## Acessibilidade

- Sem `title` · ícone é decorativo · `aria-hidden` automático
- Com `title` · vira `role="img"` · screen reader anuncia o texto
- Cor herda via `currentColor` por default · respeita o foreground do parent (dark mode safe)

## NutBook

Entry `Foundations / Icon` (primeiro do grupo) com 6 tabs:

1. **Catálogo** · gallery 1.172 ícones em 19 categorias com search + toggle single/duo + click-to-copy snippet
2. **Sizes** · 14/16/20/24/32/48 grid
3. **Cor e stroke** · tokens cor + decimal strokeWidth
4. **Variant · single/duo** · side-by-side com explicação de quando usar cada
5. **Acessibilidade** · decorativo vs `title`
6. **Lossy mappings** · 15 brands/transit/etc que mapeiam pra Lucide próximo (não exato)

Toggle Duo no header da gallery filtra · mostra só os 1.170 ícones que têm duo registrado.

## Sync com sml-ui

Componente vive em `sml-ui` (não tem cópia no Nutshell). Yalc pega mudanças live. Política Nutshell-empurra · qualquer evolução nasce aqui na decisão de design e o código nasce direto no `sml-ui`.

⚠ **Bug histórico do yalc** (fixado 2026-05-13): `yalc push` em `packages/components` auto-injetava `@smartleader/ui` como self-dep. Root cause: `~/.yalc/installations.json` listava `packages/components` como consumer. Fix · removido do registry global + pre-commit hook versionado em `sml-ui/scripts/git-hooks/pre-commit` (instalado via postinstall) bloqueia commits com `file:.yalc/`.

## Trade-offs documentados

- **15 mappings lossy** (single) · brands sem logos no Lucide vão pro semantic match (`figma→Frame`, `youtube→Play`, `chrome-cast→Cast`). Se paridade visual exata for crítica, usar `iconMap.overrides.ts` com SVG custom.
- **2 ícones sem duo** · `globe-slated-01/02` · Figma DS 4.0 não tem versão duo. Fallback automático pra single.
- **3 ícones extras só na página duo do Figma** · `align-top-arrow-01/02` foram renomeados pra `align-top-01/02` (assumido mesmo glyph entre páginas). `check-double` deletado · não tem equivalent single.
