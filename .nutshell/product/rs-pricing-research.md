---
title: R&S · estudo de preços de mercado (ATS) e planos
updated: 2026-07-02
author: Allan Mineiro
tags: [product, rs, pricing, ats, market-research]
related: [../modules/rs.md, ../patterns/smartapp-product-pages.md]
---

# R&S · estudo de preços de mercado (ATS) e planos

Estudo pra definir os `pricingPlans` do SmartApp R&S de forma competitiva no Brasil. Deep research
multi-fonte (2026), com verificação adversarial. **Confirmado vs estimativa está marcado.**

## Achado central

Mercado de ATS/R&S é dominado por **assinatura recorrente**; os dois formatos mais comuns são
**por assento (recrutador/PEPM)** e **flat por faixa**. Enterprise é quase sempre **quote-based**
(~52% das ferramentas globais). **No Brasil o preço é opaco** · praticamente todos escondem valor
atrás de "solicitar demonstração".

## Brasil (o que é público)

| Player | Modelo | Preço | Fonte |
|---|---|---|---|
| **Abler** | faixa por vagas/mês | **Essencial "a partir de R$ 500/mês"** (≤5 vagas/mês, 50 avaliações, ≤200 colab; avaliações não inclusas). Pro/Advanced/Elite sob consulta. | ✅ público (abler.com.br/planos-e-precos) |
| **Gupy** (líder) | 3 tiers | Essential/Scale/Enterprise · **zero preço**, tudo "Solicitar demonstração" | ✅ confirmado opaco (gupy.io/precos) |
| **PandaPé** (InfoJobs) | 4 tiers por **contratações/ano** | FIT (≤10/ano, 6 users) · LITE (≤20/ano, 6 users) · FULL (20+/ano, 7 users) · Genoma (add-on) · **sem preço público**, "Solicite uma demo" | ✅ estrutura confirmada, preço não público (pandape.com/pt-br/planos, Capterra "Contact vendor") |
| Kenoby, Sólides, VAGAS, Inhire, Taqe, Compleo, Quickin | quote | **sem preço público** | não confirmado |

**Único preço BR confirmado por fonte primária: Abler R$ 500/mês.** Padrão de ancoragem no BR =
**volume** (Abler por vagas/mês, PandaPé por contratações/ano) + teto baixo de usuários.

## Internacional (referência de estrutura, US$)

| Vendor | Modelo | Preço (anual) |
|---|---|---|
| Manatal | por usuário/mês | US$ 15 / 35 / 55 ✅ |
| Zoho Recruit | por usuário/mês | Free + US$ 25 / 50 / 75 ✅ |
| JazzHR | flat/mês | US$ 75 / 269 / 420 ✅ |
| Breezy HR | flat/mês | Free + US$ 157 / 273 / 439 ✅ |
| Ashby | flat (por headcount total) | a partir de US$ 400/mês ✅ |
| Greenhouse | quote | ~US$ 6K–70K+/ano (mediana ~12,25K) ✅ |
| iCIMS | PEPM | ~US$ 6–9 por colaborador/mês ✅ |
| Lever / SmartRecruiters | quote | não publicam ✅ |

Agregados (Gartner/Software Advice): entrada ~US$70/usuário ou ~US$136 flat · mid ~US$140/usuário
ou ~US$255 flat · high ~US$335/usuário ou ~US$372 flat.

## Recomendação aplicada (planos do R&S)

Modelo: **assinatura híbrida por faixa** · entrada pública competitiva + topo quote. Ancorar a
entrada **abaixo dos R$ 500 da Abler** e **ser transparente no preço** (Essencial + Profissional
públicos) como diferencial contra a opacidade da Gupy/PandaPé.

| Faixa | Preço (R$) | Modelo/limite | Features R&S | Referência |
|---|---|---|---|---|
| **Essencial** | **R$ 299/mês** *(estimativa)* | flat · até 5 vagas ativas · 1 recrutador | vaga+IA, etapas/provas, candidatura no microsite, pareceres, funil básico | undercut Abler R$500 ✅ |
| **Profissional** | **R$ 899/mês** *(estimativa)* | vagas ilimitadas · até 5 recrutadores | + triagem IA c/ score, dashboards, CMS/portal, integrações job boards, banco de talentos | mid intl ~US$140/seat / ~US$255 flat |
| **Enterprise** | **Sob consulta** | quote / PEPM | **recrutadores e vagas ilimitados**, API aberta, multicanal, WhatsApp/SMS, RBAC granular | Greenhouse US$6K–70K+/ano · iCIMS US$6–9/colab |

> **SSO**: NÃO é diferencial de Enterprise · o Smartleader já entrega SSO por padrão a todos os
> clientes, e SSO é para os usuários internos de RH (não para candidatos). Só entraria no Enterprise
> se for federação com o IdP corporativo do cliente (SAML/LDAP/AD, projeto sob medida) · por ora
> removido do card. O diferencial Enterprise é o **ilimitado** (recrutadores/vagas/processos) + API.

Aplicado em `src/modules/admin/smartapps/data.ts` (`id: 'rs'` → `pricingPlans`). Os **valores em
R$ são estimativa de posicionamento**, não benchmark confirmado · reconfirmar com o comercial.

## Ressalvas

- Preços 2026, voláteis · revalidar antes de decisão comercial.
- **Refutados na verificação (não usar)**: gating de features por tier da Abler; lista "Workable
  US$299 / Greenhouse US$500…"; add-ons Breezy "a partir de US$165"; mediana "US$29,99".
- Converter US$→R$ ao câmbio atual e ajustar pra disposição a pagar do BR (mais baixa).
- Lacuna: ticket enterprise real de Gupy/Kenoby e mapa feature→faixa praticado no BR · só via
  propostas comerciais / reviews B2B (B2B Stack, Capterra BR).

## Fontes

gupy.io/precos · abler.com.br/planos-e-precos · pandape.com/pt-br/planos · capterra.com (PandaPé) ·
softwareadvice.com · selectsoftwarereviews.com · pin.com/blog · getpulsesignal.com.
