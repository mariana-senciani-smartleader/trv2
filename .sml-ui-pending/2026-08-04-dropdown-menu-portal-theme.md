---
date: 2026-08-04
target: packages/components/src/DropdownMenu/DropdownMenu.tsx
summary: portal deve herdar/propagar data-theme (dark) do trigger
---

## Motivo

`DropdownMenu` (e `Modal`) usam `FloatingPortal` no `document.body`. No Studio
UC o rail tem `data-theme="dark"` local, mas o `<html>` pode estar light · o
menu abre branco (e `destructive` some no contraste).

Workaround no Nutshell (`PagesPanel`): MutationObserver carimba
`data-theme="dark"` em `[role="menu"]` / `[role="dialog"]` enquanto aberto.

## Diff sugerido

```tsx
// No painel portaled do DropdownMenu:
<div
  ref={refs.setFloating}
  className={panelClass}
  style={floatingStyles}
  data-theme={theme} // prop opcional · ou herda do trigger via closest('[data-theme]')
  {...getFloatingProps()}
>
```

Mesma ideia no `Modal` overlay/dialog. Ideal: ler `data-theme` do nó trigger
(`reference.closest('[data-theme]')`) e copiar pro portal automaticamente.
