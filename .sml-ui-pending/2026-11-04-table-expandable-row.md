---
date: 2026-11-04
target: packages/components/src/Table/
summary: Table sem linha expansível · consumidores achatam a árvore à mão
status: pending
---

## O que falta

A `Table` não tem como abrir uma linha filha. `TableProps` não expõe nada de
expansão (nem `expandedRowIds`, nem `renderSubRow`, nem `getSubRows`), e a
`TableColumn.render` devolve o conteúdo de uma célula, não uma linha nova.

## Onde doeu

`src/modules/admin/mass-evaluation/components/tracking/CompetenceResultsTab.tsx`
(Nutshell) · aba "Competências": uma linha por competência, que abre para os
comportamentos. A primeira versão era uma `<table>` crua com CSS próprio,
justamente porque a `Table` não cobria o caso.

Hoje o arquivo usa a `Table` do DS **achatando a árvore**: monta `rows` já
filtrada pelo estado de expansão e desenha o comportamento como uma linha comum
com recuo. Funciona e é o que está na PR, mas tem três custos:

- o estado de expansão e a lógica de achatamento se repetem em cada consumidor;
- a linha filha não se anuncia como filha (sem `aria-level`/`aria-expanded` na
  linha, só no botão);
- quem usa `selectable` passa a selecionar linhas filhas como se fossem linhas
  de primeiro nível.

## Proposta

Expansão controlada na `Table`, no mesmo formato das outras props controladas
dela (`selectedRowIds` / `onSelectionChange`):

```ts
interface TableProps<T> {
  /** Controlled · IDs das rows abertas (derivados de rowKey). */
  expandedRowIds?: string[];
  /** Click no disclosure · array completo dos IDs após a mudança. */
  onExpandedChange?: (ids: string[]) => void;
  /** Linhas filhas de uma row. Sem retorno (ou vazio) · row não expande. */
  getSubRows?: (row: T) => T[];
}
```

A `Table` desenha o botão de disclosure numa coluna própria à esquerda (como já
faz com o checkbox de `selectable`), recua a linha filha e cuida do
`aria-expanded` na linha-mãe. Quem usa continua passando só `columns` e `data`.

## Enquanto não entra

Achatar no consumidor, como no `CompetenceResultsTab`. Não criar `<table>`
crua · o custo visual (respiro, divisores, dark mode) é maior que o do
achatamento.
