---
date: 2026-06-09
target: packages/components (@smartleader/ui) · promover MultiselectField de demo do NutBook a componente publicado
summary: multi-select (busca + chips + "Selecionar todos") só existe como componente local no manifest do NutBook; Nutshell precisou copiar
---

## Problema

O multi-select com busca, chips removíveis e "Selecionar todos" (o do print
"Áreas de atuação · Selecione um ou mais") existe apenas como `MultiselectField`
**local** dentro de `apps/nutbook/src/manifest/actions.tsx` · não é exportado
pelo `@smartleader/ui`. É a fonte de verdade visual do componente, mas não dá
pra consumir como pacote.

O Nutshell precisou de um multi-select (tela de Configurações do OKR · reabilitar
ciclos ocultos do seletor) e, sem componente publicado, foi feito um **porte
fiel local**: `src/modules/shared/metas/components/MetasMultiSelect.tsx`. Cópia
1:1 da estrutura/tokens do NutBook (inline styles + `var(--sl-*)`).

## Correção esperada no sml-ui

Promover `MultiselectField` a componente publicado em `packages/components`
(`@smartleader/ui` · ex. `<MultiSelect />`), com os mesmos props já usados no
manifest:

```ts
interface MultiSelectProps {
  id: string;
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  iconLeading?: ReactNode;
  options: { value: string; label: string }[];
  value?: string[];
  defaultValue?: string[];
  placeholder?: string;       // default "Selecione um ou mais"
  disabled?: boolean;
  onChange?: (values: string[]) => void;
}
```

Helpers `dropdownPanelStyle` / `dropdownOptionStyle` / `ensureDropdownFits` do
manifest deveriam virar utilitários compartilhados (ou estilos do componente).

## Quando aplicar

Assim que `<MultiSelect />` existir no `@smartleader/ui`, trocar o
`MetasMultiSelect` local pelo import do pacote e remover a cópia. Até lá o porte
local fica como ponte.
