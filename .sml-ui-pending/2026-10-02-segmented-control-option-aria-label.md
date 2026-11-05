---
date: 2026-10-02
target: packages/components/src/SegmentedControl/SegmentedControl.tsx
summary: aria-label por opção no SegmentedControl · opção só com ícone fica sem nome acessível
---

## Diff

```diff
 export interface SegmentedOption<T extends string> {
   value: T;
   label: ReactNode;
+  /** Nome acessível da opção · obrigatório na prática quando o label é só ícone. */
+  ariaLabel?: string;
   /** Optional · disables this option. */
   disabled?: boolean;
 }
@@
           <button
             key={option.value}
             type="button"
             role="tab"
             aria-selected={isActive}
+            aria-label={option.ariaLabel}
             disabled={option.disabled}
```

## Motivo

O alternador grade/lista da aba Ciclos (Metas) usa o SegmentedControl com ícones no label
(revisão de DS do PR #51). Sem `aria-label` por opção, o botão não tem nome acessível. No Nutshell,
enquanto isso não sai, o ícone recebe `title` (o `Icon` vira `role="img"` com nome) em
`src/modules/shared/goals/views/GoalsCyclesView.tsx`. Ao aplicar, trocar o `title` do ícone
pelo `ariaLabel` da opção.
