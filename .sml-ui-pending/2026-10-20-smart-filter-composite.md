---
date: 2026-10-20
target: packages/components/src/legacy/smart-filter/ (substituir por um SmartFilter composto do DS 4)
summary: SmartFilter quebrado nas versões publicadas · pedido de um Smart Filter composto (Sheet + categorias + valores)
---

## Por quê

O `SmartFilter` legado (`packages/components/src/legacy/smart-filter/SmartFilter.css`) usa tokens que
não existem mais (`--sl-color-base-white`, `--sl-color-gray-light-mode-*`). Uma `border` com token
inexistente invalida a declaração inteira, então o componente renderiza sem fundo, sem bordas e sem
separação entre as seções nas versões publicadas **0.27.x e 0.28.0**.

A correção dos tokens existe no commit `ab24baa` do sml-ui (`fix(smart-filter): tokens vigentes no lugar
da nomenclatura morta`), mas só está nas branches `feat/nutshell-performance-ds` e
`local/yalc-nutshell-integration`. Não chegou à `main` nem a uma versão publicada.

Enquanto isso, três PRs do Nutshell compõem o filtro localmente com `Sheet`, `Checkbox`, `Radio`, `Input`
e `Badge`, cada uma com sua cópia:

- PR #83 (Metas em massa): `src/modules/shared/goals/components/SmartFilterSheet.tsx`.
- PR #98 (Validação das Indicações): `src/modules/shared/indications/components/SmartFilterSheet.tsx`,
  copiado do #83.
- PR #102 (Plano de ação de Pesquisas): `src/modules/shared/surveys/components/action-plan/ActionPlanFiltersSheet.tsx`.

## Status

**Não aplicado** no `../sml-ui`.

## Proposta

Um `SmartFilter` composto no DS 4, com o layout que as três cópias já usam:

- `Sheet` à esquerda, título "Smart Filter";
- coluna de categorias (botão com ícone, rótulo, contador `Badge` e chevron);
- painel de valores da categoria ativa: `Checkbox` com "Selecionar tudo" (múltipla) ou `Radio` (única),
  com busca a partir de N opções;
- rodapé "Limpar Filtro · N filtros · Salvar".

Contrato sugerido (o mesmo de `smartFilter.ts` nas cópias):

```ts
interface SmartFilterCategory {
  id: string;
  label: string;
  icon: IconName;
  mode: 'single' | 'multi';
  options: { value: string; label: string }[];
  defaultValue?: string; // categoria `single` · não conta como filtro aplicado
}

interface SmartFilterProps {
  open: boolean;
  onClose: () => void;
  categories: SmartFilterCategory[];
  applied: Record<string, string[]>;
  onApply: (filters: Record<string, string[]>) => void;
  searchThreshold?: number; // default 12
}
```

Os botões de categoria passam a vir do DS, e o botão "Filtro Smart" com contador na toolbar pode
virar um `SmartFilterTrigger` do mesmo pacote.

## Quando publicar

Trocar as três cópias pelo componente do pacote e apagar os `SmartFilterSheet.tsx` /
`ActionPlanFiltersSheet.tsx` e seus `.module.css`. O contrato de categorias de cada módulo
(`smartFilter.ts`) continua no Nutshell.
