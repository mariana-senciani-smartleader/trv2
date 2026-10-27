---
date: 2026-10-16
target: packages/components/src/Toggle/Toggle.tsx
summary: input do Toggle sai sem nome acessível · ignora aria-label e não liga o label
---

## Motivo

No "Adicionar emblema" do Feedback (`src/modules/shared/feedback/badges/components/BadgeFormModal.tsx`),
o `Toggle` com `label="Restrito a administradores"` renderiza o input como
`<input id="sl-toggle-…" role="switch" type="checkbox">`, sem `aria-label`,
`aria-labelledby` nem `<label for>` apontando pra ele. O leitor de tela anuncia
"switch, on" (o `value` padrão do checkbox). Passar `aria-label` também não
chega no input, embora `ToggleProps` o declare.

## Diff sugerido

Repassar `aria-label` pro `<input>` e, quando houver `label`, ligar o texto ao
input: `aria-labelledby={labelId}` (e `aria-describedby` para `supportingText`),
ou envolver tudo num `<label htmlFor={id}>`.
