---
date: 2026-08-04
target: packages/components/src/LandingSectionsPanel/LandingSectionsPanel.module.css
summary: trocar --studio-* por tokens canônicos --sl-* (ou documentar bridge obrigatório)
---

## Motivo

No Nutshell o rail do Studio não define `--studio-foreground` / `--studio-muted` etc.
`LandingSectionsPanel` (e outros painéis Studio do pacote) ficam ilegíveis
(contraste quebrado · `hsl(var(--studio-*))` sem valor).

Workaround no Nutshell: `SectionsRailPanel` local com `--sl-*`.

## Diff sugerido

Migrar cores do `LandingSectionsPanel.module.css` (e siblings Studio) de
`hsl(var(--studio-…))` para `var(--sl-text-primary)` / `var(--sl-bg-secondary)` /
`var(--sl-border-secondary)`, alinhado ao restante do DS 4.0.

Alternativa: exportar um helper CSS `.sl-studio-theme` que mapeia `--studio-*`
a partir dos tokens `--sl-*`, e documentar que o consumer precisa montar o
painel dentro desse host.
