---
title: SIA · regras de créditos, caps e billing
updated: 2026-10-01
author: Allan Mineiro (estudo Inspector Gadget)
tags: [module, sia, billing, credits, caps, smartapps]
related: [../product/sia-pricing-research.md, ../product/sia-ai-catalog.md, ./smart-connector-billing.md, ../patterns/smartapp-product-pages.md]
---

# SIA · regras de créditos, caps e billing

Regras de medição, consumo, recarga e limites dos planos da SIA, e o que muda na página do SmartApps. Preços e planos em [sia-pricing-research](../product/sia-pricing-research.md); custo de cada ação em [sia-ai-catalog](../product/sia-ai-catalog.md).

## Princípio

```
créditos da ação = ceil((tokens_entrada + 5 x (tokens_saida + tokens_raciocinio)) / 10.000)   // mínimo 1
saldo = créditos do plano (mês corrente) + recargas válidas
```

- O saldo é **da empresa** (pool), não do usuário. Todos os habilitados consomem do mesmo saldo.
- Cada ação tem preço fixo no catálogo; o backend registra o custo real em tokens para auditoria e recalibração trimestral.
- Leitura de relatório já gerado (cache) é grátis. Regenerar consome de novo.
- Falha da IA não consome (hoje relatórios descontam mesmo quando falham: corrigir).

> **Créditos são estimativa mínima** (Jorge Lima e Allan, 2026-10-01): não prometer equivalência
> crédito x palavra. Cada tokenizador conta diferente, a contagem muda com idioma e acentos, e modelos
> novos podem usar ~30% mais tokens na mesma ação. Na tela: custo "a partir de X créditos",
> quantidades "até N", simulador como "estimativa mínima".

## Regras de consumo

| Caso | Conta |
|---|---|
| Créditos do plano | renovam no dia de aniversário; não acumulam para o mês seguinte |
| Plano anual | pool mensal igual; 2 meses grátis no preço |
| Recarga | validade de 6 meses; consumida depois do saldo do plano |
| Ordem de consumo | plano do mês, depois recarga mais antiga |
| Saldo insuficiente para a ação | ação bloqueada com CTA de recarga; nunca cobra parcial |
| Ação automática (resumo de 1:1 concluída) | não consome |
| Upgrade no meio do ciclo | créditos do plano novo liberados na hora, cobrança pró-rata |
| Downgrade | vale no próximo ciclo; recargas continuam válidas |
| Grátis | 20 créditos/mês, 3 habilitados, sem recarga (upgrade para comprar) |

## Caps e controles

> **Decisão Allan (2026-10-01):** recursos iguais em todos os planos pagos (todas as ações, Auto-CAP,
> assistentes personalizados, base de conhecimento, limite por usuário). Por plano mudam só créditos,
> usuários habilitados, "acesso para todos" (Business e Enterprise, eixo de usuários) e o comercial do
> Enterprise (excedente R$ 1,05, condições sob medida). A tabela abaixo é a proposta original do estudo.
> **[decisão pendente]** validar custo da base de conhecimento e dos assistentes no Essencial (margem).

| Controle | Essencial | Profissional | Business | Enterprise |
|---|---|---|---|---|
| Usuários habilitados na SIA | 20 | 100 | 400 | ilimitado |
| Tolerância de habilitados | +10% | +10% | +10% | · |
| "Acesso para todos" (sem habilitação individual) | não | não | sim | sim |
| Limite de créditos por usuário/mês (admin define) | opcional | opcional | opcional | opcional, por área |
| Auto-recarga com teto mensal (Auto-CAP) | não | sim | sim | sim |
| Assistentes / skills personalizadas | · | 1 | 5 | sob medida |
| Base de conhecimento própria | · | · | 1 GB | sob medida |
| Excedente pós-pago | · | · | · | R$ 1,05/crédito |

**Alertas ao admin:** 50%, 80% e 100% do saldo (e-mail + notificação). Com Auto-CAP: aviso a cada recarga e ao bater o teto.

