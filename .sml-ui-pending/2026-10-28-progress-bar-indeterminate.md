---
date: 2026-10-28
target: packages/components/src/ProgressBar/
summary: ProgressBar ganha o modo indeterminado (sem value), para processo sem progresso conhecido
---

## Problema

O `ProgressBar` só tem o modo determinado (`value` obrigatório). O modal "Inserir metas em massa"
(`src/modules/shared/goals/components/BulkImportModal/`) precisa de uma barra indeterminada quando o
backend não informa o progresso linha a linha. Hoje ela é montada à mão no Nutshell
(`BulkImportModal.tsx`, bloco `styles.indeterminate`, e `BulkImportModal.module.css`, `.indeterminate`,
`.indeterminateFill` e `@keyframes slide`). Apontado pelo Bruno na revisão do PR #110.

## Proposta

```diff
 export interface ProgressBarProps {
-    value: number;
+    /** Ausente com `indeterminate` · a barra anima sem percentual. */
+    value?: number;
+    /** Progresso desconhecido · faixa de marca deslizando no trilho, sem `aria-valuenow`. */
+    indeterminate?: boolean;
```

- Trilho e faixa com os mesmos tokens do modo determinado (`--sl-gray-200`, `--sl-brand-600`,
  `--sl-radius-full`).
- `role="progressbar"` sem `aria-valuenow`, com `aria-valuetext` opcional ("Em andamento").
- `prefers-reduced-motion`: faixa parada no meio do trilho.

Depois de publicado, trocar o bloco manual do `BulkImportModal` por `<ProgressBar indeterminate label="Importando metas" />`
e apagar o CSS local.
