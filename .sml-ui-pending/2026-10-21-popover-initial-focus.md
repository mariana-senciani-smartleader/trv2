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

`src/modules/admin/setup/custom-fields/components/RenameFieldPopover.tsx`
contorna com um `focusin` que devolve o foco ao input nos primeiros 500 ms
depois de abrir. Remover quando o DS publicar a prop.
