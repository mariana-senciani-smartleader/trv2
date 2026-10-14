---
title: ContentDivider · linha pintada com token de fundo (some no branco)
status: pending
origin: nutshell · Pesquisas > Plano de ação (modal do plano, modo leitura) · card 86ajjn4zq
created: 2026-10-13
---

# `ContentDivider` desenha a linha com `--sl-color-background-secondary`

## O caso

No modal do plano de ação, o Victor pediu divisores entre as seções do modo
leitura. O `ContentDivider` (barrel `legacy/content-divider`) renderiza, mas a
linha não aparece: medido em 13/10/2026 no 0.27.2, o `.sl-content-divider__line`
tem `background: var(--sl-color-background-secondary)`, que resolve pra
`rgb(250, 250, 250)` no tema claro · praticamente o mesmo branco do corpo do modal.

Além de ser token de **fundo** usado como cor de **borda**, é um token legado
(`--sl-color-*`), que não acompanha o tema escuro como os `--sl-*` canônicos.

Contorno local (sem tocar na classe do pacote): `<hr>` próprio com
`border-top: 1px solid var(--sl-border-secondary)` em
`src/modules/shared/surveys/components/action-plan/ActionPlanDetails.module.css`.

## Proposta

- `.sl-content-divider__line { background: var(--sl-border-secondary); }`
  (o mesmo token dos divisores internos do Modal, do DropdownMenu e do Select).
- Aproveitar e trocar `--sl-spacing-3` / `--sl-spacing-2` e as
  `--sl-typography-*` do conteúdo central pelos tokens canônicos.
- Levar o componente do `legacy/` pro barrel principal como `Divider`, já que é
  peça básica de layout.

Quando sair, o Nutshell troca o `<hr className={styles.divider} />` pelo
`ContentDivider` e apaga o `.divider` local.
