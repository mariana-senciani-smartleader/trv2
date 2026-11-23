---
title: Popover · foco inicial cai no painel, não no primeiro campo
status: pending
origin: nutshell · Setup > Campos Personalizados (renomear campo)
created: 2026-10-21
---

# O `Popover` não deixa o consumidor escolher o foco inicial

## Reprodução

1. Abrir um `Popover` cujo conteúdo tem um `<Input autoFocus />`.
2. `document.activeElement` é o `div` do painel (`role="dialog"`), não o input.

## A causa

O painel nasce com `visibility: hidden` até o `isPositioned` do floating-ui.
O `FloatingFocusManager` roda o foco inicial (`initialFocus` default `0`, o
primeiro tabbable) nesse momento: com o painel invisível não há tabbable, ele
cai no próprio painel, e isso acontece **depois** do `autoFocus` do filho.
Um `focus()` manual depois que o painel aparece permanece · o problema é só a
ordem da abertura.

## Proposta

Repassar `initialFocus` (e `returnFocus`) pro `FloatingFocusManager`, como o
floating-ui já aceita:

```tsx
export interface PopoverProps {
  /** Elemento que recebe o foco ao abrir · índice de tabbable ou ref. Default 0. */
  initialFocus?: number | React.RefObject<HTMLElement | null>;
}

<FloatingFocusManager context={context} modal={false} initialFocus={initialFocus}>
```

Vale também rever o default: com o painel invisível na primeira passada, `0`
nunca acha o primeiro campo. Medir o foco com o `visibility: hidden` antes de
assumir que o default atende.

## No Nutshell

Achado no renomear em linha da réplica de Campos Personalizados, que contornava
com um `focusin` devolvendo o foco ao input nos primeiros 500 ms. Essa tela saiu
em 22/10/2026 (ficou só o editor em modal), então não há contorno no código hoje ·
o defeito do DS continua e vale para o próximo Popover com campo de texto.