**Sugestão de upgrade (automática):** quando plano + recargas do mês passam do preço do plano de cima, ou consumo > 100% do plano em 2 meses seguidos. Pontos de virada (com +50% de créditos, 2026-10-01): Essencial ~221 cr, Profissional ~826 cr, Business ~2.451 cr. Estudo original: ~190, ~660, ~2.010.

## Guardrails técnicos (proteger margem)

Achados no código `sml-ai` que precisam fechar antes de lançar créditos:

- Débito hoje é "1 prompt" para tudo e vários fluxos não debitam: `/performance`, `/insights-1a1`, `/training`, `/parse-pdf`, `/v2/stt`. Todos passam a debitar pelo catálogo.
- Decremento sem lock (`deduct_prompt_count.go`): trocar por débito atômico com ledger.
- Histórico do chat reenviado inteiro a cada turno (`context.go`, `Limit: -1`): limitar janela ou resumir.
- Sem rate limit, sem limite de tamanho de pergunta, `storage_limit` não aplicado, web search ligado no editor.
- `quantity_prompts` e `history_credit` viram o ledger de créditos: usar `ai_usage_events` (já existe na branch `huawei`) como fonte de custo real.
- Bugs do Laravel: `saveUsersSmlai` em lote bloqueia plano com limite; `inactiveSmlAIUsers` sem `orderBy`; `saveSmlAiHistoryCredit` sem filtro de `addon_id`.

## Implicação no frontend (nutshell)

Página `/smartapps` → produto SIA (`data.ts`, hoje Básico 200 prompts + PRO sob consulta).

- `pricingPlans`: 5 cards via `PricingSection` (Grátis, Essencial, Profissional com `recommended`, Business, Enterprise com `ctaLabel: 'Falar com consultor'`). `SegmentedControl` mensal/anual.
- **Modal "Como funcionam os créditos"** (`Modal` + `HelpIcon` no card): definição do crédito, tabela do catálogo e "o que cabe no seu plano".
- **Simulador** (`sections/PlanSimulator.tsx`): o cliente escolhe quantas ações por mês (relatórios, PDIs, análises) e o simulador indica o plano e se precisa de recarga.
- **Painel de uso** (novo `SiaUsagePanel`, base `UsagePanel`): saldo com `SemicircleGauge` ou `StackedProgressBar` (plano × recarga), consumo por módulo em `StackedBarChart`, top usuários, histórico diário em `LineChart`, previsão de fim de saldo.
- **Recarga** (base `CapContractModal`): pacotes 100/300/1.000, aceite de termos, recibo (`Receipt`).
- **Extrato** (base `BillingPanel`): ledger de débitos por ação, usuário e módulo; export.
- Na hora da ação no produto: mostrar o custo ("8 créditos") no botão e o saldo restante; bloquear com CTA quando faltar.

Tipos sugeridos (novos em `data.ts`):

```ts
type SiaCreditPlan = PricingPlan & { credits: number; seats: number | 'unlimited'; pricePerCredit: number }
type SiaCreditPack = { id: string; credits: number; price: number; validityMonths: 6 }
type SiaUsageData = { planCredits: number; packCredits: number; used: number; renewsAt: string; byModule: Record<string, number>; alerts: Array<50 | 80 | 100> }
type SiaLedgerEntry = { at: string; userId: number; action: string; module: string; credits: number; source: 'plan' | 'pack' }
```

## Decisões pendentes

- **[decisão pendente]** preços finais após conferir a fatura real OpenAI/Anthropic.
- **[decisão pendente]** créditos acumulam 1 mês ou não (recomendação: não, recarga cobre).
- **[decisão pendente]** regra de transição da carteira (recomendação: piso = valor atual com bônus de créditos; alta máx. +30% no 1º ano).
- **[decisão pendente]** enquadramento de cada cliente atual em um plano (fase app/api), por volumetria, usuários e valor pago hoje.
- **[decisão pendente]** premissa de usuários habilitados (5% da base) a validar com o comercial.

## Onde vive (frontend, 2026-10-01)

Página `/smartapps` → SIA. Tudo mock (sem backend de créditos); trocar pela API = substituir `sia/mock.ts`.

