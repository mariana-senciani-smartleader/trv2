---
date: 2026-06-03
revalidado: 2026-10-26 · contra @smartleader/ui 0.30.1 e @smartleader/ui-tokens 0.27.1
target: packages/tokens (@smartleader/ui-tokens) · sincronizar versão com @smartleader/ui + gerar dark
summary: legacy-tokens.css segue light-only e sem 38 dos --sl-color-* que o CSS do ui consome · MAS o tokens.css canônico já resolve, e o Nutshell é que não o importa
---

## ⚠️ Revalidação de 26/10/2026 · leia isto antes do resto

A revisão de DS do PR #22 pediu para revalidar este documento contra a 0.30. Feito, e
**metade dele mudou de dono**:

**Elevação / sombra · RESOLVIDO no DS, pendente no Nutshell.** O
`packages/tokens/src/nutshell/tokens.css` já tem o bloco
`:root[data-theme='dark']` com a escala `--sl-shadow-xs`…`-xl` em preto puro, e ele é
publicado em `@smartleader/ui-tokens/tokens.css` desde a 0.27.1 · com um comentário que
explica exatamente o mesmo problema. **Não abrir PR no sml-ui por isto.** O que falta é
do lado de cá: `src/main.tsx` importa `@smartleader/ui-tokens/legacy-tokens.css` e
**não importa o `tokens.css` canônico**, então a escala chega pelo legacy (light-only) e
o bloco dark nunca entra. Enquanto esse import não acontece, `src/styles/tokens.css`
carrega um espelho do bloco, marcado para apagar.

**Cores · continua valendo, e pior do que o doc dizia.** Medido no app rodando: dos
**60** `--sl-color-*` que o `dist/index.css` do `@smartleader/ui` consome, o
`ui-tokens` **não emite 38**, e **36 resolvem VAZIO**. A "ponte" descrita na seção de
workaround abaixo não cobre mais essas famílias. E `legacy-tokens.css` segue com zero
blocos `[data-theme="dark"]`.

Os números do corpo original (v0.10, v0.1, ~77 tokens) são de junho e ficam como
histórico.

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
