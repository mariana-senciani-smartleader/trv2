---
title: Smart Connector · modelo de cobrança (por registro)
updated: 2026-06-09
author: Allan Mineiro
tags: [modules, smart-connector, billing, pricing, metering]
related: [./smart-connector.md, ../product/terminology.md]
---

# Smart Connector · modelo de cobrança

Modelo canônico de faturamento do Smart Connector API. Vira a base pra qualquer
resposta a cliente/TI sobre "como vocês contam o consumo". Frontend mockado vive
em `src/modules/admin/smartapps/`; backend de metering ainda não existe (este doc
é a spec que ele deve seguir).

> **Estado:** modelo decidido (unidade = registro · auto-CAP configurável).
> Itens marcados **[decisão pendente]** ainda dependem do Allan.

## Princípio mestre

**1 registro faturável = 1 entidade de negócio de primeira classe entregue ou
escrita numa resposta bem-sucedida (2xx).**

A unidade **não** é a requisição nem a linha de banco · é o **fato de negócio**
que o cliente extrai ou grava. Isso resolve a pergunta-raiz ("um GET de user que
carrega employee, job_role, sectional e department conta 1 ou 4?"): conta o
número de entidades de primeira classe que a operação movimentou, não quantas
tabelas o banco tocou nem quantas requisições foram feitas. **Conta 1.**

### Por que registro e não requisição
- **Requisição é gamificável:** o cliente empacota N entidades numa chamada só e
  paga 1. Registro precifica o valor entregue, não o transporte.
- **Registro é legível na venda:** "você consumiu 4.380 registros este mês" é mais
  honesto que "4.380 chamadas", porque algumas chamadas entregam 1 e outras 100.

## A fórmula

```
registros_faturáveis(request) = Σ(entidades de primeira classe entregues/escritas) × peso_da_operação
```

- Default `peso = 1`.
- O `peso` é o botão de complexidade: **1 request pode valer X registros** porque
  (a) entregou X entidades, e/ou (b) a operação tem peso > 1. O peso nasce 1 e só
  sobe com dado real de custo · nunca chutado.

## Teste de "primeira classe"

Pra qualquer endpoint futuro se autoclassificar. Uma entidade conta como registro
se passa na **maioria** de:

1. Tem identidade própria / ID estável.
2. Tem (ou poderia ter) endpoint dedicado.
3. O cliente a consultaria por si só, não só como contexto de outra.
4. É um fato de negócio que ele quer extrair (colaborador, avaliação, meta,
   feedback, PDI, turma).

Se a entidade só existe pra **rotular/enriquecer** outra (cargo, departamento,
regional, diretoria, unidade, turno, nível, escolaridade) → é **enriquecimento**,
viaja junto da entidade-pai e **não conta**.

## Regras derivadas (cobrem qualquer endpoint)

| Caso | Conta |
|---|---|
| Só respostas **2xx** faturam | erro (4xx/5xx) = 0 |
| Recurso único (`GET /colaborador/123`) | 1 |
| Coleção (`GET /colaboradores` devolve 50) | 50 · o **entregue na página**, nunca o total que deu match |
| Enriquecimento/lookup inline (cargo, departamento) | 0 adicional |
| `?include=` de sub-recurso **primeira classe** (`include=metas`) | soma · 50 users + 200 metas = 250 |
| `?include=` de **enriquecimento** (`include=department`) | 0 adicional · só 50 |
| Escrita simples (1 POST/PATCH), mesmo cascateando N tabelas | 1 |
| Escrita em lote (`syncUser` com `users[100]`) | 100 · aqui 1 request = N registros |
| Agregação sem entidades individuais (`/clima`, futuro `/count`) | 1 × peso · entrega 1 resultado computado |

**Paginação:** sempre o que voltou na página, nunca o match total · senão vira
cobrança fantasma.

**Agregações [decisão pendente de calibragem]:** nascem como 1 × peso(1). Se a
gente medir que agregação pesada subcobra (varre milhões de linhas e cobra como 1
user), sobe o `peso` **desse tipo de operação** sem mexer no modelo. Decisão com
dado, não agora.

## Dois medidores separados (não confundir)

- **Rate limit** (proteção de infra) roda em **requisições/min** (ex. `120 req/min`,
  `10 req/dia` no Básico). Não muda. Protege nossos servidores.
- **Faturamento** roda em **registros/mês**. É o que enche o cap do plano.

Uma chamada pode ser barata de faturar (1 registro) e ainda consumir 1 slot de
rate limit. São eixos diferentes.

## Caps por plano (registros/mês)

| Plano | Base/mês | Cap (registros/mês) | Excedente R$/1.000 |
|---|---|---|---|
| Basic | em contrato | 5.000 | bundled |
| Starter | R$ 599 | 50.000 | 5,99 |
| Growth | R$ 1.099 | 500.000 | 2,20 |
| Scale | R$ 1.799 | 1.000.000 | 1,80 |
| Pro | R$ 3.890 | 5.000.000 | 0,78 |
| Enterprise | sob consulta | > 5M | negociado |

Regra implícita da tabela: **excedente ≈ base ÷ cap**. Growth/Scale/Pro batem ao
centavo.

**[decisão pendente] Starter está fora da régua:** 599 ÷ 50.000 = R$ 11,98/mil
*dentro* do plano, mas excedente anunciado R$ 5,99/mil · a unidade fora do plano
custa metade da de dentro (incentivo invertido). Três saídas:
1. Cap 50k → **100k** (599 ÷ 100 = 5,99). Mantém preço e excedente. **Recomendado.**
2. Excedente 5,99 → **11,98**. Mantém preço e cap.
3. Preço 599 → **~300**. Mantém cap e excedente.

## Auto-CAP · comportamento ao bater o limite

Configurável pelo cliente na interface do SmartConnector (smartapps), por
produto/conta.

- **Toggle Auto-CAP:** on/off.
- **Pacote a contratar:** cliente pré-escolhe +10k (R$59) · +50k (R$199) · +200k (R$599).
- **ON:** ao atingir o limite (incluído + caps já ativos no mês), o sistema
  **contrata automaticamente** o pacote escolhido e segue sem interrupção. Pode
  contratar mais de um no mês se reestourar. **Notifica a cada contratação
  automática** · ele optou, sem cobrança-surpresa silenciosa.
- **OFF:** ao atingir o limite, a API responde **erro de cota (429)** e notifica ·
  o cliente contrata CAP manual ou sobe de plano pra retomar. Protege quem não quer
  gasto automático.

### CAP é cerca de preço sazonal
CAP é de propósito mais caro por unidade que subir de plano: cobre pico pontual.
Recorrência deve doer pra empurrar a migração de tier.

- CAP +10k = R$ 5,90/mil · +50k = R$ 3,98/mil · +200k = R$ 3,00/mil (escada ok:
  pacote maior, unidade mais barata).
- **[decisão pendente] CAP só faz sentido econômico no Basic/Starter.** O preço do
  CAP é fixo, mas o excedente fica mais barato conforme o plano sobe (Growth 2,20,
  Pro 0,78). Num Growth+, deixar pós-pago é mais barato que comprar CAP. Decidir:
  escalar preço do CAP por tier, ou esconder CAP nos planos altos.

### Taxa "R$ X / 1.000" (excedente)
No modelo auto-CAP vs parede, essa taxa não é cobrada automaticamente.
**[decisão pendente]** entre:
- **(a)** Vira só **referência de preço unitário** na vitrine (= base ÷ cap); o
  produto real de excedente é o CAP. Mais simples. **Recomendado.**
- **(b)** Existe um **terceiro modo "pós-pago"**: deixa passar e cobra
  `(consumido − cap) ÷ 1.000 × taxa_tier` no fim do mês, sem teto. Modo avançado
  pra cliente grande que odeia bloqueio e não quer gerir CAP.

> Quando o backend existir: excedente **sempre derivado** da taxa do tier, nunca
> hardcoded. O mock atual digita o valor à mão (`amount: 50.40`) · é só placeholder.

## Implicação no frontend (hoje em "chamadas")

Escolher registro **alinha a vitrine de planos** (já diz "registros/mês") e exige
trocar a **camada operacional**, que hoje fala "chamadas":

- Tipos em `data.ts`: `currentMonthCalls` / `includedCalls` / `capCalls` /
  `additionalCalls` / `totalCalls` → `...Records`.
- `UsagePanel` / `BillingPanel` / `CapContractModal` / `Receipt` / `ApiPanel` /
  `EndpointDetailModal`: copy "chamadas" → "registros".
- O contador passa a contar **entidades entregues**, não requisições. Rate limit
  segue em requisições.

## Catálogo atual aplicado ao modelo

| Endpoint | Método | Entidade primeira classe | Registros |
|---|---|---|---|
| `/syncUser` | POST | colaborador | 1 (lote = N) |
| `/avaliacoes` | GET | avaliação por colaborador | N retornadas |
| `/matriz-9box` | GET | quadrante por colaborador | N retornados |
| `/metas` | GET | meta | N retornadas |
| `/feedback` | GET | feedback | N retornados |
| `/clima` | GET | agregado (sem individual) | 1 × peso |
| `/pdi` | GET | PDI | N retornados |
| `/treinamentos` | GET | turma/trilha/progresso | N retornados |
