---
title: Table · tom de destaque de linha (warning/error) nativo
status: pending
origin: nutshell · Pesquisas > Plano de ação (linha com responsável desligado) · card 86ajjn4zq
created: 2026-10-13
---

# `Table` não tem destaque de linha por tom, só `rowClassName`

## O caso

Na tabela de planos de ação, a linha do plano aberto cujo responsável saiu da
empresa precisa chamar atenção (o Victor pediu: "só a tag não basta"). Hoje o
Nutshell faz com `rowClassName` e CSS próprio em
`src/modules/shared/surveys/components/action-plan/ActionPlanPanel.module.css`:

- `tr.rowNeedsTransfer { background-color: var(--sl-warning-50) }`;
- `tr.rowNeedsTransfer:hover { background-color: var(--sl-warning-100) }` · o
  `tr.` existe só pra vencer o `._trClickable:hover` do pacote (cinza), senão o
  destaque some com o mouse em cima;
- `tr.rowNeedsTransfer > td:first-child { box-shadow: inset 4px 0 0 var(--sl-warning-500) }`
  (barra na borda esquerda) · mira o `td` do pacote, que é o que este arquivo
  existe pra tirar do consumidor.

## Proposta

`rowTone?: (row: T, index: number) => 'warning' | 'error' | 'brand' | undefined`
no `Table`, com fundo `--sl-{tone}-50`, hover `--sl-{tone}-100` e barra de 4px
`--sl-{tone}-500` na primeira célula, nos dois temas. Mesmo formato do
`rowClassName` (por linha), sem o consumidor tocar em `tr`/`td`.

Quando sair, o Nutshell troca o `rowClassName` + CSS local por `rowTone`.
