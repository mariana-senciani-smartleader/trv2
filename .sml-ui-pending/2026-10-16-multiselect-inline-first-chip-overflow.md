---
date: 2026-10-16
target: packages/components/src/MultiSelect/MultiSelect.tsx (+ MultiSelect.module.css)
summary: chipOverflow="inline" estoura quando o primeiro chip não cabe; a seta sai do lugar · primeiro chip deve encolher com reticências
---

## Status (19/10/2026, fim do dia)

O protótipo das Matrizes **não usa mais o `MultiSelect`**: o PO ficou com a V2 (busca simples com `Select` + Smart Filter). As mudanças na branch `fix/multiselect-inline-first-chip` do sml-ui (9bed8fc chip que encolhe, 83ae44c `chipLabel` e rótulo do painel que encolhe, 8464df8 busca inline que empurra os chips) seguem válidas para qualquer `MultiSelect` inline com rótulos largos, mas nada no Nutshell depende delas. O `@smartleader/ui` 0.28.0 publicado já tem o que a V2 usa (`Select` com option rica e `triggerText`), então a worktree pode voltar ao pacote publicado (`npm run setup:clean`).

## Status anterior (16/10/2026)

Correção aplicada, ainda **não commitada nem publicada**, na worktree
`~/Projetos/sml-ui-wt-multiselect`, branch `fix/multiselect-inline-first-chip` (saída de
`origin/main`, 0.28.0), com changeset `patch`. O protótipo das Matrizes roda com ela via yalc
(`package.json` do Nutshell aponta para `file:.yalc/@smartleader/ui`). Ao publicar, voltar o
Nutshell para o semver (`npm run setup:clean`) com o range da versão nova e apagar este arquivo.

## Problema

No modo `chipOverflow="inline"` o MultiSelect sempre mantém o **primeiro chip** visível e só
resume os seguintes em `+N`. Quando o primeiro chip sozinho não cabe junto do `+N`, do campo de
busca e da seta, ele estoura para a esquerda do trigger e o campo de busca (largura mínima de
80px) passa por cima da seta, que deixa de ficar encostada na borda direita.

Medido no Nutshell, protótipo de compartilhamento de matrizes (Exceções → "Adicionar
avaliados"), trigger de 280px com 4 seleções e label com avatar + nome:

| Peça | Largura |
|---|---|
| Primeiro chip ("Bianca Cavalcante" com avatar) | 183px, começando 31px à esquerda do trigger |
| `+3` | 35px |
| Busca (`flex: 1 1 0%`, mínimo 80px) | 80px, sobreposta à seta |
| Seta | 16px |

## Causa

O chevron é `position: absolute; right: 14px`, mas o `.triggerInline` tem `overflow: hidden` com
`nowrap`. Quando o primeiro chip + `+N` + a busca (mínimo 80px) passam da largura útil, o
conteúdo transborda e, ao focar a busca, o trigger **rola na horizontal** (scrollLeft ≈ 47px no
caso medido). Elementos absolutos rolam junto, então o chevron sai da ponta direita.

## Correção proposta (sml-ui 0.28.0, sem mudança no 0.27.2 → 0.28.0)

```css
/* MultiSelect.module.css · o primeiro chip visível pode encolher com reticências,
   assim primeiro chip + "+N" + busca nunca passam da linha e o trigger não rola. */
.triggerInline .chip:not(.chipOutOfFlow) {
  flex-shrink: 1;
  min-width: 0;
  overflow: hidden;
}

.triggerInline .chip:not(.chipOutOfFlow) > :first-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* No modo inline a busca não precisa reservar 80px · o painel abre ao clicar. */
.triggerInline .search {
  min-width: 24px;
}
```

E no `MultiSelect.tsx`, envolver o `o.label` do chip num `<span className={styles.chipLabel}>`
para o texto (ou ReactNode) truncar sem esmagar o botão de remover; o seletor acima vira
`.triggerInline .chipLabel`.

## Comportamento esperado

1. O primeiro chip continua visível ao lado do `+N` (decisão do PO em 16/10/2026) e encolhe com
   reticências quando não cabe inteiro, por exemplo "Bianca Cava… · +3".
2. A seta fica sempre na ponta direita do trigger (fora do fluxo dos chips, como no modo
   `wrap`), e a busca encolhe antes de invadir a seta.

## Motivo

Com `wrap` o campo cresce uma linha por seleção. Na lista de exceções, com "Selecionar todos",
seriam 24 chips empilhados repetindo a lista que já aparece logo abaixo. O `inline` é o modo
certo para esse caso, mas hoje não se sustenta com labels largos. Enquanto não houver correção,
o Nutshell usa `wrap` (sem override local, conforme a política de `.sml-ui-pending/`).
