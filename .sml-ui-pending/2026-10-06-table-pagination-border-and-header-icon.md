---
date: 2026-10-06
target: packages/components/src/Table/ (Table.module.css + TableCardHeader.tsx)
summary: Borda dupla entre Table e Pagination no slot `pagination` · TableCardHeader sem ícone à esquerda do título
---

## 1 · Borda dupla no slot `pagination` (bug)

O `Table` embrulha o slot em `.paginationWrap` com `border-top: 1px solid
var(--sl-border-secondary)`, e a `Pagination` desenha a própria
`border-top` igual em `.pagination`. Com o uso esperado (`pagination={<Pagination />}`)
as duas ficam coladas e viram uma linha de **2px** acima da paginação.

Medido no Nutshell em 06/10/2026 (0.27.2): borda do wrap em y=1907, borda do nav em
y=1908, mesma cor. Acontece em todo consumidor do slot · hoje o relatório de
Pesquisas e o `AdminTable` da Universidade.

Correção sugerida (uma das duas, não as duas):

```css
/* Table.module.css · a Pagination já traz a própria linha */
.paginationWrap {
  border-top: none;
}
```

ou, se o slot puder receber outra coisa que não a `Pagination`, zerar a borda da
`Pagination` quando ela estiver dentro do card:

```css
.paginationWrap > nav {
  border-top: none;
}
```

## 2 · `TableCardHeader` sem ícone

Os relatórios do Smartleader atual abrem num card com **ícone à esquerda do título**
(ex.: "Resultado de eNPS por Líder", ícone de tabela) e os controles (seletor, busca,
"Baixar relatório") na mesma linha. O `TableCardHeader` tem `title: string`, `badge`,
`subtitle` e `actions`, mas não tem onde pôr o ícone, e o título é `text-lg`
semibold `text-primary` (no legado é `text-sm` regular `text-quaternary`).

O Nutshell compõe o slot `header` localmente
(`src/modules/shared/surveys/components/NpsCommentsReport.module.css`, `.header`),
com o mesmo recuo lateral das células (3xl) e título `text-md` regular
`text-quaternary` (um degrau acima do legado, decisão do Victor em 06/10/2026).

Proposta:

```diff
 export interface TableCardHeaderProps {
   title: string;
+  /** Ícone à esquerda do título · ex. `<Icon name="layout-alt-01" variant="duo" size={20} />`. */
+  icon?: ReactNode;
   badge?: ReactNode;
   ...
 }
```

A variação de peso do título (leve, como no legado) fica pra decisão de design · pode
virar um `size="sm"` no componente.

## Quando publicar

- Item 1: nada a fazer no Nutshell, a linha dupla some sozinha.
- Item 2: `NpsCommentsReport` troca o `.header` local por
  `<TableCardHeader icon={…} title="Resultados com comentários" actions={…} />` e o CSS
  perde `.header`, `.headerIcon` e `.title`.
