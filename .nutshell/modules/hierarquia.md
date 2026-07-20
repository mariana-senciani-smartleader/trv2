---
title: Módulo Hierarquia
updated: 2026-06-24
author: Nutshell
tags: [modules, hierarquia, organograma, persona, visibility, lgpd]
related: [../architecture/004-profile-navigation.md, inicio.md]
---

# Módulo Hierarquia · organograma com visibilidade por persona

Organograma role-aware. Mesma tela serve Admin, Gestor (líder) e Colaborador, com regras distintas de escopo e de dados expostos. Frontend puro: uma camada mock simula a autorização do backend e entrega ao client apenas o payload do Lote autorizado (sem filtragem client-side de dado sensível).

## Estrutura de pastas

```
src/modules/shared/hierarquia/
├── index.tsx                         · só monta HierarchyView (provider vive no main.tsx · ver "Flags")
├── types.ts                          · OrgNode, Lotes 1/2/3/Sensível, VisibilityFlags, DTOs
├── data/mockOrg.ts                   · árvore mock (CEO raiz, desligados filtrados, vagas ausentes) · avatarUrl deriva do id (public/assets/profiles/profile-<id>.png)
├── lib/
│   ├── orgTree.ts                    · helpers de árvore + escopos (subtree, colaborador)
│   └── visibility.ts                 · resolver por persona/flag + DTOs + logNodeView (LGPD) + logFlagChange (auditoria de flag)
├── context/
│   ├── VisibilityFlagsContext.ts     · createContext + DEFAULT_FLAGS + hook useVisibilityFlags
│   └── VisibilityFlagsProvider.tsx   · estado das flags · persiste em localStorage · hoisted no main.tsx
├── components/
│   ├── HierarchyView.tsx             · view principal (header, toolbar, chart, modais, lazy load)
│   ├── OrgChart.tsx                  · canvas com pan/zoom, conectores CSS, recursão
│   ├── OrgNodeCard.tsx               · card do nó (clickable vs não clicável, métricas gated)
│   ├── HierarchyToolbar.tsx          · busca + Filtro Smart + Exportar (sem "exibir tudo")
│   ├── NodeProfileModal.tsx          · Profile Card · drawer flutuante à direita (8px de folga, cantos arredondados), só lotes autorizados, nunca sensível
│   └── Toggle.tsx                    · switch local (não há Toggle no @smartleader/ui)
└── admin/
    └── VisibilityFlagsPanel.tsx      · painel Admin de flags granulares + contato por persona
```

## Modelo de dados · Lotes de Visibilidade

| Lote | Nome | Campos | Quem vê |
|---|---|---|---|
| 1 | Básicos | email, telefone, cargo, nível, área, líder direto, lidera pessoas | Todas as personas (email/telefone gated por flags de contato) |
| 2 | Complementares | unidade, diretoria, regional, célula, turno, co-líderes, admissão | Gestor (inTeam ou externo com Flag 2) + Admin |
| 3 | Operacionais | matrícula, campos customizados | Gestor (inTeam ou externo com Flag 2) + Admin |
| Sensível | Restritos | CPF/RG, nascimento, estado civil, escolaridade | Nunca exibido no modal |

## Regras por persona (`lib/visibility.ts`)

- **Admin**: tudo clicável, Lotes 1+2+3, métricas, contato sempre, "Ver perfil completo".
- **Gestor**: inTeam (subárvore do líder) → clicável, 1+2+3, métricas, contato por flag Gestor. Externo: Flag 1 OFF não renderiza; Flag 1 ON + Flag 2 OFF renderiza visível e não clicável (sem métricas · sem transparência, sem cadeado); Flag 1+2 ON igual ao inTeam.
- **Colaborador**: módulo gated por `collaboratorModuleEnabled` (padrão OFF → item some do menu, ver "Navegação"). Escopo = ele + pares + gestor direto → clicável, só Lote 1, nunca métricas, contato por flag Colaborador. Fora do escopo: Flag 3 OFF não renderiza; Flag 3 ON + Flag 4 OFF renderiza por expansão, visível e não clicável (sem métricas · sem transparência, sem cadeado); Flag 3+4 ON clicável com Lote 1 (nunca Lotes 2/3 nem métricas).

