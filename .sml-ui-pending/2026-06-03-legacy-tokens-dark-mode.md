---
date: 2026-06-03
target: packages/tokens (@smartleader/ui-tokens) · sincronizar versão com @smartleader/ui + gerar dark
summary: ui-tokens linkado está descasado do ui · ~77 tokens --sl-color-* referenciados pelos componentes não existem; e legacy-tokens.css é light-only
---

## Problema

O CSS dos componentes (`@smartleader/ui` · `dist/index.css`, v0.10) referencia
~105 tokens `--sl-color-*`, mas o `@smartleader/ui-tokens` linkado via yalc
(v0.1) **não define ~77 deles**. Famílias faltando:

- `--sl-color-base-white`, `--sl-color-text-inverse-primary`
- escala `--sl-color-brand-*`, `--sl-color-primary-*`
- escala `--sl-color-gray-*` e `--sl-color-gray-light-mode-*`
- `--sl-color-error-{500,600}`, `--sl-color-success-600`
- `--sl-color-background-alpha-dark`, `--sl-color-gray-light-mode-alpha-500`
- ~41 `--sl-color-componentcolors-badge-*` (Tag/Badge)

Sintoma: componentes que dependem desses tokens renderizam **sem cor de
fundo/borda**. Ex.: `GroupTabs` usa `--sl-color-gray-light-mode-50/200`
(container) e `--sl-color-base-white` (pílula selecionada) · sem eles, o
segmentado não aparece. Toggle/Checkbox/RadioGroup usam `--sl-color-background-*`
/ `--sl-color-border-*` (esses até existem) e por isso pareciam "meio certos".

Além disso, mesmo os tokens que existem em `legacy-tokens.css` são **light-only**
(arquivo só tem `:root`, sem bloco `[data-theme="dark"]`).

## Correção esperada no sml-ui

1. Republicar `@smartleader/ui-tokens` na versão que acompanha o `@smartleader/ui`
   atual (os tokens `--sl-color-gray-light-mode-*`, `--sl-color-base-white`, etc.
   devem ser emitidos pelo pipeline de tokens · Style Dictionary).
2. Gerar a variante dark (`[data-theme="dark"] { --sl-color-*: ... }`) no mesmo
   `legacy-tokens.css`, espelhando o tema dark do DS 4.0.

## Workaround atual no Nutshell (remover quando o fix subir)

- `src/main.tsx` importa `@smartleader/ui-tokens/legacy-tokens.css` (antes do
  `global.css`) · cobre os tokens que o pacote define, em light.
- `src/styles/tokens.css` · bloco "Bridge · tokens legacy": remapeia as FAMÍLIAS
  `--sl-color-*` (base/background/border/text/brand/primary/gray/gray-light-mode/
  status) pros tokens `--sl-*` do Nutshell via `var()` · light correto e dark
  herdado automaticamente. Badges (`--sl-color-componentcolors-badge-*`) ficaram
  de fora (não usados nesta tela).
  Quando o ui-tokens sincronizar versão + ganhar dark nativo, o bridge pode ser
  removido.
- `src/styles/tokens.css` · `--sl-text-error-primary` (short-form) definido como
  `var(--sl-error-600)`. O `DropdownMenu` (item destrutivo · "Excluir") lê esse
  token, mas o ui-tokens só emite o legacy `--sl-color-text-error-primary`. Sem a
  ponte o item herda preto. Remover quando o ui-tokens emitir o short-form.
