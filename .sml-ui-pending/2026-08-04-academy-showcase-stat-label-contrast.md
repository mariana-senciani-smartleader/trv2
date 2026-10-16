---
date: 2026-08-04
target: packages/components/src/AcademyShowcase/AcademyShowcase.module.css
summary: statLabel usa --sl-text-tertiary (contraste dark mode)
status: applied-locally-in-sml-ui
---

## Diff

```diff
 .statLabel {
   margin-top: 2px;
-  color: var(--sl-text-quaternary);
+  /* tertiary (nao quaternary) · labels de metrica precisam de contraste
+     legivel em dark mode / temas escuros com muted-foreground ~50% L. */
+  color: var(--sl-text-tertiary);
   font-size: var(--sl-text-xs);
   line-height: 1.3;
 }
```

## Motivo

No canvas da universidade (tema dark roxo), `.statLabel` com `--sl-text-quaternary` resolvia pra `muted-foreground` ~50% L sobre card ~12% L · contraste insuficiente ("conteudos", "carga horaria", "inscritos ativos" quase ilegivel).

## Nota Nutshell

Enquanto o pacote nao sobe, `styles/sml-ui-overrides.css` mapeia `--sl-text-quaternary` (e tertiary/secondary) pra `secondary-foreground` pra destravar o contraste no consumer.
