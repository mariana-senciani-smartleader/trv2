---
title: SIA · pesquisa de precificação por créditos
updated: 2026-09-30
author: Allan Mineiro (estudo Inspector Gadget)
tags: [product, sia, pricing, credits, smartapps, ia]
related: [../modules/sia-credits-billing.md, ./sia-ai-catalog.md, ../patterns/smartapp-product-pages.md]
---

# SIA · pesquisa de precificação por créditos

Estudo base para os novos planos da SIA no SmartApps. Troca o modelo atual (Básico grátis com 200 prompts no total, PRO "sob consulta" cobrado como percentual do contrato) por **planos com créditos mensais**, recarga a qualquer momento e margem alta garantida por construção. Dados reais de produção de jan a set/2026.

> **Atualização (Allan, 2026-10-02):** os planos fixos por empresa abaixo foram substituídos por **preço por
> usuário/mês com cota individual** (Essencial R$ 52 · Profissional R$ 155 · Business R$ 415, 50 / 150 / 400 créditos por usuário).
> Validação e números em [sia-per-seat-pricing](./sia-per-seat-pricing.md). Este doc fica como base do estudo.

## Achado central

- A SIA fatura **R$ 50.196,71/mês** (136 clientes, SIA Assistente + SIA PRO) e o custo de IA dos clientes pagantes foi **~R$ 383 em set/2026**: margem ~99% hoje.
- A margem alta hoje vem de **uso baixíssimo**, não do modelo: mediana de 0,9% dos usuários usa a SIA, mediana de 3 créditos/mês por cliente. Se a adoção crescer, o modelo atual (prompt ilimitado no PRO, 1 prompt = qualquer custo) destrói a margem.
- O custo por ação varia **até 60x**: editar um texto custa ~1,5 mil tokens; um relatório consolidado de avaliação ~70 mil; um PDI com o PDI Builder ~400 mil. Hoje todos descontam "1 prompt" e vários não descontam nada (relatórios de avaliação, insights de 1:1, gerador de curso, PDF, voz).
- O preço atual não segue uso nem porte: é um percentual do contrato (SIA PRO = 60% do Assistente em todos os clientes). La Salle (614 usuários) paga R$ 2.087; Whirlpool (12.891 usuários) paga R$ 1.041.

## Dados de base (jan a set/2026)

| Indicador | Valor |
|---|---|
| Clientes com uso | 135 · 13.366 prompts |
| Custo de IA estimado 2026 | US$ 701 (US$ 685 sem contas internas) |
| Custo médio por crédito observado | US$ 0,030 (R$ 0,155 a R$ 5,16) |
| Consumo mensal por cliente | mediana 3 cr · p90 70 cr · p95 350 cr · máx 4.472 cr (HAOC, ago) |
| Pagamento SIA atual por cliente | mediana R$ 216 · p25 R$ 69 · p90 R$ 955 · máx R$ 2.472 |
| Usuários ativos dos clientes pagantes | mediana 295 · p90 2.893 · máx 12.891 |
| Quem usa a SIA dentro do cliente | mediana 0,9% dos usuários · média 3,5 prompts/usuário/mês |

## Definição do crédito

**1 crédito = 10 mil tokens ponderados.** Token de saída conta 5x (mesma razão de preço do modelo principal). Para o cliente: "1 crédito equivale a cerca de 7 mil palavras lidas ou 1.400 palavras escritas pela SIA".

- Cada ação do produto tem **preço fixo em créditos** (catálogo em [sia-ai-catalog](./sia-ai-catalog.md)). O cliente nunca vê token; vê "Relatório consolidado: 8 créditos".
- Custo de referência por crédito: **típico US$ 0,030**, **conservador US$ 0,040** (inclui Opus, thinking e fallback). O preço mínimo por crédito em qualquer plano é R$ 1,00, o que garante margem >= 80% mesmo no pior caso.

## Recomendação aplicada

| Plano | Preço/mês | Créditos/mês | Usuários habilitados | R$/crédito | Margem plano 100% usado (conservador · típico) |
|---|---|---|---|---|---|
| Grátis | R$ 0 | 20 | 3 | · | funil, custo máx ~R$ 4/cliente |
| Essencial | R$ 99 | 80 | até 20 | 1,24 | 83,3% · 87,5% |
| Profissional | R$ 390 | 350 | até 100 | 1,11 | 81,5% · 86,1% |
| Business | R$ 990 | 900 | até 400 | 1,10 | 81,2% · 85,9% |
| Enterprise | a partir de R$ 2.690 | a partir de 2.500 | ilimitado | 1,08 | 80,8% · 85,6% |

*(valores em estimativa · anual com 2 meses grátis)*

