---
title: Setup · Escolaridade
updated: 2026-10-29
author: claude
tags: [module, setup, admin, education]
related: [perfil-colaborador.md, recrutamento.md, ../conventions/routing.md, ../conventions/port-handoff.md]
---

# Setup · Escolaridade

CRUD das escolaridades do cliente, uma das telas do Setup do legado. Branch
`feat/setup-escolaridade`, saída de `origin/main` (`22759458`) em 29/10/2026.
Referência visual: print do Setup do ng-app (lista com busca, toggle "Ativo",
editar e excluir).

## O que a tela faz

- Lista paginada, 10 por página (`Pagination` do DS, "1-10 de N"). Abre na
  **ordem de cadastro**: as 14 padrão do nível mais alto pro mais baixo
  (Doutorado → Ensino fundamental, como no print), as novas no fim. O cabeçalho
  do nome alterna A-Z, Z-A e volta à ordem de cadastro.
- Busca pelo nome no `ModuleHeader`, ignorando caixa, acento e hífen.
- Filtro **Ativas / Arquivadas** (`SegmentedControl` no `TableCardHeader`, com contagem).
- **Nova escolaridade** e **Editar** no mesmo modal, só com o nome.
- **Arquivar** por linha ou em massa (seleção da `Table` + `BulkActionPanel` do
  Recrutamento), sempre com confirmação.
- Nas arquivadas: coluna "Arquivada em" e **Desarquivar** por linha ou em massa, sem confirmação.
- Aviso de sucesso com o `Notification` do DS, fixo no canto de cima à direita
  por 5s · mesmo molde da lista de matrizes do Potencial (`MatrixListView`).

Componentes: tudo do `@smartleader/ui`, menos o `BulkActionPanel`, que vem do
Recrutamento (o DS não tem barra de ação em massa).

## Decisões

- **Arquivar no lugar do toggle "Ativo" e do excluir do print.** Arquivada sai
  das opções de escolaridade, mas quem já tem ela no perfil continua com ela.
  O legado não arquiva (só soft delete): `archivedAt` é coluna nova.
- **Nome repetido é barrado**, inclusive contra as arquivadas. O legado usa
  `firstOrCreate` e devolvia a existente em silêncio. Comparação ignora caixa,
  acento, hífen e espaço extra; corrigir só a caixa do próprio nome é permitido.
- **Teto de 100 caracteres** no nome · número do protótipo, falta confirmar o limite real da coluna.
- **Ordem padrão = ordem de cadastro.** Pro port: o `list` do legado faz
  `orderBy('name')`, que não dá a ordem do print · precisa ordenar por `id` com
  as padrão inseridas do Doutorado pra baixo, ou ganhar uma coluna de ordem.
- Criar leva o admin pra página onde a nova caiu, no filtro Ativas, sem busca.
- A seleção vale pro recorte visível: trocar filtro ou busca zera.

## Onde fica

- Rota `/setup/education` (só admin · outros perfis voltam pra `/home`), módulo
  `src/modules/admin/setup/`. Fora do registry de navegação: no legado o Setup
  abre pelo avatar, não pelo menu lateral. `resolveNavFromPath` devolve
  `activeModuleId: 'setup'`, então nenhum item do menu lateral fica aceso.
- Entrada: item "Setup" no menu do avatar, só no admin, abaixo de
  "Configurações da Organização". `/setup` abre Escolaridade.
- Mesma estrutura da branch `feat/setup-custom-fields` (Campos Personalizados,
  ainda não mergeada): as duas criam `setup/index.tsx`, a rota `/setup/*` no
  `App.tsx` e um item no avatar. Quem mergear por último põe Campos
  Personalizados como rota filha do `SetupLayout` (o slug `custom-fields` já
  está no menu) e fica só com o item "Setup" no avatar.

### Menu lateral fixo do Setup

Pedido do Victor em 03/11/2026, a partir do print do legado. O `SideMenu` do DS
só abre submenu em popover de hover, então o painel é da casca do módulo
(`SetupLayout` + `SetupMenu`), com tokens do DS:

- Painel de 270px colado no menu principal, altura toda abaixo do TopMenu, com
  rolagem própria; a tela rola à direita, independente. O layout cancela o
  respiro do conteúdo do shell (molde de scroller do `AcompanharVagaView`).
- Cabeçalho "Módulo Setup" e os três grupos do `setup.js` do ng-app
  (Configurações Gerais, Estratégia, Configurações Avançadas) em acordeão, **um
  aberto por vez**, abrindo no grupo da tela atual. Selo "Novo" (`Badge` do DS)
  em Padrões da Organização e Escolaridade. Ao abrir uma tela, o painel rola
  até o item dela.
- Todo item tem URL (`/setup/<slug>`, slugs em `setup/menu.ts`). Só Escolaridade
  tem tela; os outros abrem "Tela ainda não migrada" (`PendingSetupPage`). Slug
  fora do menu volta pra Escolaridade.
- Abaixo de 768px o painel vai pra cima do conteúdo.
- "Aniversáriantes" do legado foi corrigido para "Aniversariantes".

```
src/modules/admin/setup/
  index.tsx                         rotas do Setup (todas dentro do SetupLayout)
  menu.ts                           grupos e itens do menu, com os slugs
  SetupLayout.tsx                   menu fixo + Outlet
  PendingSetupPage.tsx              aviso de tela ainda não migrada
  components/SetupMenu              painel lateral em acordeão
  education/
    types.ts                        Education, EducationStatus · copia no port
    rules/education.ts              validação, filtro, ordenação, arquivar · copia no port
    data/seed.ts                    as 14 padrão, na ordem do Setup, todas ativas · descarta
    EducationList.tsx               header, tabela, painel de lote, modais, aviso de sucesso
    components/EducationFormModal   criar e editar (só o nome)
    components/ArchiveEducationModal confirmação, uma ou várias
```

## Fonte da produção

- Front: `Smartleader/ng-app`, `components/commons/Graduation/SmlGraduationFormModal.vue`
  (`POST graduation` com `name`).
- Back: `Smartleader/api-smartleader`, model `app/Models/Graduation.php` (tabela
  `graduation`: `customer_id`, `name`, soft delete), `app/Http/Controllers/Graduation/GraduationController.php`
  (`list` com busca e paginação, `create` via `firstOrCreate`). As 14 padrão vêm
  do job `app/Jobs/GenerateGraduation.php`. Verificado em 29/10/2026.
- Consumo: perfil do colaborador (`EmployeeInfoPanel.vue`) e vagas do SmartHiring
  (escolaridade obrigatória na vaga).
