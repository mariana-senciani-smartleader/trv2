---
title: MonthPicker · seletor de MÊS, com faixa de disponível e de bloqueado
date: 2026-10-25
origin: módulo de OKR (feat/metas-okr-v2) · formulário de ciclo
author: Raphael + Claude
target: packages/components · componente novo (Tier 1)
status: pendente · aplicar no sml-ui na primeira oportunidade
summary: o DatePicker resolve data única; não há como escolher MÊS nem pintar a faixa de meses disponíveis/bloqueados, e o formulário de ciclo precisa das duas coisas
---

## Problema

O ciclo de OKR cobre **meses inteiros** (dia 1 ao último). A pergunta do
formulário nunca foi "que dia?", e sim "que mês?" · num calendário de 42 dias,
41 das respostas estão erradas.

Três tentativas, nesta ordem:

1. `MetasPeriodPicker` local (443 linhas, portal à mão) · range de dias com dois
   meses lado a lado. A regra de meses redondos só era checada no **Salvar**.
2. Dois `DatePicker` do DS com `isDateDisabled` deixando clicável só o dia 1 e só
   o último dia do mês. Funciona, mas lê mal: um mês com 1 dia preto e 29
   apagados, e o `minDate` ainda apaga a seta de voltar · o usuário não consegue
   nem VER o que o ciclo anterior cobre.
3. `MonthPicker` local (o atual) · grade de 12 meses, navegação por ano.

## O que falta no DS

O `DatePicker` não tem:

- **granularidade de mês** · `value`/`onChange` são `Date` de dia, e o painel é
  sempre uma grade de 42 dias;
- **faixa de estado** · o `CalendarView` só expõe `cell`, `cellDisabled`,
  `cellOutside`, `cellSelected` e `cellToday`. Não há classe de "disponível" nem
  de intervalo, então não dá pra dizer visualmente "este bloco serve / este não".

O `isDateDisabled` existe e funciona (0.30.1), mas só apaga o número do dia · é
estado de célula, não de faixa.

## O que o local faz hoje

Três estados, que são a leitura inteira do controle sem legenda:

| estado | token | significado |
|---|---|---|
| disponível | `--sl-brand-50` / texto `--sl-brand-700` | o ciclo pode começar/terminar aqui |
| bloqueado | `--sl-gray-100` / texto `--sl-text-quaternary` | já coberto pelo ciclo anterior |
| escolhido | `--sl-brand-600` / texto `--sl-color-white` | — |

Mês bloqueado continua **visível e navegável** de propósito: esconder o passado
não explica por que o ciclo novo começa onde começa.

A borda do mês é estrutural · a prop `edge` faz a célula commitar `new Date(y, m, 1)`
no campo de início e `new Date(y, m + 1, 0)` no de fim. A regra de meses redondos
deixa de depender de validação.

O painel e o campo **já são do DS** (`Popover` + `Input`), então o que falta
promover é só a grade · `src/modules/shared/metas/components/MonthPicker.tsx`
(~140 linhas) e `styles/monthPicker.module.css`.

## Quando isso cair

Trocar o import no `CycleFormModal` e apagar os dois arquivos acima.