> Card não clicável (fora do escopo) fica **visualmente idêntico** aos demais · só perde as métricas. Não há mais efeito de transparência (`opacity`) nem ícone de cadeado · decisão de produto (jul/2026). Estado `.locked` no `OrgNodeCard` hoje só remove o `cursor: pointer`.

O nó nunca some: quando renderizado, sempre mostra avatar + nome + cargo. O que muda é clicabilidade, métricas e o conteúdo do modal.

## Flags (Admin)

`VisibilityFlags` (default em `VisibilityFlagsContext.ts`, persistido em `localStorage` chave `sl-hierarchy-flags`). **Todas nascem OFF** (spec do card · o Admin liga o que expor):

- **Gestores**: `leaderSeesExternal` (Flag 1 · visualizam toda a hierarquia), `leaderOpensExternal` (Flag 2 · dados de perfis de toda a empresa, requer Flag 1)
- **Colaboradores**: `collaboratorModuleEnabled` (gate de acesso ao módulo · fora dos 4 flags do card), `collaboratorSeesExternal` (Flag 3 · visualizam toda a hierarquia, requer módulo), `collaboratorOpensExternal` (Flag 4 · dados de perfis de toda a empresa, requer Flag 3)
- **Dados de Contato**: `contact.phone.{leader,collaborator}` e `contact.email.{leader,collaborator}` (granular por canal e persona)

Admin sempre vê e-mail e telefone, independente das flags de contato. Toda mudança de flag chama `logFlagChange` (stub de auditoria · actor, flag, anterior, novo, timestamp).

O `VisibilityFlagsProvider` é **hoisted no `main.tsx`** (acima do `SiaBridge`), não no `index.tsx` do módulo: a navegação (`useNavigationItems`) precisa ler as flags pra esconder o Organograma do menu do colaborador quando `collaboratorModuleEnabled` está OFF.

## Performance · lazy load

Ao abrir: renderiza 1 nível acima (o gestor direto vira raiz visível) + o nó do usuário expandido (1 abaixo). Demais nós entram via expansor (`+`) de cada card, com skeleton/spinner simulando fetch (`LOAD_DELAY_MS` em `HierarchyView`). Não existe botão "Exibir toda a hierarquia".

## Navegação / entry points

- ModuleRouter (`src/App.tsx`) → `case 'hierarquia'`.
- Admin e Líder: `Equipe > Organograma` (id `hierarquia`) no SideMenu · **folha de submenu**. O SideMenu dispara `onSubMenuSelect('equipe', 'hierarquia')`, então `navigateToSub` grava `activeModuleId = 'equipe'` (o pai, não um módulo). Por isso o ModuleRouter resolve via `MODULE_IDS`: `activeModuleId` conhecido vence, senão roteia pela folha `activeSubNavId` (`'hierarquia'`). Sem essa resolução, o clique parava no Início · admin/líder não abriam o Organograma.
- Colaborador: item de topo `Hierarquia` no SideMenu (`config/navigation/collaborator.tsx`). O antigo ícone de organograma no header do colaborador foi removido. **`useNavigationItems` filtra esse item quando `collaboratorModuleEnabled` está OFF** · o Organograma nem aparece no menu do colaborador. `HierarchyView` mantém a tela "Organograma indisponível" como rede de segurança se o módulo for acessado direto.

## LGPD

Filtragem por Lote só na camada mock (`getAuthorizedCard` / `getAuthorizedProfile`). `logNodeView(viewerId, viewedId, timestamp)` registra a abertura do modal (stub em memória + console em DEV).

## Casos de borda

CEO é a raiz (admin abre nele com o primeiro nível aberto). Desligados são filtrados de `ORG_NODES` no `mockOrg.ts`. Vagas simplesmente não existem como nó.

## Gotchas

- `resolveNode(viewer, flags, inScope)` não recebe o nó · a identidade entra via `inScope`, calculado por `buildViewerScope`.
- Estado de expansão e lazy load vive em `HierarchyView`; o `OrgChart` é controlado.
- Pan/zoom é custom (transform translate+scale); centralização usa delta em px de tela (independe da escala).
