---
title: SmartBoarding · product page no SmartApps (Admissão Digital & Onboarding)
updated: 2026-09-30
author: Allan Mineiro
tags: [modules, smartboarding, smartapps, product-page, pricing, franquia]
related: [../patterns/smartapp-product-pages.md, ./smartboarding.md, ./smart-connector-billing.md]
---

# SmartBoarding · product page no SmartApps

Vitrine comercial do módulo [Onboarding](./smartboarding.md) no catálogo SmartApps
(`id: 'smartboarding'`, `iconName: 'smartboarding'`, ícone Lucide `UserRoundPlus`).
Mesmo padrão `SmartAppDetail.tsx` + `data.ts` dos outros produtos.

## Modelo comercial · franquia anual + pacotes extras

| Plano | Mensal | Anual | Admissões/ano | Admissão extra | Selo |
|---|---|---|---|---|---|
| Starter | R$ 249,90 | R$ 2.998,80 | 60 | R$ 69,90 | Para começar |
| Essencial | R$ 1.290,00 | R$ 15.480,00 | 240 | R$ 54,90 | · |
| Profissional | R$ 2.290,00 | R$ 27.480,00 | 600 | R$ 44,90 | Mais escolhido (destaque) |
| Ilimitado | R$ 4.890,00 | R$ 58.680,00 | sem franquia, teto de 100% do quadro ativo/ano | · | Para alto volume |

- Contrato anual, pagamento mensal, implantação grátis em todos.
- **Todos os planos têm o módulo completo** (decisão Allan, 2026-09-30): o que muda é só a franquia
  e o valor da admissão extra. Nada de "Não inclui" por plano.
- Franquia anual de uso livre, zera ao fim do ciclo de 12 meses.
- **Excedente só por pacote** (decisão Allan, 2026-09-30): acabou a franquia, o cliente contrata
  pacotes +10/+25/+50/+100 admissões pelo valor de excedente do plano ativo (modelo CAP do
  Connector). Não existe cobrança automática por admissão avulsa. Ilimitado não tem pacote.
- **Sem formulário de lead** (decisão Allan): o cliente já está logado · contratar = modal de
  confirmação do `PricingSection` + aceite obrigatório "Li e concordo com as **condições de
  contratação**", onde o trecho em negrito é um link que abre as condições num diálogo acima do
  modal (`SMARTBOARDING_CONTRACT_TERMS` em `plans.ts`). Não deixar o texto aberto direto no modal.
- **Nunca pedir aceite de documento ausente** (Allan, 2026-09-30): o checkbox antigo citava "termos
  de uso" sem link nem texto. Se um dia existir documento jurídico, o link passa a apontar pra ele.
- **Sem o termo "uso justo"** (Allan: "esquisito"): falar direto "até 100% do quadro ativo por ano"
  (cards, rodapé, FAQ, condições) e "teto anual" na gestão de uso do Ilimitado.

## Onde vive

- `smartapps/smartboarding/plans.ts` · **fonte única de preços** (`SMARTBOARDING_PLANS`) + helpers
  (`annualCost`, `toPricingPlans`, `extraAdmissionPackages`). Reajuste = editar só aqui.
- `smartapps/smartboarding/SmartboardingPricingExtras.tsx` · rodapé dos planos,
  bloco "Tudo isso em qualquer plano" (2 colunas por fase · Admissão digital e Onboarding, ícone + hint · `SMARTBOARDING_INCLUDED_GROUPS`) e simulador, via `PricingSection.renderExtra`.
- Simulador mostra **custo mensal** (anual ÷ 12) e custo médio por admissão · anual assusta.
- Regras da franquia (uso livre, ciclo de 12 meses, pacotes extras, upgrade) vivem na **FAQ**
  ("Como funciona a franquia anual?"), não em bloco próprio.
- `smartapps/sections/` · `PlanSimulator` (genérico, Fase 1 local · candidato a promover pro `@smartleader/ui`).
- **Sem tabela comparativa** (Allan, 2026-09-30): com todos os planos com o módulo completo, a tabela
  só repetia os cards (valor, franquia, admissão extra, implantação). Removida junto com o
  `PlanComparisonTable`. Se um dia os planos voltarem a diferir em recurso, reavaliar.
- `smartapps/panels/AdmissionUsagePanel.tsx` · aba Uso (ciclo, franquia + extras, alerta ≥85%,
  gráfico mensal, "Fazer upgrade", admissões extras). Cobrança reusa `BillingPanel` com copy
  de admissões (`packageTypeLabel`, `packageModalCopy`).
- `smartapps/smartboarding/mock.ts` · consumo (~87% da franquia) e extrato mock gerados na 1ª
  contratação · em produção vem do backend de metering.

## Flags novas no `SmartAppProduct` / `PricingPlan`

- `admissionPricing` · liga seções da franquia + gestão de uso quando contratado.
- `PricingPlan.badge` / `excludes` / `featured` · selo custom, lista "Não inclui", borda de marca.
- `PricingSection`: `renderExtra`, `successText`, `terms`, `fluid` (cards dividem a largura).
- `TrustStrip` voltou a renderizar `product.trust` (estava declarado e sem render) · aparece também no R&S.

## Feature visuals próprios (`sb*`)

6 artes inline em `FeatureVisualArt` (design-squad visual-generator): `sbDocs` (celular envia RG e
comprovante), `sbSign` (traço de assinatura + OTP + escudo), `sbEsocial` (CPF/NIS/data validam +
selo), `sbChecklist` (RH, Gestor, Colab.), `sbTrail` (Dia 1 → Sem. 1 → 30 dias), `sbFollowUp`
(anel 72% + timeline). Gradientes `.featureVisualSb*` com override dark, animações no hover do
`.richFeatureCard` e bloco `prefers-reduced-motion` (estado final estático).

## Mídia do overview (carrossel)

4 SVGs 960×540 em `public/assets/images/smartapps/smartboarding/` (mesmo idioma de `rs/*.svg`),
especificados pelo design-squad ui-engineer a partir do módulo real: `admissions-pipeline`,
`onboarding-process-builder`, `digital-signature-evidence`, `collaborator-player`.
Dados fictícios · "x de 13" é ilustrativo (o admitido real só tem status).

## Pendências

- Documento jurídico formal (termos de uso) · quando existir, linkar no modal de contratação.