- `src/modules/admin/smartapps/sia/plans.ts` · **fonte única**: `SIA_PLANS` (Básico, Essencial, Profissional, Business, Enterprise, com `caps`), `SIA_CREDIT_PACKS`, catálogo `SIA_ACTIONS` (créditos + plano mínimo + linha do card), `SIA_ROADMAP` (Em breve), `SIA_PLAN_EXAMPLES`, equivalências, `SIA_ALERT_THRESHOLDS`, condições (`SIA_CONTRACT_TERMS`, `SIA_PACK_TERMS`). Helpers:
  - `toSiaPricingPlans(period)` · cards mensal/anual (anual = 10× mensal, exibido ÷ 12). Básico lista os recursos dele; cards pagos mostram **só o que muda** (créditos e usuários nos stats, "acesso para todos" no Business/Enterprise, "sob medida" no Enterprise). Tudo que é comum aos pagos (recursos, Auto-CAP, assistentes, base de conhecimento) fica no bloco "Tudo isso em qualquer plano pago" (`siaPaidFeatureList`), sem repetir nos cards. Sem linha de crédito extra no card (Allan, 2026-10-01) · preço da recarga e excedente Enterprise ficam no bloco de recargas.
  - `packCostFor(deficit)` · menor combinação de recargas.
  - `recommendSiaPlan(créditos, habilitados, planoMínimo)` · menor custo entre plano + recargas (ou excedente Enterprise); reproduz os pontos de virada ~190, ~660, ~2.010.
  - `upgradeSuggestion(plano, uso)` · regra do estudo (plano + recargas > plano de cima, ou consumo ≥ 100% em 2 meses).
- `sia/copy.ts` · FAQ, passos e frases do overview com números vindos de `plans.ts`.
- `sia/mock.ts` · `buildSiaUsage`, `buildSiaLedger` (soma = consumo do uso), `buildSiaStatement`.
- `sia/SiaCreditsModal.tsx` · modal "Como funcionam os créditos" (definição, catálogo em `Table`, o que cabe, Em breve).
- `sia/SiaPricingExtras.tsx` + `sia/SiaCreditSimulator.tsx` · recargas (compra via `CapContractModal` com aceite por link) e simulador por ações/mês + habilitados.
- `panels/SiaUsagePanel.tsx` · saldo (`SemicircleGauge` + `StackedProgressBar`), previsão de fim de saldo, alertas (`Alert` floating), Auto-CAP (`Checkbox` card + `Select` + `Input`) e a seção **Atividade da SIA**, inspirada na Observabilidade da IA do superadmin (`sml/.../superadmin/Sia`) mas só com o que o cliente usa: KPIs (ações, créditos, média por ação, falhas que não consomem), créditos por período em colunas (`BarChart` + `SegmentedControl` ciclo/6/12 meses), consumo por recurso e quem mais usa (`ProgressBar` de participação, `Table`). Nada de custo interno, token, latência ou modelo. Agregado do extrato (`ledger`) · bate com a aba Extrato.
- `panels/SiaLedgerPanel.tsx` · **Histórico de ações** no fim da aba Uso (débitos de créditos por ação, usuário e módulo · `Table`, filtros, export CSV).
- `panels/SiaBillingPanel.tsx` · aba **Extrato = financeiro mensal** (Allan, 2026-10-01): uma linha por mês (mensalidade, recargas, total, status, recibo em `Modal`), KPIs de próxima fatura, em aberto e pago em 12 meses, botão de recarga. Agrega os lançamentos de cobrança por mês. Básico: `EmptyState` sem cobrança. Upgrade cobra a diferença proporcional aos dias até a renovação; saindo do Básico o extrato começa no upgrade.
- `SmartAppDetail.tsx` · `PricingSection` ganhou `toolbar` (toggle `SegmentedControl` + `HelpIcon` + link do modal) e `stats` nos cards; abas da SIA: Sobre · Uso · Extrato (financeiro). Produto marcado com `creditPricing`.

Decisões de produto (Allan, 2026-10-01): o plano gratuito se chama **Básico** (preço "Grátis"); não existem mais Plano Básico/PRO antigos; textos e FAQ reescritos para créditos; abas de uso já no Básico; `HelpIcon` só mostra tooltip (o DS não tem clique), o modal abre pelo link ao lado.
