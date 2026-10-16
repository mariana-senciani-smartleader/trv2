---
title: SIA · validação do preço por usuário/mês (cota individual)
updated: 2026-10-02
author: Allan Mineiro (estudo Inspector Gadget)
tags: [product, sia, pricing, credits, per-seat, smartapps]
related: [./sia-pricing-research.md, ./sia-ai-catalog.md, ../modules/sia-credits-billing.md]
---

# SIA · validação do preço por usuário/mês

> **Descontinuado (Allan, 2026-10-05):** a SIA voltou para créditos da empresa (Básico 100 grátis + Pro com
> assinatura de N créditos e desconto por volume + Enterprise). Detalhes em `.nutshell/modules/sia-credits-billing.md`.
> Este doc fica como histórico da validação.

Teste da troca dos planos fixos por empresa (Essencial R$ 99, Profissional R$ 390, Business R$ 990) por
**preço por usuário habilitado/mês**, em que cada plano define **quantos créditos cada usuário tem por mês**.
Base: carteira real (136 clientes, jan a set/2026). Script: `scripts/per_seat.py`. Planilha: abas "Por usuario".

## Regras do modelo testado

- **Cota individual:** cada usuário tem os próprios créditos do mês. Quem usa mais não consome a cota dos
  colegas; sobra de um usuário não passa para outro nem acumula.
- **Recarga = reserva da empresa:** o usuário que esgota a cota usa a reserva de recargas (100/300/1.000).
  Sem reserva, fica bloqueado até a renovação, upgrade ou recarga.
- **Mínimo de 10 usuários cobrados** por plano pago. Básico grátis continua (até 3 usuários, 20 créditos por usuário no protótipo).
- Mesmas premissas do estudo: necessidade = pico de 2026 + 30%; quem tem PRO hoje vai no mínimo para o
  Profissional. Consumo distribuído entre usuários por lognormal calibrada no uso real por usuário ativo
  (p50 1,4 · p90 8,1 créditos/mês, sigma 1,39).

## Achado principal: a receita depende de quantos usuários a empresa habilita

No modelo por empresa, a receita segue o uso. No modelo por usuário, segue **quantos usuários são
habilitados**, e hoje só ~0,9% dos usuários usa a SIA (mediana). O estudo original usava 5% da base como
premissa. Com preço por usuário, o cliente tende a habilitar só quem usa, então o cenário realista é 1% a 2%.

Hipótese inicial (R$ 5 / R$ 12 / R$ 28 por usuário; 5 / 15 / 40 créditos por usuário; mínimo 10):

| Habilitação | Receita/mês | vs hoje (R$ 50.197) | Margem pior caso | Usuários bloqueados sem recarga |
|---|---|---|---|---|
| 1% | R$ 32.592 | -35% | 82,1% | 7,8% |
| 2% | R$ 39.006 | -22% | 80,5% | 4,4% |
| 5% | R$ 61.530 | +23% | 78,5% | 2,5% |

Conclusão: com a hipótese inicial, o modelo por usuário **perde receita** no cenário realista.

## Recomendação (empata com hoje em 2% de habilitação)

| Plano | Preço por usuário/mês | Créditos por usuário/mês | R$/crédito | Margem pior caso* |
|---|---|---|---|---|
| Básico | Grátis | 20 (até 3 usuários) | · | custo máx ~R$ 13 |
| Essencial (uso leve) | **R$ 7** | 5 | 1,40 | 85% |
| Profissional (uso regular) | **R$ 18** | 15 | 1,20 | 83% |
| Business (uso intenso) | **R$ 42** | 40 | 1,05 | 80% |
| Enterprise | sob consulta | sob medida | · | ≥ 80% |

*custo conservador US$ 0,04/crédito, cota 100% usada. Mínimo 10 usuários (Essencial a partir de R$ 70/mês). Anual = 10 × mensal.

| Habilitação | Receita/mês | vs hoje | Margem pior caso | Bloqueados | Pagam menos que hoje | Pagam o dobro ou mais |
|---|---|---|---|---|---|---|
| 1% | R$ 40.008 | -20% | 85,8% | 8,1% | 74 | 24 |
| 2% | R$ 49.970 | 0% | 85,5% | 5,3% | 70 | 23 |
| 5% | R$ 83.949 | +67% | 84,7% | 2,8% | 48 | 36 |

Cota de 5 créditos/usuário no Essencial cobre 85% dos meses-usuário observados; 15 no Profissional cobre 95%; 40 no Business cobre 99%.

## Exemplos (premissa 5% de habilitação, hipótese inicial)

