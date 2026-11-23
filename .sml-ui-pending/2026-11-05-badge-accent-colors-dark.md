---
date: 2026-11-05
target: packages/components/src/Badge/Badge.module.css
summary: Badge com cores de destaque (purple e demais) tem cor fixa e não troca no tema escuro
---

## Por quê

No `Badge`, `brand`, `gray`, `success`, `warning` e `error` leem tokens que trocam no
escuro. As cores de destaque (`blue-light`, `blue`, `indigo`, `purple`, `pink`, `orange`,
`blue-gray`, `gray-blue`) usam hex fixo (ex.: `purple` com fundo `#ebe9fe`) e viram uma
pílula clara em cima da tela escura. No Nutshell, o selo "Admin Master" do catálogo de
relatórios da Avaliação Formal usava `purple`.

## Status

**Não aplicado** no `../sml-ui`. O Nutshell contorna usando `success` no selo (ver
`EvaluationReports.tsx`) · voltar para `purple` quando o DS corrigir.

## Proposta

Trocar o hex fixo das cores de destaque por tokens com variante escura (fundo e texto),
na mesma lógica de `brand`/`success`, para `pill-color` e `badge-color`.