> **Decisão Allan (2026-10-01): +50% de créditos nos planos pagos, mesmo preço.** Mais capacidade de uso
> pro cliente, aceitando margem menor. Mantém 1 crédito = 10 mil tokens ponderados (saída 5x).
>
> | Plano | Créditos/mês | R$/crédito | Margem 100% usado (conservador · típico) |
> |---|---|---|---|
> | Básico | 20 (sem mudança) | · | custo máx ~R$ 4/cliente |
> | Essencial | 120 | 0,83 | 75% · 81% |
> | Profissional | 525 | 0,74 | 72% · 79% |
> | Business | 1.350 | 0,73 | 72% · 79% |
> | Enterprise | a partir de 3.750 | 0,72 | 71% · 78% |
>
> Quebra o piso de R$ 1,00/crédito da regra acima (margem mínima passa de 80% para ~71% no pior
> caso). Recargas seguem mais caras por crédito, então o empurrão pro upgrade continua. Novos
> pontos de virada: Essencial → Profissional ~221 cr, Profissional → Business ~826 cr,
> Business → Enterprise ~2.451 cr. **[decisão pendente]** revalidar com a fatura real.

**Recargas (qualquer plano pago, validade 6 meses):**

| Pacote | Preço | R$/crédito | Margem (conservador · típico) |
|---|---|---|---|
| 100 créditos | R$ 180 | 1,80 | 88,5% · 91,4% |
| 300 créditos | R$ 480 | 1,60 | 87,1% · 90,3% |
| 1.000 créditos | R$ 1.390 | 1,39 | 85,2% · 88,9% |

Enterprise: excedente pós-pago contratado a R$ 1,05/crédito (80,3% conservador).

**Por que funciona:** a recarga é sempre mais cara por crédito que o plano de cima, então quem recarrega todo mês é empurrado naturalmente para o upgrade. Pontos de virada calculados:

| De → Para | Sugerir upgrade a partir de |
|---|---|
| Essencial → Profissional | ~190 créditos/mês (R$ 459 com recarga > R$ 390) |
| Profissional → Business | ~660 créditos/mês (R$ 1.050 > R$ 990) |
| Business → Enterprise | ~2.010 créditos/mês (R$ 2.740 > R$ 2.690) |

**Dois eixos, poucos planos:** o plano é escolhido pelo maior entre (a) créditos que o cliente consome e (b) usuários habilitados na SIA. Usuários da plataforma variam muito, então o eixo de usuários é por **habilitados na SIA** (assento que o admin liga e desliga), com faixas largas, e o crescimento fino é feito por **recarga de créditos**, sem trocar de plano.

## Simulação com a carteira atual (136 clientes)

Premissas: plano pelo pico de 2026 + 30% de folga; habilitados estimados em 5% da base de usuários; quem tem PRO hoje vai no mínimo para Profissional.

| Plano | Clientes | Paga hoje | Receita nova | Receita ano 1 (transição) | Custo IA real |
|---|---|---|---|---|---|
| Essencial | 65 | R$ 7.697 | R$ 6.435 | R$ 9.934 | R$ 19 |
| Profissional | 53 | R$ 22.384 | R$ 20.670 | R$ 24.054 | R$ 51 |
| Business | 14 | R$ 13.938 | R$ 13.860 | R$ 14.882 | R$ 195 |
| Enterprise | 4 | R$ 6.177 | R$ 14.240 | R$ 7.507 | R$ 449 |
| **Total** | **136** | **R$ 50.197** | **R$ 55.205** | **R$ 56.378** | **R$ 714** |

- Margem com o consumo real: **98,7%**. Margem garantida se todos usarem 100% do plano: **>= 80,8%**.
- Enterprise simulado: HAOC (uso), AHI, Vivara e Whirlpool (porte).
- Dispersão alta: 37 clientes pagariam 30% menos e 36 pagariam o dobro ou mais (a maioria paga < R$ 60 hoje). Por isso a **regra de transição**:
  - quem pagaria menos mantém o valor atual e recebe o plano novo + créditos bônus equivalentes à diferença;
  - quem pagaria mais tem alta limitada a +30% no 1º ano (piso R$ 99).
  - **[decisão pendente]** regra de transição a confirmar.
- Planilha completa por cliente: `SIA_precificacao_simulacao.xlsx`.

## Enquadramento da carteira (fase app/api, fora do escopo da página)

Quando os planos subirem para o app e a api reais, cada cliente atual será enquadrado em um plano com base em **volumetria** (créditos consumidos), **usuários** e **valor que paga hoje**. A base já está pronta na aba "Simulação por cliente" da planilha (plano sugerido, preço novo, diferença e preço de transição). Contas especiais e parcerias são posicionadas manualmente em um dos planos comerciais.

## Ressalvas

- **[decisão pendente]** Custo estimado: prod não grava tokens (migration 90, sem `ai_usage_events`). Fechar com a fatura OpenAI/Anthropic antes de publicar preço.
- Receita da lista considerada mensal. Hipótese: SIA Assistente = 5% e PRO = +3% do contrato (confirmar).
- 6 correspondências de nome cliente × sistema a confirmar (ver planilha de margem).
- **[decisão pendente]** Habilitados em 5% da base é premissa; ajustar com o comercial.
- **Não usar**: preço por usuário da plataforma (volátil, e já refutado pelos dados: o preço atual varia de R$ 0,08 a R$ 6 por usuário).

## Fontes

Postgres `smlai`/`addons` de prod (export 30/09/2026) · MySQL `customer`/`user` (tinker read-only) · lista de faturamento SIA (Allan, 30/09/2026) · código `sml-ai` (origin/main 93db0a2), app e api · tabela oficial de preços Anthropic (cache 25/09/2026) · dólar R$ 5,16 (Infobae, 30/09/2026).
