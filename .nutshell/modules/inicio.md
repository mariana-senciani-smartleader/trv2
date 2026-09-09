---
title: Módulo Início
updated: 2026-09-09
author: Allan Mineiro
tags: [modules, inicio, roles, profile, routing]
related: [../architecture/005-dev-mode.md, ../components/news-pop.md]
---

# Módulo Início · feed + agenda + vagas, role-aware

Primeiro módulo do produto a ser montado no Nutshell. Cada um dos três roles (admin, leader, collaborator) tem sua própria view, mesmo que o conteúdo comece igual. A divergência por role é esperada, vai acontecendo conforme o produto amadurece.

## Estrutura de pastas

```
src/modules/shared/inicio/
├── index.tsx                  · dispatcher · lê useProfile, renderiza a view do role ativo
├── views/
│   ├── AdminInicio.tsx        · visão do admin
│   ├── AdminInicio.module.css · grid de atalhos (só admin)
│   ├── LeaderInicio.tsx       · visão do líder
│   └── CollaboratorInicio.tsx · visão do colaborador
├── components/                · compartilhado entre as três views
│   ├── AgendaEmptyState.tsx
│   └── CalendarSyncModal.tsx
└── styles/
    └── inicio.module.css      · compartilhado
```

## Como o dispatcher funciona

```tsx
const { currentProfile } = useProfile();

if (currentProfile === 'admin') return <AdminInicio />;
if (currentProfile === 'leader') return <LeaderInicio />;
return <CollaboratorInicio />;
```

`useProfile()` lê o `ProfileContext` (definido em `src/contexts/ProfileContext.tsx`). O role ativo é escolhido pelo usuário no `WhiteboardWelcomeModal` (step 2 · dev mode) e persiste em `localStorage` (chave `sl-profile`). Tambem pode ser trocado via `ProfileSwitchModal`.

## Tabs atuais (todas as views)

| Tab | Status | Componente |
|---|---|---|
| Timeline | admin · grid de atalhos (`AdminInicio.module.css`) · líder/colaborador · placeholder (texto) | inline |
| Agenda | empty state + sync modal | `AgendaEmptyState` + `CalendarSyncModal` |
| Vagas | placeholder (texto) | inline |

**Atalhos da Timeline do admin**: `AdminInicio` tem um grid de cards clicáveis
(`.shortcutGrid`) que entram nos módulos sem item no rail. Hoje só o **Setup**
(`navigateTo('setup')` · ver [Setup](setup.md)). Card novo é uma entrada no grid,
mesmo desenho: ícone em quadrado brand, título, subtítulo e chevron.

Quando a agenda Timeline ou Vagas ganharem conteúdo real, cada role provavelmente terá widgets/cards diferentes · o admin ve totais da empresa, o líder ve a equipe dele, o colaborador ve o próprio feed.

## Workflow de edição

**Regra de ouro**: ao editar o Início, sempre direcionar a mudança para a view do role que está ativo no Nutshell (`localStorage.sl-profile`). Se o usuário está em dev mode como Líder e pede "adiciona X na Timeline", a mudança vai em `LeaderInicio.tsx`, não nas três views de uma vez.

Se for uma mudança que se aplica a todos os roles (ex.: corrigir estado da sync modal, ajustar spacing do header), editar o componente compartilhado em `components/` ou o CSS em `styles/`.

## Divergência futura por role

Quando as views divergirem significativamente:

- **Tabs por role**: mover o array `TABS` para dentro de cada view (já está lá · cada view tem seu próprio).
- **Widgets por role**: criar subpastas em cada view, ex.: `views/admin/TimelineAdmin.tsx`, só quando a complexidade justificar.
- **Reuso parcial**: criar componentes em `components/shared-cards/` se dois ou três roles usam o mesmo card.

## Pattern replicável

Este é o template pra **qualquer módulo role-aware**:

1. `src/modules/shared/[nome]/index.tsx` · dispatcher
2. `views/{Admin,Leader,Collaborator}[Nome].tsx` · uma por role
3. `components/` · compartilhados
4. `styles/` · compartilhados

Módulos que claramente são de um role só (ex.: painel de administração exclusivo) não precisam do dispatcher · vão direto no `modules/admin/`.

## Gotchas

- O dispatcher é simples de mais pra memoizar · renderizar uma `<View />` é barato.
- Se adicionar novo role no `ProfileContext`, atualizar o dispatcher · o TS não força exhaustive porque o último retorno é o fallback `CollaboratorInicio`. Considerar usar `switch` com `never` se mais de três roles entrarem no jogo.
- Placeholder text nas views de líder e colaborador (`· visão Líder`, `· visão Colaborador`) é marcador temporário durante scaffold · remover quando houver conteúdo real. A view do admin já saiu do placeholder (grid de atalhos).
