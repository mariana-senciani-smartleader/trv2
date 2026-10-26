---
date: 2026-10-08
target: packages/components/src/DropdownMenu/DropdownMenu.tsx (+ DropdownMenu.module.css)
summary: animação suave de entrada e saída do painel do DropdownMenu (hoje aparece e some seco)
---

## Por quê

Pedido do Victor no menu **Configurações** da lista de avaliações do Desempenho
(task 86ac49jh7): o painel do `DropdownMenu` aparece e some de uma vez, sem
transição. A animação não dá pra fazer no consumidor (invariante 12), e a saída
nem seria possível de fora: o painel é desmontado no mesmo render em que `open`
vira `false` (`{open && <FloatingPortal>…}`).

Vale pra **todos** os `DropdownMenu` do produto (menu de ações das tabelas,
Configurações, etc.), que é o comportamento desejado: animação é do DS.

## Status

**Não aplicado** no `sml-ui` (decisão do Victor em 08/10/2026: só registrar). Hoje
na `main` (`7d28ffd`) nenhum componente usa `useTransitionStyles`. O clone local
`C:\Projetos-SML\sml-ui` está na branch `feat/datepicker-min-max` com alterações
não commitadas · aplicar a partir da `main`, em outra branch ou worktree.

## Especificação

Timings do padrão de popovers do Nutshell (`.nutshell/patterns/animations.md`):

| | Duração | Curva | De → para |
|---|---|---|---|
| Entrada | 180ms | `ease-out` | opacity 0 → 1 · scale 0.97 → 1 · 4px vindo do trigger → 0 |
| Saída | 150ms | `ease-in` | o inverso |

- `transform-origin` no canto do trigger (ex. `bottom-end` → `top right`), pra o
  menu "sair" do botão.
- `prefers-reduced-motion: reduce` → sem transição (abre e fecha seco, como hoje).
- Durante a saída o painel continua no DOM por 150ms · `pointer-events: none` pra
  não aceitar clique num menu que já está fechando.

## Diff

```diff
 import {
   useFloating,
   autoUpdate,
   offset,
   flip,
   shift,
   useClick,
   useDismiss,
   useRole,
   useListNavigation,
   useInteractions,
+  useTransitionStyles,
   FloatingPortal,
   FloatingFocusManager,
   type Placement,
 } from "@floating-ui/react";
 import styles from "./DropdownMenu.module.css";
+
+/* Padrão de popovers do Nutshell: entra em 180ms ease-out, sai em 150ms ease-in,
+   fade + scale leve vindo do lado do trigger. */
+const ENTER_MS = 180;
+const EXIT_MS = 150;
+/** Distância, em px, de onde o painel parte em direção à posição final. */
+const TRAVEL_PX = 4;
+
+type Side = "top" | "bottom" | "left" | "right";
+
+const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };
+
+/** Canto do painel encostado no trigger · é dali que o scale cresce. */
+function transformOrigin(placement: Placement): string {
+  const [side, align] = placement.split("-") as [Side, "start" | "end" | undefined];
+  const edge = OPPOSITE[side];
+  if (side === "top" || side === "bottom") {
+    return `${edge} ${align === "start" ? "left" : align === "end" ? "right" : "center"}`;
+  }
+  return `${align === "start" ? "top" : align === "end" ? "bottom" : "center"} ${edge}`;
+}
+
+/** Posição inicial: um pouco recuado em direção ao trigger. */
+function enterFrom(side: Side): string {
+  const axis = side === "top" || side === "bottom" ? "translateY" : "translateX";
+  const sign = side === "bottom" || side === "right" ? -1 : 1;
+  return `${axis}(${sign * TRAVEL_PX}px) scale(0.97)`;
+}

 ...

   const { refs, floatingStyles, context, isPositioned } = useFloating({
     open,
     onOpenChange: setOpen,
     placement,
+    /* Posiciona por top/left em vez de `transform: translate(...)` · libera o
+       `transform` pra animação (os dois no mesmo style se sobrescrevem). */
+    transform: false,
     middleware: [offset(6), flip({ padding: 8 }), shift({ padding: 8 })],
     whileElementsMounted: autoUpdate,
   });
+
+  /* `isMounted` segura o painel no DOM durante a saída. */
+  const { isMounted, styles: transitionStyles } = useTransitionStyles(context, {
+    duration: { open: ENTER_MS, close: EXIT_MS },
+    initial: ({ side }) => ({ opacity: 0, transform: enterFrom(side) }),
+    open: { transitionTimingFunction: "ease-out" },
+    close: { transitionTimingFunction: "ease-in" },
+    common: ({ placement: resolved }) => ({ transformOrigin: transformOrigin(resolved) }),
+  });

 ...

-      {open && (
+      {isMounted && (
         <FloatingPortal>
           <FloatingFocusManager context={context} modal={false}>
             <div
               ref={refs.setFloating}
               className={panelClasses}
               style={{
                 ...floatingStyles,
+                ...transitionStyles,
                 visibility: isPositioned ? "visible" : "hidden",
+                /* Fechando · ainda visível por 150ms, mas não aceita clique. */
+                pointerEvents: open ? undefined : "none",
                 ...(resolvedMinWidth ? { minWidth: resolvedMinWidth } : {}),
               }}
```

```diff
 /* DropdownMenu.module.css */
+
+/* Sem animação pra quem pediu menos movimento · o inline do useTransitionStyles
+   perde pro !important. O desmonte segue no tempo do hook, então nada trava. */
+@media (prefers-reduced-motion: reduce) {
+  .panel {
+    transition: none !important;
+  }
+}
```

## Ao aplicar, conferir

- **Testes do `DropdownMenu`**: fechar agora leva 150ms até o painel sair do DOM ·
  asserts de "menu sumiu" logo após selecionar/Esc precisam de `waitFor` (ou fake
  timers). Abrir continua montando na hora.
- **`flip`/`shift`** seguem funcionando com `transform: false` (o floating-ui só
  troca translate por top/left). Conferir no NutBook um menu perto da borda.
- Foco por teclado (`FloatingFocusManager`) e navegação por setas inalterados.
- Changeset `patch` (comportamento visual, sem mudança de API).
- Depois, avaliar o mesmo tratamento no `Popover` e nos dropdowns portados
  (`Select`, `DatePicker`, `MultiSelect`) pra o DS ficar coerente.
