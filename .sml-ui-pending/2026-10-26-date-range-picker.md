---
title: DatePicker · período (intervalo) e granularidade de mês
date: 2026-10-26
origin: módulo de OKR (feat/metas-okr-v2) · formulário de ciclo
author: Raphael + Claude
target: packages/components/src/DatePicker
status: proposta · discutir antes de implementar
summary: o DatePicker resolve DATA; o que falta é PERÍODO · intervalo com faixa, e a opção de escolher mês em vez de dia
---

## O que o DS tem hoje

`DatePicker` · data única, `value: Date | null`, painel com uma grade de 42 dias.
Tem `minDate`, `maxDate` e `isDateDisabled` (os três funcionam na 0.30.1), e o
`CalendarView` expõe `cell`, `cellDisabled`, `cellOutside`, `cellSelected` e
`cellToday`.

Não tem: **intervalo**, **granularidade de mês** e **faixa** (estado visual de
"dentro do período" / "disponível").

## Por que isso aparece

O ciclo de OKR é um **período de meses inteiros** · dia 1 do mês de início ao
último dia do mês de fim, na duração que cada cliente usa (mensal a anual). E o
início não é livre: cai numa janela de transição contra o ciclo anterior.

Três tentativas no Nutshell, nesta ordem, e o que cada uma ensinou:

1. **`MetasPeriodPicker` local** (443 linhas, portal à mão, dois meses lado a
   lado). Funcionava, mas a regra de meses redondos só era checada no Salvar ·
   dava pra escolher 7 a 23 e levar erro depois.
2. **Dois `DatePicker` do DS**, com `isDateDisabled` deixando clicável só o dia 1
   no campo de início e só o último dia do mês no de fim. Correto e ilegível: o
   mês abre com 1 dia preto e 29 apagados, e o `minDate` ainda apaga a seta de
   voltar · não dá nem pra VER o que o ciclo anterior cobre.
3. **Grade de doze meses local** (o que está no ar). Lê bem, mas é componente
   fora do DS, e a versão de intervalo num campo só ficou confusa o bastante pra
   ser descartada.

A conclusão das três: **a pergunta do formulário não é "que dia?", e sim "que
período?"** · e período é o que falta no DS.

## Proposta

Dois eixos, independentes entre si. Dá pra entregar só o primeiro.

### 1 · Intervalo

```ts
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface DateRangePickerProps {
  id?: string;
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
  value: DateRange;
  onChange: (next: DateRange) => void;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /**
   * Restringe só o INÍCIO · o fim segue livre a partir dele.
   *
   * O caso que pede isso: o ciclo de OKR tem uma janela de transição de 30 dias
   * contra o anterior, então os meses que podem ABRIR o ciclo são dois ou três,
   * e os que podem FECHAR são todos dali pra frente. Com um `minDate`/`maxDate`
   * só, ou o painel oferece fim que o Salvar recusa, ou bloqueia início que a
   * regra aceita.
   */
  startRange?: { from: Date; to: Date };
}
```

Dois cliques: o primeiro marca o início, o segundo fecha. Entre eles, **prévia no
hover** · é o que deixa escolher a duração olhando em vez de contando.

No `CalendarView`, duas classes novas:

| classe | estado |
|---|---|
| `cellInRange` | entre as bordas do período (inclusive na prévia) |
| `cellRangeEdge` | início e fim · o mesmo dia é as duas quando o período tem um dia |

### 2 · Granularidade de mês

```ts
/** `day` (default) abre o calendário; `month`, uma grade de doze meses com
 *  navegação por ano. Em `month` o componente entrega as BORDAS do mês ·
 *  `start` no dia 1, `end` no último dia. */
granularity?: 'day' | 'month';
```

Isso resolve "meses redondos" **estruturalmente**: não há como a borda cair no
meio do mês, então some a validação pós-fato. Serve a qualquer produto que
pergunte competência/mês de referência, não só OKR.

A grade local que está no Nutshell hoje é um ponto de partida pronto para isso ·
`src/modules/shared/metas/components/MonthPicker.tsx` (~140 linhas) e
`styles/monthPicker.module.css`. Os três estados que ela usa:

| estado | token |
|---|---|
| disponível | `--sl-brand-50` / texto `--sl-brand-700` |
| bloqueado | `--sl-gray-100` / texto `--sl-text-quaternary` |
| escolhido | `--sl-brand-600` / texto `--sl-color-white` |

Mês bloqueado fica **visível e navegável** de propósito: esconder o passado não
explica por que o período começa onde começa.

## Dois detalhes achados no caminho

- **Dia desabilitado some, não apaga.** `._cellDisabled ._dayNum` usa
  `var(--sl-text-disabled)`, e o Nutshell não carrega esse token (ver
  `2026-06-03-legacy-tokens-dark-mode.md`). Na prática funciona por sorte · a
  cor cai no `[disabled]` do browser. Vale fixar um fallback no próprio DS.
- **O painel já é reaproveitável.** A grade local usa `Popover` + `Input` do
  pacote, então portal, click-outside, Esc e posicionamento já vêm do DS. O que
  precisa nascer lá é só a grade e os estados de faixa.
