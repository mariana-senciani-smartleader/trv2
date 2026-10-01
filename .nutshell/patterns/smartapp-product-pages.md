---
title: SmartApp product pages · shared patterns
updated: 2026-09-30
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
- **R&S**: `rsJobAi`, `rsStages`, `rsExam`, `rsReview`, `rsApply`, `rsFunnel` (arte própria · não reusa a de outros apps)
- **SmartBoarding**: `sbDocs`, `sbSign`, `sbEsocial`, `sbChecklist`, `sbTrail`, `sbFollowUp` (arte própria)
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

## Roadmap / cobertura por tema ("Em breve") · R&S

Padrão novo (2026-06-30) para produtos apresentados por **capacidade** e não por preço.
Data-driven, opcional, sem impacto nos produtos existentes:

- `SmartAppProduct.roadmap?: RoadmapGroup[]` · grupos por tema, cada `RoadmapItem` tem `soon?`
  (`true` → selo "Em breve", ausente → "disponível agora" com check verde).
- `SmartAppProduct.trust?: TrustItem[]` · faixa compacta de robustez/segurança (chips).
- Render: `RoadmapSection` + `TrustStrip` (locais em `SmartAppDetail.tsx`), gated por **presença**
  dos campos (não por `id`), em `sectionBlockTinted`, entre features e pricing.
- `RoadmapGroup.icon` é chave string mapeada em `ROADMAP_THEME_ICONS` (Lucide) no `SmartAppDetail.tsx`.
- **"Em breve" nunca leva data** · é só selo (decisão de produto, evita promessa de prazo).
- CSS `.roadmap*` / `.trust*` em `smartappDetail.module.css` · só tokens, dark + reduced-motion.

Ver [../modules/rs.md](../modules/rs.md).

`iconName` atual: `pesquisas | marketplace | jornada | sia | connector | rs | smartboarding`.

## Planos de créditos mensais · SIA

Produto com `creditPricing`: cards vêm de `toSiaPricingPlans(period)` (toggle mensal/anual no `toolbar` do `PricingSection`, números em destaque via `PricingPlan.stats`), recargas + simulador no `renderExtra`, e abas Uso · Extrato · Cobrança. Ver [../modules/sia-credits-billing.md](../modules/sia-credits-billing.md).

## Franquia anual + pacotes extras · SmartBoarding

Produtos com franquia (admissões/ano) usam `admissionPricing` + config numérica central
(`smartboarding/plans.ts`), `PricingSection.renderExtra` pro bloco "incluso em todos" + simulador e
`AdmissionUsagePanel` + `BillingPanel` (copy parametrizada) no estado contratado.
Ver [../modules/smartboarding-smartapp.md](../modules/smartboarding-smartapp.md).

## Produtos com conteúdo específico documentado em memória

- **Pesquisas**: ver [../product/pesquisas-types.md](../product/pesquisas-types.md) pros 7 tipos canônicos.
- **R&S**: ver [../modules/rs.md](../modules/rs.md) · vitrine + roadmap "Em breve" + planos.
- **SmartBoarding**: ver [../modules/smartboarding-smartapp.md](../modules/smartboarding-smartapp.md) · franquia anual, simulador, pacotes extras.
