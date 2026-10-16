---
date: 2026-10-15
target: packages/components/src/Table/Table.tsx
summary: o `helper` da coluna passa a abrir o Tooltip do DS em vez do `title` nativo
origin: nutshell · relatório "Feedbacks pendentes de assinatura" (task 86ak7u735)
---

# `TableColumn.helper` não abre tooltip

## O que acontece

O ícone `help-circle` do cabeçalho só tem `title` + `aria-label`:

```tsx
e.helper && <span className={styles.helperIcon} title={e.helper} aria-label={e.helper}>
  <HelpCircle size={14} aria-hidden="true" />
</span>
```

Resultado: nada aparece no hover (o `title` nativo demora ~1s, some no app
desktop e não abre por teclado, já que o span não é focável). O Victor reportou
como "o ícone de interrogação não está funcionando".

## Diff proposto

```diff
-e.helper && (
-  <span className={styles.helperIcon} title={e.helper} aria-label={e.helper}>
-    <HelpCircle size={14} aria-hidden="true" />
-  </span>
-)
+e.helper && (
+  <Tooltip text={e.helper} side="top" arrow>
+    <span className={styles.helperIcon} tabIndex={0} role="img" aria-label={e.helper}>
+      <HelpCircle size={14} aria-hidden="true" />
+    </span>
+  </Tooltip>
+)
```

E no `.helperIcon`, um `:focus-visible` com o anel de foco do DS.

## Enquanto não sai

O Nutshell não usa `helper` na coluna de status do relatório: monta o cabeçalho
com o `Tooltip` do DS (`HeaderWithHelp` em
`src/modules/admin/feedback/components/PendingSignaturesReport.tsx`). Quando o
pacote corrigir, volta pra `helper` e apaga o `HeaderWithHelp`.
