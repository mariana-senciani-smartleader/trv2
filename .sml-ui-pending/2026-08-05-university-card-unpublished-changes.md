---
date: 2026-08-05
target: packages/components/src/UniversityCard/
summary: UniversityCard mostra quantidade e tipos de ajustes não publicados
status: applied-in-sml-ui-source
---

## Status

Já aplicado no fonte do `sml-ui` (`types.ts`, `UniversityCard.tsx`, `.module.css`, `index.ts`).

Nutshell já passa `unpublishedChanges` a partir do diff `describePublishChanges`
(rascunho vs última versão em `loadVersions`).

## O que o pacote ganhou

- Prop opcional `unpublishedChanges?: { count; kindsLabel? }`
- Linha sob as métricas: `N ajustes não publicados · Identidade, Hero, …`
- Cor âmbar alinhada ao badge de rascunho

## Após publish / yalc

1. `npm run sml-ui:push` (ou bump + install limpo)
2. Hard refresh / limpar `node_modules/.vite` se o CSS Module não atualizar
