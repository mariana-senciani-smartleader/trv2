---
title: OptionLedger · Tier 1 @smartleader/ui
updated: 2026-07-03
author: Allan Mineiro
tags: [components, design-system, sml-ui, option-ledger, navigation]
related: [../modules/rs.md, ../conventions/sml-ui-sync.md, ../conventions/sml-ui-consumer.md]
---

# OptionLedger · Tier 1 `@smartleader/ui`

Componente base **agnóstico** promovido do "Capability Ledger" do SmartApp R&S
(ver [../modules/rs.md](../modules/rs.md)). Rail vertical de opções à esquerda
(ícone + título + cor + meta) que seleciona um **painel de conteúdo livre** à direita.
Não é específico de R&S · serve qualquer master-detail (features por tema, planos,
categorias, seções de config).

## API

```ts
interface OptionLedgerItem {
  id: string;         // estável · casado com value/defaultValue, devolvido no onChange
  title: ReactNode;   // título na opção (rail)
  icon?: ReactNode;   // ícone leading (Lucide, <Icon/>, qualquer node)
  color?: string;     // cor de acento LIVRE (qualquer CSS color) · fallback = brand
  meta?: ReactNode;   // texto curto no fim da opção (ex ratio "4/11")
  content: ReactNode; // conteúdo LIVRE do painel direito quando a opção está ativa
}

interface OptionLedgerProps {
  items: readonly OptionLedgerItem[];
  value?: string;              // controlado
  defaultValue?: string;       // não-controlado (default = primeira opção)
  onChange?: (id: string) => void;
  'aria-label'?: string;       // nome acessível do rail
  className?: string;          // classe extra no wrapper (.ledger)
}
```

## Acento derivado de UMA cor

O consumidor passa **só** `color` por opção. O componente deriva 4 tons (light+dark,
via `color-mix`) e os **expõe como custom props públicas** escopadas no painel, pro
conteúdo livre acompanhar o acento:

| custom prop | uso |
|---|---|
| `--sl-ledger-bg` | tint de fundo (opção ativa / caixa do ícone) |
| `--sl-ledger-fg` | tom médio (texto secundário / ratio) |
| `--sl-ledger-strong` | tom forte (títulos / itens disponíveis) |
| `--sl-ledger-dot` | tom vívido (bolinha de status) |

Ex.: no conteúdo do painel, `color: var(--sl-ledger-strong)` já pega o acento da opção
ativa. Isso substitui as 9 classes `.ledgerAccent0..8` hardcoded que viviam no Nutshell.

## Comportamento

- **Controlado ou não-controlado** (mesmo idioma de `Tabs`/`SegmentedControl`).
- Desktop: grid rail (300px) + painel único · painel com `optionLedgerRise` na troca.
- **< 900px**: rail vira **acordeão** (conteúdo inline sob a opção ativa, chevron gira).
- `role="tablist"`/`tab`/`tabpanel` + `aria-selected`. `reduced-motion` desliga animações.
- Full-width por padrão · quem quiser estreitar passa `className` (ex. R&S usa
  `.roadmapLedgerConstrain` = max-width 75% centralizado).

## Onde vive

- Código: `sml-ui/packages/components/src/OptionLedger/` (`.tsx` + `.module.css` + `index.ts`),
  export no barrel `src/index.ts`, changeset **minor**.
- NutBook: entry `option-ledger` no grupo `navigation`
  (`apps/nutbook/src/manifest/navigation.tsx`) · 2 exemplos (controlado + defaultValue).
- Consumo Nutshell: `RoadmapSection` em `SmartAppDetail.tsx` monta os `items` e renderiza
  `<OptionLedger>`; `RoadmapPanelContent` é o conteúdo livre (fica local no produto).

## Pendência de release

Componente novo ⇒ o Nutshell precisa do pacote atualizado. Enquanto não sai o release
(0.19.0), o `dist` foi sincronizado manualmente pro `node_modules/@smartleader/ui` local
(versão segue 0.18.0, guardrail passa). Publicar via fluxo changeset → main → CI
(ver [../conventions/sml-ui-consumer.md](../conventions/sml-ui-consumer.md) e o fluxo de release).
