---
title: Módulo Recrutamento · Admin
updated: 2026-05-22
author: claude
tags: [modules, recrutamento, admin]
related: [../components/module-header.md, ../components/content-container.md]
---

# Recrutamento · Admin

Primeira tela do módulo · listagem de vagas pro perfil Admin (Equipe > Recrutamento).

## Localização

- Route ID: `recrutamento` (case no `ModuleRouter` em `src/App.tsx`).
- Nav entry: `src/config/navigation/admin.tsx` · submenu de `equipe` com badge "Novo".
- Module folder: `src/modules/admin/recrutamento/`.

## Arquitetura

```
recrutamento/
├── index.tsx                          · RecrutamentoModule (wraps ToastProvider + view)
├── views/RecrutamentoListView.tsx     · orquestra hook + estado + componentes
├── components/
│   ├── ActionBar/                     · Search + Smartfilter + "Criar nova vaga"
│   ├── JobsTable/                     · <table> nativa · 8 colunas com checkbox + kebab
│   ├── SmartFilterPanel/              · popover · Tipo, Contrato, Status, datas
│   ├── RowActionsMenu/                · kebab popover por linha · 6 ações
│   ├── BulkActionPanel/               · dark floating · bottom-center · ≥1 selecionado
│   ├── ConfirmDeleteModal/            · single + bulk · usa Modal sml-ui
│   └── Toast/                         · Context + Provider + Toast.tsx · slide top-right
├── data/
│   ├── types.ts                       · Job, JobStatus, JobType, JobContract + labels
│   └── mockJobs.ts                    · 40 vagas cobrindo status/tipos/contratos
└── hooks/
    ├── useJobsFilter.ts               · search + filters + paginação + seleção + mutações
    ├── useToast.ts                    · consumer hook do ToastContext
    ├── useAnchoredPosition.ts         · posiciona popover relativo ao anchor (fixed)
    └── useDismissable.ts              · ESC + click-outside pra popovers
```

## Componentes do sml-ui reaproveitados

`ModuleHeader`, `ContentContainer`, `Input` (com `iconLeading`), `Button` (variants secondary, primary, destructive-primary), `Icon`, `Avatar` (não usado direto · briefcase custom inline), `Tag` (color por status), `Checkbox`, `Pagination` (variant `aligned-right`), `Modal` (featuredIcon + featuredIconVariant `error` + featuredIconShape `circle`), `EmptyState`.

## Componentes inline (escopo do módulo · não vão pro sml-ui ainda)

- **Toast** · Context + Provider + componente · slide-in top-right, auto-dismiss 4s, variantes `success` / `error`. Candidato a promoção ao sml-ui (`feedback`) na fase final do projeto.
- **RowActionsMenu** · popover ancorado · 6 ações (Acompanhar, Editar, Copiar link externo/interno, Congelar, [div], Excluir). Acompanhar/Editar com estados visuais completos mas noop · backlog explícito. Candidato a `DropdownMenu` (overlays).
- **BulkActionPanel** · dark floating bottom-center · Cancel + Selecionados (count + Selecionar todos) + Congelar + Excluir destructive. Sempre dark (mesmo em light mode) · usa `--sl-gray-950/700/400/100` direto. Candidato a `SelectionToolbar`.
- **SmartFilterPanel** · popover · 5 grupos (Tipo, Contrato, Status como checkboxes; datas como `<input type="date">` nativo). Aplica filtros live. Candidato a `SmartFilter` genérico.

## Mapeamento Tag color por status

| Status | Tag color |
|---|---|
| ativa | `success` |
| encerrada | `gray` |
| rascunho | `warning` |
| congelada | `brand` |

## Mock data

`mockJobs.ts` · 40 vagas com variação de departamento, status (todos 4), tipo (todos 4), contrato (todos 9), `applicants` 0-150, datas entre out/2025 e mai/2026. Cobre paginação (4 páginas de 10) e todos os filtros.

## Pontos de atenção

- **Mutações são locais** · `freezeJobs` e `deleteJobs` modificam o useState interno do hook. Não persistem entre reloads (esperado em fase de mock).
- **Botão "Criar nova vaga"** · presente mas sem handler · placeholder pra próxima fase.
- **Acompanhar vaga** e **Editar** no kebab · noop intencional · trabalho futuro.
- **`TagColor`** · type existe no @smartleader/ui mas não é re-exportado pelo barrel · declarado inline no `JobsTable.tsx`.

## Como roteia

Click no submenu **Equipe > Recrutamento** dispara `navigateTo('recrutamento')`. O `ModuleRouter` em `App.tsx` switcha pro `RecrutamentoModule`.

**⚠ Workaround ativo** · `@smartleader/ui@0.7.0` tem bug · SideMenu não chama `onSelect` em items leaf do submenu (`onClick: () => r && a(e.id)` no bundle). `AppShellConnector.tsx` instala listener delegado em `document` que mapeia label do submenu clicado → id e dispara `navigateTo`. Detalhes + fix proposto: [`.sml-ui-pending/2026-05-22-sidemenu-leaf-onselect.md`](../../.sml-ui-pending/2026-05-22-sidemenu-leaf-onselect.md). Remover workaround quando o fix do sml-ui chegar.
