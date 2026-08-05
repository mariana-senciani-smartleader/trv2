---
date: 2026-08-05
target: packages/components/src/AcademyShowcase/AcademyShowcase.module.css
summary: Showcase mobile via @container studio-preview (FixedPreview)
status: applied-in-sml-ui-source · patched-in-nutshell-node_modules-css
---

## Problema

`AcademyShowcase` usava `@media (max-width: 767px)`. No Studio o preview
mobile é `max-width` no frame (não iframe) · o media query lê a **janela**
e o layout desktop (sidebar 144px + main 88%) esmaga em ~311px.

## Fix

`@media` (viewport real) **e** `@container studio-preview` (FixedPreview):

- layout column
- sidebar hidden
- main 100%
- cards column · portrait com `aspect-ratio: 4/5`
- title densificado
- stats 1 col &lt;420px

## Nutshell

`FixedPreview.module.css` já define `container-name: studio-preview`.
Enquanto o pacote 0.20.0 nao publicar, o `index.css` instalado foi patchado
in-place (hashes `_64u9o_`) · rebuild completo do dist local quebra Tabs/etc.