| Cliente | Habilitados | Uso do mês | Hoje | Modelo atual (por empresa) | Por usuário |
|---|---|---|---|---|---|
| Etice (pequeno) | 2 | 4 cr | R$ 0 | R$ 99 | R$ 50 (mínimo 10 × R$ 5) |
| Telerisco (mediano) | 11 | 17 cr | R$ 217 | R$ 99 | R$ 132 (Profissional, tem PRO) |
| Whirlpool | 645 | 6 cr | R$ 1.041 | R$ 2.690 | R$ 3.225 (Essencial) |
| AHI Atlantica | 408 | 64 cr | R$ 2.472 | R$ 2.690 | R$ 4.896 (Profissional) |
| Hospital Oswaldo Cruz | 147 | 5.814 cr | R$ 1.982 | Enterprise | R$ 7.804 (Profissional + R$ 6.040 de recarga) |

Leitura: o modelo por usuário cobra pelo **porte** (usuários) mesmo quando o uso é baixo (Whirlpool) e
empurra recarga quando poucos usuários usam muito (HAOC).

## Riscos e pontos de atenção

- **Base que habilita pouco paga pouco:** é o maior risco de receita (1% de habilitação = -20%).
- **Uso concentrado:** com cota individual, 3 a 8% dos usuários estouram sem recarga. O admin precisa da
  reserva de recargas e de alertas por usuário.
- **Clientes grandes com uso baixo pagam mais que hoje** (Whirlpool, AHI): transição precisa da regra
  já proposta (piso = valor atual + alta máxima de 30% no 1º ano).
- **Business quase não é escolhido** (uso intenso por usuário é raro): avaliar fundir com Profissional ou
  reposicionar como "acesso para todos".

## Aplicado no protótipo (Allan, 2026-10-02)

Números aprovados e aplicados na página da SIA (`src/modules/admin/smartapps/sia/plans.ts`). Básico com 20
créditos por usuário, até 3 usuários. Business mantido. Um tier "Acesso" (R$ 1,50 / 1 crédito) para clientes
grandes de uso baixo chegou a ser prototipado e foi descartado por Allan no mesmo dia; esses casos vão para
o Enterprise ou a regra de transição.

## Revisão final (Allan, 2026-10-02): cotas maiores com margem garantida

Cotas por usuário 10x maiores e preço calculado para **80% de margem mesmo com a cota 100% usada**
(custo conservador US$ 0,04 = R$ 0,206 por crédito; preço ≈ créditos × R$ 1,03):

| Plano | Créditos por usuário/mês | Preço por usuário/mês | Custo se usar tudo | Margem pior caso |
|---|---|---|---|---|
| Básico | 20 (até 3 usuários) | Grátis | R$ 4,13 | · |
| Essencial | 50 | R$ 52 | R$ 10,32 | 80,2% |
| Profissional | 150 | R$ 155 | R$ 30,96 | 80,0% |
| Business | 400 | R$ 415 | R$ 82,56 | 80,1% |

Anual com 10% de desconto (R$ 46,80 / R$ 139,50 / R$ 373,50 por usuário), o que leva a margem pior caso a ~78% no anual. Substitui a recomendação R$ 7 / 18 / 42 acima. Mínimo de usuários cobrados por plano: Essencial 3 (R$ 156/mês), Profissional 5 (R$ 775/mês), Business 5 (R$ 2.075/mês). Atenção: a receita da carteira muda bastante ; **[decisão pendente]** rodar de novo a simulação da carteira com estes
números antes de publicar.

## Degrau de preço por crédito (Allan, 2026-10-05 · opção A, vigente)

Com R$ 52 / 155 / 415 o crédito saía ~R$ 1,04 em todos os planos, sem vantagem em subir. Mesmos créditos,
preço com degrau (custo conservador R$ 0,206/crédito, cota 100% usada):

| Plano | Créditos/usuário | Preço/usuário | R$/crédito | vs Essencial | Margem pior caso | Anual (-10%) |
|---|---|---|---|---|---|---|
| Essencial | 50 | R$ 60 | 1,20 | · | 82,8% | 80,9% |
| Profissional | 150 | R$ 150 | 1,00 | -17% | 79,4% | 77,1% |
| Business | 400 | R$ 340 | 0,85 | -29% | 75,7% | 73,0% |

Mínimos: Essencial 3 (R$ 180/mês), Profissional 5 (R$ 750/mês), Business 5 (R$ 1.700/mês). Recargas seguem
mais caras por crédito (R$ 1,80 / 1,60 / 1,39) e empurram para o plano de cima. Com o uso real (2 a 3
créditos/usuário) a margem fica acima de 95% em qualquer plano.

## Decisões pendentes

- **[decisão pendente]** reserva de recargas liberada para todos por padrão ou o admin escolhe quem usa.
- **[decisão pendente]** premissa de habilitação (1% a 2%) a validar com o comercial antes de publicar.
- **[decisão pendente]** manter o Business ou reposicionar.
- **[decisão pendente]** preço final após conferir a fatura real da OpenAI/Anthropic (vale para os dois modelos).

## Arquivos

`scripts/per_seat.py` · `dados-derivados/per_seat*.csv` · planilha `SIA_precificacao_simulacao.xlsx`
(abas "Por usuario (recomendado)", "cenarios", "sensibilidade", "habilitacao").
