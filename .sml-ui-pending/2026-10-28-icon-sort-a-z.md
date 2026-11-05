---
date: 2026-10-28
target: packages/components/src/Icon/ (set de ícones)
summary: ícone de ordenar de A a Z (seta para baixo + A/Z) no set do DS
---

## Problema

A Lista de Metas tem o botão "Ordenar de A a Z" ao lado do seletor de ordenação. O set do DS não tem
um glifo de ordem alfabética (o equivalente ao `arrow-down-a-z` do Lucide). O PR #110 usa o `Button`
do DS só de ícone com `arrow-down` provisório (`src/modules/shared/goals/components/GoalsList.tsx`).
Apontado pelo Bruno na revisão do PR #110.

## Proposta

Adicionar ao set um ícone de ordenação alfabética (ex.: `sort-a-z` e `sort-z-a`), no mesmo traço dos
demais (24×24, stroke 2). Glifo de referência: seta para baixo à esquerda, "A" em cima e "Z" embaixo à
direita.

Depois de publicado, trocar `arrow-down` pelo ícone novo no `GoalsList.tsx` e tirar a menção a
este arquivo do comentário.
