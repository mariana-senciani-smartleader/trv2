---
date: 2026-07-02
target: packages/components (@smartleader/ui) · Select
summary: Select é sempre combobox com busca; falta um modo "dropdown simples" (sem campo de busca) · prop `searchable?: boolean`
status: IMPLEMENTADO LOCAL · branch `feat/select-searchable` no ../sml-ui, consumido via yalc. Falta PR/publish no DS (story no NutBook + version bump).
---

## Problema

O `Select` do DS (`Select/Select.d.ts` · "Tier 1 · custom dropdown, search
built-in") **sempre** renderiza o campo de busca no topo do painel. Em formulários
com poucas opções fixas (ex.: 2-4 itens) a busca é ruído · o usuário só quer
abrir e escolher.

Contexto real: card 86agk3ba8 (Metas · Configuração do Ciclo de Metas → Range),
campo "Visibilidade de campos do range" com 3 opções (Ambos / Porcentagem /
Unidade de medida). Design pediu dropdown **sem busca**. O `<select>` nativo
resolve a busca mas não deixa estilizar a lista (cantos/hover são do browser).

## Correção sugerida no sml-ui

Adicionar prop opcional ao `Select`:

```ts
/** Mostra o campo de busca no topo do painel. Default: true.
 *  `false` = dropdown simples (só a lista de opções). */
searchable?: boolean;
```

- `searchable={false}` → esconde o input de busca e renderiza a lista direto.
- Manter tudo o mais igual (painel arredondado, hover cinza claro, item
  selecionado com check, keyboard nav Arrow/Enter/Esc, portal/scroll-fit).
- Default `true` · não quebra nenhum consumidor atual.

Alternativa (menos preferida): um componente novo `PlainSelect`. Preferimos o
prop porque reusa 100% do painel/estilo/a11y já existentes no `Select`.

## Implementação (feita local no ../sml-ui · branch `feat/select-searchable`)

`packages/components/src/Select/`:
- `types.ts` · novo prop `searchable?: boolean` (default `true`).
- `Select.tsx` · quando `searchable={false}`: input vira `readOnly` (sem
  digitar/filtrar), mostra sempre o label selecionado, sem placeholder
  "Buscar...", cursor `pointer`, `aria-autocomplete="none"`, e `canCreate`
  desligado. Todo o resto (painel arredondado, hover cinza, check, portal,
  keyboard nav) é reusado do próprio Select.

Consumido no Nutshell via yalc: `<Select searchable={false} />` em
`cycleConfig/CycleConfigRangeTab.tsx`. O componente local `PlainSelect` foi
removido.

## Falta pra fechar no DS (quando for publicar)

1. Story no NutBook cobrindo `searchable={false}`.
2. PR no repo sml-ui (branch `feat/select-searchable`) + version bump do pacote.
3. No Nutshell: trocar yalc por semver publicado (`npm run setup:clean`).
