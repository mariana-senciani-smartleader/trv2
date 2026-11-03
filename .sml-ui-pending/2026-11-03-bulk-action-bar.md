---
date: 2026-11-03
target: packages/components/src/BulkActionBar/ (novo)
summary: Componente `BulkActionBar` · barra flutuante de ações em lote sobre a seleção da Table, hoje dentro do Recrutamento no Nutshell
---

## Por quê

A barra escura que aparece embaixo quando há linhas selecionadas ("Selecionadas
3 · Selecionar todos 14 · Arquivar") mora em
`src/modules/admin/recrutamento/components/BulkActionPanel/` e já é usada fora
dele: Recrutamento (vagas, candidatos, arquivos, facilitadores) e Setup >
Escolaridade (#115, importando de dentro do Recrutamento). É a parceira natural
da seleção da `Table` do DS (`selectable`, `selectedRowIds`), que hoje não tem
o que fazer com a seleção.

Achado da revisão de DS do #115: a barra é `position: fixed` com `left: 50%`
da janela. Numa tela com coluna lateral própria (o menu de 270px do Setup no legado) ela
fica ~190px à esquerda do centro da tabela a 1200px. O Nutshell resolveu com
uma variável (`left: var(--bulk-action-panel-center, 50%)`, definida no
`SetupLayout`); no pacote, o centro deveria vir do contêiner.

## Status

**Não aplicado** no `../sml-ui`. O Nutshell usa o `BulkActionPanel` local.

## Proposta

```tsx
export interface BulkAction {
  id: string;
  label: string;
  icon?: ReactNode;
  destructive?: boolean;
  /** Divisória antes da ação (ex. excluir isolado). */
  separated?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export interface BulkActionBarProps {
  open: boolean;
  selectedCount: number;
  /** Total do recorte atual (filtro + busca), pro "Selecionar todos (N)". */
  totalCount: number;
  /** Default "Selecionados". */
  countLabel?: string;
  onClear: () => void;
  onSelectAll: () => void;
  actions: BulkAction[];
  /**
   * Onde centralizar · `viewport` (default, fixa na janela), `container`
   * (fixa, centralizada no elemento passado em `container`) ou `parent`
   * (absoluta no ancestral posicionado, pra modal).
   */
  positioning?: 'viewport' | 'container' | 'parent';
  container?: HTMLElement | null;
}
```

Visual de referência: o do `BulkActionPanel` do Nutshell (fundo `--sl-gray-950`,
seções separadas por borda `--sl-gray-700`, entrada de baixo com a curva dos
modais, sem animação com `prefers-reduced-motion`).
