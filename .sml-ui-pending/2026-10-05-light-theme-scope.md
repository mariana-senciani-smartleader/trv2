---
date: 2026-10-05
target: packages/components/src/styles/ (novo escopo de tema claro)
summary: falta um `[data-theme="light"]` pra superfície que é sempre clara usar token
---

## O que falta

Hoje os tokens `--sl-*` resolvem pro tema **ativo**. Não existe jeito de dizer
"este pedaço da tela é sempre claro, resolva os tokens no claro".

A consequência prática: toda superfície que não acompanha o tema do app precisa
abandonar o token e cravar o literal. É o caso do cartão de e-mail
(`src/components/email/EmailShell.tsx` e o corpo em
`src/modules/admin/setup/birthday-alert/components/BirthdayEmailPreview.module.css`, no Nutshell): um e-mail é sempre claro,
então corpo, assunto, footer, divisor e o chip de variável estão em hex fixo,
com comentário explicando. Funciona, mas é CSS que não acompanha mudança de
paleta e que um guardrail de cor vai acusar.

## Proposta

Um escopo que redeclare a paleta clara, no mesmo molde do bloco dark que já
existe:

```css
[data-theme="light"] {
  /* mesmos valores do :root claro · permite aninhar dentro de [data-theme="dark"] */
}
```

Com isso o consumidor envolve a superfície em `<div data-theme="light">` e volta
a usar `var(--sl-text-primary)`, `var(--sl-border-secondary)` e companhia.

Há precedente no próprio pacote: `studio-theme.css` já escopa a paleta por
atributo (`ae2976b` colocou a paleta clara no `:root` e escopou a escura em
`[data-theme="dark"]`).

## Onde apareceu

Revisão de DS da PR #82 do Nutshell (card ClickUp 86akrnb6z): as cores fixas do
preview de e-mail foram aceitas, com o pedido de registrar aqui o que falta no DS.

**Quando o `check:colors` entrar** (Nutshell PR #90), o `EmailShell` e o CSS do
corpo precisam de linha no teto do guardrail enquanto o escopo claro não existir.
