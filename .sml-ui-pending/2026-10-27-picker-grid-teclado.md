---
date: 2026-10-27
target: packages/components/src/DatePicker (CalendarView) + packages/components/src/MonthPicker
summary: a grade do DatePicker e a do MonthPicker não recebem foco ao abrir, não andam por seta e usam aria-pressed em vez de grid/aria-selected
origin: sml-ui#103 (MonthPicker), revisão de DS do Bruno · dívida assumida, registrada a pedido dele
status: dívida conhecida · não bloqueia a release do MonthPicker
---

## O caso

O `MonthPicker` nasceu copiando o padrão de teclado do `DatePicker`, inclusive
onde o `DatePicker` está devendo. A revisão aceitou manter (os dois se comportam
igual, que é o pior cenário aceitável) com a condição de registrar, pra a dívida
não virar "sempre foi assim".

Três buracos, nos DOIS componentes:

**1 · O foco não entra na grade ao abrir.** Abrir o popover não move o foco. Quem
usa teclado abre a grade e continua com o foco no campo; pra chegar no primeiro
mês/dia precisa de Tab, e o número de Tabs depende de quantos botões de navegação
vêm antes. Em leitor de tela, abrir não anuncia nada.

**2 · Não há navegação por seta.** Uma grade é bidimensional e o teclado só anda
em uma: Tab percorre os 12 meses (ou os 42 dias) em fila. Pra sair de janeiro e
chegar em dezembro são 11 Tabs; no `DatePicker`, atravessar o mês pode custar 41.
O padrão WAI-ARIA de grid pede setas, Home/End e PageUp/PageDown.

**3 · `aria-pressed` em vez de `grid` + `aria-selected`.** Hoje cada célula é um
`<button aria-pressed>`, que anuncia "alternar" · a semântica de um botão que
liga e desliga. A célula não alterna nada: ela é UMA escolha dentro de um
conjunto. O certo é `role="grid"` com `role="gridcell"`/`aria-selected`, que é o
que faz o leitor de tela anunciar "linha 2, coluna 3, selecionado" em vez de
"botão não pressionado".

## O que já foi corrigido (fora desta dívida)

Na mesma revisão entraram, porque eram baratos e não dependem de reescrever a
navegação:

- `aria-label` no `role="dialog"` dos dois popovers · antes o diálogo abria sem
  nome.
- Enter e Espaço no campo abrem a grade no `MonthPicker`. O campo é `readOnly` e
  só abria no clique, então pelo teclado não havia como responder a pergunta.
- `:focus-visible` no botão de navegação, que o `DatePicker` não tinha.

## Correção esperada no sml-ui

Fazer de uma vez, nos dois, com um hook compartilhado (`useGridKeyboard`, ao lado
do `useTabListKeyboard` que já existe em `packages/components/src/hooks/`):

1. Mover o foco pra célula selecionada (ou pra primeira habilitada) ao abrir, e
   devolver pro campo ao fechar · o Esc já devolve.
2. Setas, Home/End, PageUp/PageDown dentro da grade, com roving tabindex: uma só
   célula no fluxo do Tab por vez.
3. Trocar `aria-pressed` por `role="grid"` + `role="row"`/`gridcell` +
   `aria-selected`.

Os dois componentes compartilham a casca (`DatePicker/pickerShell.module.css`) e
`dateUtils` desde sml-ui#103 · o hook é o terceiro pedaço do mesmo par, e corrigir
só um deixaria o formulário com dois teclados diferentes.

## Enquanto não entra

Nada a contornar do lado do Nutshell: o caminho de mouse funciona e o Tab chega
em tudo, só que devagar. Não usar o `MonthPicker` como única via de resposta num
fluxo que precise ser operável só por teclado em poucas teclas.
