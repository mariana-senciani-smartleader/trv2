---
title: Pesquisas · product page
updated: 2026-04-18
author: allan
tags: [modules, pesquisas, product-page]
related: [../patterns/smartapp-product-pages.md, ../product/pesquisas-types.md]
---

# Pesquisas · product page

Product page em `src/modules/admin/smartapps/` seguindo o padrão `SmartAppDetail.tsx` (ver [../patterns/smartapp-product-pages.md](../patterns/smartapp-product-pages.md)).

## Estrutura de conteúdo

### 6 rich features com visuais animados próprios

Union `FeatureVisual` estende com: `builder`, `formats`, `live`, `emojis`, `actionflow`, `anon`.

Cada feature tem SVG inline com animação no hover (dispara via `.richFeatureCard:hover`). Respeitam `prefers-reduced-motion`.

### PesquisasVoiceCallout (callout único)

Substitui o default `.proCallout` via check `product.id === 'pesquisas'`. Usa `sectionBlockFlush` pra ocupar a section inteira.

Composição:

- 12 emojis flutuando animados
- Texto central sobre voz e engajamento
- 3 stats

### 4 SVGs mockup

Compõem o hero e seções intermediárias com o look-and-feel do produto.

### FAQ

Perguntas e respostas padrão do SmartAppDetail.

### `featuresTitle` e `featuresSubtitle` customizados

Sobrescrevem os defaults do Smart Connector.

## Regras de produto (CRITICAL)

Ver [../product/pesquisas-types.md](../product/pesquisas-types.md). Copy do módulo DEVE usar os 7 tipos canônicos exatos:

1. Pulse · Sentimentos
2. e-NPS · NPS
3. Clima
4. Preferência
5. Engajamento
6. Satisfação
7. Psicossocial (NR-1)

"Distribuição externa" **não é** um tipo. É um **modo de envio** que se aplica a qualquer um dos 7.
