---
title: SmartApp product pages · shared patterns
updated: 2026-04-18
author: allan
tags: [patterns, smartapps, product-page]
related: [../modules/smart-connector.md, ../modules/pesquisas.md]
---

# SmartApp product pages · shared patterns

Todos os produtos em `src/modules/admin/smartapps/` compartilham a estrutura `SmartAppDetail.tsx` + `data.ts`. Cada produto declara seu conteúdo via objeto `SmartAppProduct`, e a UI renderiza blocos de seção reutilizáveis.

## Section block variants

Cada `<section className={styles.sectionBlock + variant}>` tem um fundo distinto:

- `sectionBlockGlow` · fundo com circuit SVG + ellipse glow (overview block)
- `sectionBlockSoft` · gradient + dot-grid pattern (features block)
- `sectionBlockPlain` · fundo neutro com radial bloom (pricing/proCallout)
- `sectionBlockTinted` · `bg-secondary` (FAQ/steps)
- `sectionBlockFlush` · `padding: 0`, conteúdo edge-to-edge (ex: Pesquisas voiceCallout ocupa a section toda)

## Feature visuals (`FeatureVisual` type)

Cada feature em `SmartAppFeature` pode ter `title` + `description` + `visual`. O `visual` mapeia pra um SVG inline com animação de hover.

### Variantes atuais (union `FeatureVisual`)

- **Smart Connector**: `bi`, `code`, `realtime`, `monitor`, `security`, `sync`
- **Pesquisas**: `builder`, `formats`, `live`, `emojis`, `actionflow`, `anon`
- Mapeamentos soltos: `insight`, `game`, `assistant`, `shop` reaproveitam gradients/animações existentes

### Para adicionar um visual novo

1. Estender o union `FeatureVisual` em `data.ts`
2. Adicionar entrada em `FEATURE_VARIANT_CLASS` (map pra classe CSS do gradient) em `SmartAppDetail.tsx`
3. Adicionar `case` no switch `FeatureVisualArt` com o SVG e `className` nos elementos animáveis
4. CSS: gradient `.featureVisualX` + override dark + classes de animação com triggers no `richFeatureCard:hover`
5. Adicionar as novas classes de animação ao bloco `@media (prefers-reduced-motion: reduce)` pra desligar

## Product-specific callouts

Entre features e FAQ, por padrão renderiza:

- `PricingSection` (se o produto tem `pricingPlans`). Ex: Smart Connector.
- `.proCallout` genérico (senão). Pills de features `proOnly`.

Um produto pode substituir isso por um callout único via check `product.id === '<id>'`. Exemplo: `PesquisasVoiceCallout` tem 12 emojis flutuando animados + texto de voz/engajamento + 3 stats. Usa `sectionBlockFlush` pra ocupar a seção inteira.

## Title/Subtitle customization

`SmartAppProduct` aceita campos opcionais:

- `featuresTitle?` e `featuresSubtitle?` · sobrescrevem o cabeçalho da features section (fallback: strings genéricas do Smart Connector)

## Produtos com conteúdo específico documentado em memória

- **Pesquisas**: ver [../product/pesquisas-types.md](../product/pesquisas-types.md) pros 7 tipos canônicos.
