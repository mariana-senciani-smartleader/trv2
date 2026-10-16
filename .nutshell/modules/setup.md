---
title: Módulo Setup
updated: 2026-09-10
author: claude
tags: [modules, setup, permissions, admin, routing]
related: [../conventions/routing.md, ../architecture/006-react-router.md, ./inicio.md]
---

# Módulo Setup · configurações gerais da conta

Painel de administração da conta. Primeira fatia migrada do Vue: a tela
**Administradores** e o modal **Configurar Permissões**, com as abas
**Avaliações** e **Gestão de colaboradores**.

As permissões têm **duas superfícies**, de propósito, enquanto o formato é
validado: o modal (botão "Configurar Permissões") e a aba **Permissões** da
própria tela de Administradores. As duas leem o mesmo store e renderizam o mesmo
`PermissionsList` · o que difere é só onde o estado mora.

**Porta de entrada**: o item **"Configurações"** no menu do avatar
(`src/components/layout/AppShellConnector.tsx`, em `avatarSecondaryItems`, só
admin) · `onClick: () => navigateTo('setup')`. É a única entrada; não existe card
de atalho no Início nem ícone no rail.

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
├── data/permissionTabs.ts        · definição declarativa do modal (abas → itens)
├── components/{SetupNav,PermissionsModal,PermissionsPanel,PermissionsList}.tsx
└── views/{AdminsView,PlaceholderView}.tsx
```

Folha sem tela ainda renderiza `PlaceholderView` · mantém URL, deep link e item
ativo funcionando.

## Modelo de permissões

Duas abas no modal (`Tabs` do DS, a fita de pílulas do ModuleHeader · a aba é
estado local e não vai pra URL, porque o modal é sobreposição da tela de
Administradores, não um destino navegável):

| aba | itens |
|---|---|
| Avaliações | `create-evaluations` (toggle) + 4 níveis: editar, excluir, indicações, árvore de avaliadores/avaliados |
| Gestão de colaboradores | 8 toggles booleanos (cadastrar, alterar, inativar, reativar, trocar senha, impersonar, boas-vindas, liderança) |

```ts
type PermissionLevel = 'allowed' | 'own-only' | 'denied';
// Permitido · Somente criação própria · Não permitido
```

`data/permissionTabs.ts` é declarativo: item novo é uma entrada no array (chave,
controle, título, subtítulo, ícone) e os defaults saem dele automaticamente. Nada
de branch por item na UI. A estrutura é aba → itens · o nível de "seção" que
existia entre grupo e item saiu junto com o group button, porque com uma lista por
aba ele não pagava o próprio custo.

Aba pode ter `notice` · vira um `Alert` (`color="warning"`, sem `onClose`, então
permanente) logo abaixo da fita de abas. Hoje só Avaliações tem, avisando que
restrição de unidade se sobrepõe às permissões configuradas. Aviso novo é campo na
aba, não condicional na UI.

**Estado**: `localStorage` na chave `sl-setup-permissions`, no padrão de
`sl-profile`/`sl-theme`. O store faz merge com os defaults · item novo entra com
default, item removido cai fora, valor corrompido é descartado. O modal edita um
draft (`Cancelar` descarta, `Salvar permissões` commita) e o consumidor passa
`key={modalRun}` pra resetar o draft a cada abertura.

Consumidor único hoje. Se uma segunda tela ler o mesmo estado, promover o hook
pra Context split (ver `../conventions/contexts.md`).

### Três níveis de aba, três componentes

A tela de Administradores empilha navegação em três níveis, e cada um usa o
componente que o DS reserva pra ele:

| nível | onde | componente |
|---|---|---|
| 1 · folha do módulo | `SetupNav`, coluna da esquerda | componente do próprio módulo |
| 2 · Administradores / Permissões | `ModuleHeader` | `tabs` do ModuleHeader (fita de pílulas) |
| 3 · Avaliações / Gestão de colaboradores | dentro da aba Permissões | `FolderTabs` |

O `FolderTabs` no nível 3 não é preferência: o próprio DS o documenta como aba de
segundo nível dentro de uma tela, **para quando a fita de pílulas já foi gasta no
nível acima** · que é exatamente o caso aqui.

`ModuleHeader` e `Tabs` identificam a aba pelo **label**; `FolderTabs` pelo **id**.
O estado fica sempre tipado no id e a conversão acontece na borda do componente.

**Busca e ações andam juntas** · o `actions` do ModuleHeader é descartado em
silêncio sem `onSearchChange`, então as duas props são passadas só na aba da
tabela. Na aba Permissões não há o que buscar, e a linha inteira some.

### Onde mora o estado em cada superfície

| superfície | estado | commit |
|---|---|---|
| modal Configurar Permissões | draft local (`useState`), `key={modalRun}` reseta a cada abertura | botão "Salvar permissões" · fechar descarta |
| aba Permissões | nenhum · escreve direto no store | a cada toggle/select |

A aba não tem draft nem botão Salvar de propósito: não existe ali o "fechar
descarta" do modal, e um rascunho preso a uma subtab se perderia sem aviso na
troca de aba.

### Fronteira com o módulo Desempenho

As permissões de avaliação **moraram** nas Configurações do ciclo avaliativo
(`/performance/evaluations`) entre os commits `5d31c76` e este resgate. A régua
que ficou: **permissão é do Setup, exibição é da tela**.

Na integração da main o módulo `admin/desempenho` foi descartado · a main já
trazia um `admin/performance` que monta a mesma tela com mais coisa (dashboard e
tela de detalhe). Com ele some o drawer que guardava `show-performance-scale` na
chave `sl-evaluation-settings` · hoje **nada fora do Setup persiste configuração
de avaliação**. O botão "Configurações" do painel de ciclos segue inerte, como a
main o deixou, e a configuração de exibição que existe por lá é outra coisa: o
controle de visualização de blocos da dashboard, por perfil
(`performance/rules/dashboard-visibility.ts`).

## Gotchas

- **Conteúdo abaixo do `ModuleHeader` precisa da faixa dele** · o `.hero` estoura
  o padding da `.content` pra sangrar de ponta a ponta, mas centraliza o miolo (e o
  `.tabsCard`) num `--sl-container-max-width`. Conteúdo solto embaixo fica mais
  largo que o próprio título. O wrapper é a trinca `width: 100%` +
  `max-width: var(--sl-container-max-width)` + `margin: 0 auto` (o `width` não é
  redundante: margem `auto` no eixo transversal cancela o `align-items: stretch`
  do flex column, e sem ela o container encolhe pro tamanho do conteúdo). Mesmo
  `.body` do módulo Desempenho. O `ContentContainer` do DS já faz isso, mas traz
  card próprio · não serve pra `Table` nem pra `FolderTabs`, que já têm o seu.
- **`UnderlineTabs` não serve aqui** · ele carrega a paleta da Universidade
  Corporativa (sublinhado laranja e rótulo ativo quase invisível sobre fundo
  claro). Aba dentro de modal do produto usa o `Tabs` de pílulas. Correção é troca
  de componente, nunca CSS local por cima do pacote (invariante 12).
- **`Tabs` identifica a aba pelo `label`**, não por id · o estado fica tipado no id
  e a conversão acontece só na borda do componente.
- **Altura mínima no corpo do modal** · sem `min-height` o modal encolhe ao
  trocar pra aba mais curta e a troca vira salto de layout. Mora no
  `PermissionsModal.module.css`, não na lista.
- **A linha de permissão não tem componente próprio** · é montada com peças do
  DS dentro do `PermissionsList`. Liga-desliga é só o `Toggle` em `sm`, que já
  traz rótulo e apoio e cujo switch ocupa a coluna da esquerda; nível põe o
  `Icon` nessa mesma coluna, o texto no `SectionLabel` em `sm` e o `Select`
  alinhado na borda direita. O `sm` nos dois não é estética: iguala o switch
  (36px) ao quadrado de ícone e o texto em 14px, então as duas linhas começam no
  mesmo eixo.
- **Divisor é borda, não componente** · o `ContentDivider` do barrel legacy pinta
  a linha com token de **fundo** (`--sl-color-background-secondary`) e sai
  invisível, além de usar `--sl-spacing-3`, que não existe na escala. A regra é
  `.row + .row`, nunca antes da primeira · a mesma que o `FieldGroup` do DS segue.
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
