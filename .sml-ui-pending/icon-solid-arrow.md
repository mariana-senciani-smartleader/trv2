---
title: Icon · seta de ponta cheia
status: pending
origin: nutshell · informe de completude do perfil (86agmc1xx rev 2)
created: 2026-09-10
---

# Falta uma seta de ponta cheia no set

## O caso

O botão "Completar agora" do informe de completude rola a página até a seção ·
**nada abre embaixo**. A análise pediu de propósito uma flecha de haste longa
com **ponta triangular cheia**, justamente pra não sugerir dropdown.

O set do DS é Lucide, e lá toda seta tem a ponta aberta (dois traços):
`arrow-down`, `arrow-narrow-down`, `chevron-down`. Nenhuma comunica
"movimento", todas comunicam "expande".

Contorno local: SVG próprio em
`nutshell/src/modules/shared/profile/components/completion/ArrowDownLong.tsx`.

## Proposta

Um par `arrow-solid-down` / `arrow-solid-up` (ou uma variante `fill` no `Icon`,
se fizer sentido no gerador). O uso é recorrente: qualquer CTA de "leva você
até lá" tem o mesmo problema de vocabulário com chevron.
