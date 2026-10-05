---
date: 2026-08-04
target: packages/components/src/StudioEditorToolbar/StudioEditorToolbar.module.css
summary: fundo da toolbar = --sl-topmenu-bg (mesma cor da TopMenu)
---

## Motivo

No Studio UC a `StudioEditorToolbar` ficava mais clara que a TopMenu porque
usava `hsl(var(--studio-background) / 0.8)` + blur. Deve casar com a barra
global (`var(--sl-topmenu-bg)`).

## Diff

```diff
 .toolbar {
-  border-bottom: 1px solid hsl(var(--studio-border));
-  background-color: hsl(var(--studio-background) / 0.8);
-  backdrop-filter: blur(4px);
+  border-bottom: 1px solid var(--sl-border-secondary);
+  background-color: var(--sl-topmenu-bg);
 }
```

Já aplicado no clone local `../sml-ui`. Nutshell precisa de `yalc`/`sml-ui:push`
(ou bump publicado) pra pegar o CSS · workaround local abaixo no `node_modules`
só pra sessão atual.
