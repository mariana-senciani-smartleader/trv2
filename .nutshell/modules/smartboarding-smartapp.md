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
| Ilimitado | R$ 4.890,00 | R$ 58.680,00 | uso justo (100% do quadro ativo/ano) | · | Para alto volume |

- Contrato anual, pagamento mensal, implantação grátis em todos.
- **Todos os planos têm o módulo completo** (decisão Allan, 2026-09-30): o que muda é só a franquia
  e o valor da admissão extra. Nada de "Não inclui" por plano.
- Franquia anual de uso livre, zera ao fim do ciclo de 12 meses.
- **Excedente só por pacote** (decisão Allan, 2026-09-30): acabou a franquia, o cliente contrata
  pacotes +10/+25/+50/+100 admissões pelo valor de excedente do plano ativo (modelo CAP do
  Connector). Não existe cobrança automática por admissão avulsa. Ilimitado não tem pacote.
- **Sem formulário de lead** (decisão Allan): o cliente já está logado · contratar = modal de
  confirmação do `PricingSection` + aceite obrigatório dos termos e da política de uso justo.

## Onde vive

- `smartapps/smartboarding/plans.ts` · **fonte única de preços** (`SMARTBOARDING_PLANS`) + helpers
  (`annualCost`, `toPricingPlans`, `extraAdmissionPackages`). Reajuste = editar só aqui.
- `smartapps/smartboarding/SmartboardingPricingExtras.tsx` · tabela comparativa (só o que muda:
  valor mensal, franquia, admissão extra, módulo completo, implantação · sem linha de valor anual),
  bloco "Incluso em todos os planos" e simulador, via `PricingSection.renderExtra`.
- Simulador mostra **custo mensal** (anual ÷ 12) e custo médio por admissão · anual assusta.
- Regras da franquia (uso livre, ciclo de 12 meses, pacotes extras, upgrade) vivem na **FAQ**
  ("Como funciona a franquia anual?"), não em bloco próprio.
- `smartapps/sections/` · `PlanComparisonTable`, `PlanSimulator`
  (genéricos, Fase 1 local · candidatos a promover pro `@smartleader/ui`).
- `smartapps/panels/AdmissionUsagePanel.tsx` · aba Uso (ciclo, franquia + extras, alerta ≥85%,
  gráfico mensal, "Abrir Onboarding", "Fazer upgrade"). Cobrança reusa `BillingPanel` com copy
  de admissões (`packageTypeLabel`, `packageModalCopy`).
- `smartapps/smartboarding/mock.ts` · consumo (~87% da franquia) e extrato mock gerados na 1ª
  contratação · em produção vem do backend de metering.

## Flags novas no `SmartAppProduct` / `PricingPlan`

- `admissionPricing` · liga seções da franquia + gestão de uso quando contratado.
- `PricingPlan.badge` / `excludes` / `featured` · selo custom, lista "Não inclui", borda de marca.
- `PricingSection`: `renderExtra`, `successText`, `termsLabel`, `fluid` (cards dividem a largura).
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

- Link real dos termos de uso / política de uso justo.
