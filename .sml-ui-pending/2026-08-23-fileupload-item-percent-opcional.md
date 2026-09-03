---
date: 2026-08-23
target: packages/components/src/FileUpload/FileUploadItem.tsx
summary: percentual do variant `compact` deixa de aparecer quando não houve upload
---

## Problema

No variant `compact`, o `FileUploadItem` renderiza o percentual **sempre**:

```tsx
{variant === 'compact' && (
  <span className={styles.itemPercentInline}>{Math.round(percent)}%</span>
)}
```

E o percentual tem fallback pra 100 quando o arquivo está completo:

```tsx
const percent = file.progress ?? (status === 'complete' ? 100 : 0);
```

Resultado: um arquivo apenas **escolhido** (sem upload nenhum) aparece como
`48 KB · 100%`. Em fluxo de importação por planilha isso mente: a pessoa lê
"100%" e entende que a carga já foi enviada, quando ela ainda não clicou no botão
de importar. Não há prop pra suprimir.

## Diff

```diff
-        {variant === 'compact' && (
-          <span className={styles.itemPercentInline}>{Math.round(percent)}%</span>
-        )}
+        {/* Só mostra percentual quando existe progresso de verdade · arquivo
+            apenas escolhido (progress undefined) não é upload a 100%. */}
+        {variant === 'compact' && file.progress != null && (
+          <span className={styles.itemPercentInline}>{Math.round(percent)}%</span>
+        )}
```

## Motivo

Consumido pelo modal "Inserir metas em massa" do módulo de Metas (Nutshell), onde
o arquivo é selecionado num passo e enviado em outro. Enquanto isto não é
aplicado, o modal mostra `100%` num arquivo que ainda não foi importado.

Compatibilidade: quem passa `progress` continua vendo o percentual igual. Só muda
o caso `progress` ausente, que hoje inventa 100.
