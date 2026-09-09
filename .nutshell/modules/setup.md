---
title: Módulo Setup
updated: 2026-09-09
author: claude
tags: [modules, setup, permissions, admin, routing]
related: [../conventions/routing.md, ../architecture/006-react-router.md, ./inicio.md]
---

# Módulo Setup · configurações gerais da conta

Painel de administração da conta. Primeira fatia migrada do Vue: a tela
**Administradores** e o modal **Configurar Permissões**, com o grupo
**Administrador Comum** carregando o controle de permissões de avaliação.

Admin-only, sem dispatcher de role · vive em `src/modules/admin/setup/`.

## A particularidade: módulo sem item no rail

O Setup **não tem ícone no rail**. Isso é intencional (espelha o produto legado,
onde Setup é acessado por atalho, não pelo menu de módulos) e tem uma
consequência técnica que vale registrar:

> O `SideMenu` do `@smartleader/ui` só renderiza submenu de item que está em
> `mainNavItems`/`footerNavItems` (`SideMenuProps` tem `activeId`, não aceita
> submenu órfão). Módulo fora do rail ⇒ o menu do módulo é componente do próprio
> módulo.

Daí o `components/SetupNav.tsx`: painel "Módulo Setup" + grupo colapsável
"Configurações Gerais" + as 16 folhas. **A URL continua sendo a fonte de verdade**
(invariante 16):

- cada folha tem slug em `SUB_SLUGS.setup` (`src/config/navigation/routes.ts`)
- o item ativo vem de `activeSubNavId` do `useNavigation()` (derivado da URL)
- o clique chama `navigateToSub('setup', leafId)` · zero `pushState`
- o único `useState` do `SetupNav` é o aberto/fechado do grupo, que é visual

O guardrail `npm run check:routes` valida `nav config → registry`, então entrada
no registry **sem** item de menu correspondente não falha o check.

`setup` também entra em `REAL_ROOTS` (`src/App.tsx`) · sem isso o `/setup/:sub`
gerado em `PLACEHOLDER_PATHS` ganha do `/setup/*` no ranking do React Router e o
módulo nunca renderiza. `/setup` (sem folha) redireciona pra `/setup/admins`.

## Estrutura

```
src/modules/admin/setup/
├── index.tsx                     · <Routes> interno + layout 2 colunas
├── types.ts                      · PermissionLevel, PermissionItem, AdminRow
├── nav.ts                        · SETUP_NAV_GROUPS (labels PT, ids do registry)
├── lib/permissionsStore.ts       · defaults + read/write localStorage (merge defensivo)
├── hooks/usePermissionSettings.ts
├── data/admins.ts                · mock da tabela
├── data/permissionSections.ts    · definição declarativa do modal
├── components/{SetupNav,PermissionsModal,PermissionCard}.tsx
└── views/{AdminsView,PlaceholderView}.tsx
```

Folha sem tela ainda renderiza `PlaceholderView` · mantém URL, deep link e item
ativo funcionando.

## Modelo de permissões

Dois grupos no group button do modal (`SegmentedControl`, o Tier 1 do DS 4.0 ·
o `ButtonGroup` equivalente só existe no barrel `legacy/`):

| grupo | seção | itens |
|---|---|---|
| Grupo de usuários | Colaboradores | 8 toggles booleanos (cadastrar, alterar, inativar, reativar, trocar senha, impersonar, boas-vindas, liderança) |
| Administrador Comum | Avaliações | `create-evaluations` (toggle) + 4 níveis: editar, excluir, indicações, árvore de avaliadores/avaliados |

```ts
type PermissionLevel = 'allowed' | 'own-only' | 'denied';
// Permitido · Somente criação própria · Não permitido
```

`data/permissionSections.ts` é declarativo: item novo é uma entrada no array
(chave, controle, título, subtítulo, ícone) e os defaults saem dele
automaticamente. Nada de branch por item na UI.

Grupo pode ter `notice` · vira um `Alert` (`color="warning"`, sem `onClose`, então
permanente) logo abaixo do group button. Hoje só o Administrador Comum tem,
avisando que restrição de unidade se sobrepõe às permissões configuradas. Aviso
novo é campo no grupo, não condicional na UI.

**Estado**: `localStorage` na chave `sl-setup-permissions`, no padrão de
`sl-profile`/`sl-theme`. O store faz merge com os defaults · item novo entra com
default, item removido cai fora, valor corrompido é descartado. O modal edita um
draft (`Cancelar` descarta, `Salvar permissões` commita) e o consumidor passa
`key={modalRun}` pra resetar o draft a cada abertura.

Consumidor único hoje. Se uma segunda tela ler o mesmo estado, promover o hook
pra Context split (ver `../conventions/contexts.md`).

## Gotchas

- **`Toggle` já é um `<label>`** · não embrulhar num label externo, senão clicar
  no texto liga e desliga no mesmo evento.
- **`Select` é portalado com z-index 1000** e o `Modal` usa `baseZIndex` 100 ·
  o dropdown aparece corretamente acima do modal. Não subir `baseZIndex` de um
  modal que tem `Select` dentro acima de 1000.
- **`ModuleHeader.actions` é descartado em silêncio** se `onSearchChange` não for
  passado · a busca é obrigatória pra os botões aparecerem no card.
- **`Alert size="full-width"` não é "banner que ocupa a largura toda"** · é banner
  de sangrar no container: zera radius e as bordas de cima e laterais, deixando só
  a inferior (feito pra encostar nas bordas de uma página ou header). Dentro de
  container com padding ele parece quebrado, faltando borda. Pra aviso dentro de
  card/modal, usar o default `"floating"`.
- Primeiro uso do **`Table` do DS** no Nutshell (o resto do repo é `<table>`
  hand-rolled). Diferença visual vs Figma → `.sml-ui-pending/`, nunca CSS local.
- **Drawer flush** · o `SetupNav` encosta no navigation rail e ocupa a altura toda
  do container, sem border-radius. Pra isso o `.layout` estoura o `padding: 32px`
  da `.content` do AppShell com `margin: calc(var(--sl-spacing-4xl) * -1)` e a
  coluna de conteúdo devolve o padding. A altura vem de `align-items: stretch` +
  `min-height: calc(100vh - var(--sl-topmenu-height))` no `.layout`.
- **`position: sticky` não fixa nada aqui.** A `.content` do AppShell é
  `overflow-y: auto`, então vira o scrollport do sticky · mas quem rola de fato é
  a **janela** (o shell usa `min-height`, não `height`, então nada limita a altura
  e a `.content` nunca overflowa). Resultado: sticky ancorado na `.content` só
  acompanha a página. Drawer fixo de verdade precisaria de `position: fixed` com
  `left: var(--sl-sidebar-width)`. Vale pra qualquer painel lateral de módulo.

## Escopo atual

Tabela de Administradores é mock: busca e ordenação funcionam (os controles têm
que existir de qualquer jeito), mas ações de linha e "Novo Administrador" são
inertes. Nenhum CRUD.
