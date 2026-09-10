---
title: Módulo Desempenho
updated: 2026-09-10
author: claude
tags: [modules, desempenho, avaliacoes, permissions, routing]
related: [../conventions/routing.md, ../architecture/006-react-router.md]
---

# Módulo Desempenho · avaliações, formulários e PDIs

Primeira fatia migrada do Vue: o **ciclo avaliativo** da aba Avaliações, com o
modal de **Configurações** que carrega o controle de permissões de avaliação.

Admin-only, sem dispatcher de role · vive em `src/modules/admin/desempenho/`.

## Estrutura

```
src/modules/admin/desempenho/
├── index.tsx                       · ModuleHeader com as abas + <Routes> por folha
├── types.ts                        · EvaluationRow, EvaluationSetting, PermissionLevel
├── nav.ts                          · folhas do módulo + quais viram aba no header
├── lib/settingsStore.ts            · defaults + localStorage (merge defensivo)
├── hooks/useEvaluationSettings.ts
├── data/evaluations.ts             · mock do ciclo + formatadores de data e peso
├── data/evaluationSettings.ts      · definição declarativa do modal
├── components/
│   ├── EvaluationSettingsModal.tsx   · Modal do DS
│   └── SettingRow.tsx                · linha de configuração
└── views/
    ├── EvaluationsView.tsx         · a tela do ciclo avaliativo
    └── PlaceholderView.tsx
```

## Dois níveis de aba, com papéis diferentes

**Abas do `ModuleHeader`** (Formulários, Avaliações, Avaliação em Massa,
Avaliações Expressas, PDI) são **navegação de verdade**: cada uma é uma folha com
slug em `SUB_SLUGS.desempenho` e o clique chama `navigateToSub('desempenho', id)`.
Deep link e menu lateral acompanham. O header é do módulo inteiro · só o corpo
troca por folha.

As folhas `ae-*` (Avaliação Expressa) vivem dentro do grupo no menu lateral e não
viram aba · quando uma delas está ativa, a aba destacada é "Avaliações Expressas"
(`tabLeafFor` em `index.tsx`).

**Abas do painel** (Ciclo avaliativo · Relatórios) são o **`SubHeader` do DS**
(`variant="tabs"`), que já entrega a linha de abas mais o card conectado abaixo ·
a aba ativa morde a borda do painel. Estado local da view: não estão no menu
lateral, então `useState` aqui não é roteamento soft (a proibição da invariante 16
vale pro que o menu aponta). O `SubHeader` identifica a aba pelo `label` e marca a
ativa com `aria-current="page"`, não com `role="tab"`.

`performance` entra em `REAL_ROOTS` (`src/App.tsx`) · sem isso o `/performance/:sub`
gerado em `PLACEHOLDER_PATHS` vence o `/performance/*` no ranking do React Router e
o módulo nunca renderiza. `/performance` redireciona pra `/performance/forms`
(primeira folha, mesmo alvo do clique no rail). Folha sem tela cai no placeholder,
mantendo URL, deep link e item ativo.

## Modal de Configurações

`Modal` do DS no mesmo formato do modal de Configurações de visibilidade do
organograma (`size="xl"` + `maxHeight="viewport"` + featured icon), aberto pelo
botão Configurações da toolbar. Configurações separadas por divider e a ressalva
da seção num `Alert` do DS.

Edita um draft · `Cancelar` (ou fechar) descarta, `Salvar` commita. O consumidor
passa `key={settingsRun}` pra resetar o draft a cada abertura.

Conteúdo em `data/evaluationSettings.ts`, declarativo · item novo é uma entrada no
array (chave, controle, título, subtítulo) e os defaults saem dele:

| seção | itens |
|---|---|
| (sem título) | Exibir escala de desempenho nos indicadores de avaliação (toggle) |
| Permissões do Administrador Comum | Criar avaliações (toggle) + Editar, Excluir, Gerenciar indicações e Gerenciar árvore de avaliadores/avaliados (3 níveis cada) |

```ts
type PermissionLevel = 'allowed' | 'own-only' | 'denied';
// Permitido · Somente criação própria · Não permitido
```

A seção de permissões traz a ressalva de que restrição de unidade se sobrepõe ao
que estiver configurado.

**Estado**: `localStorage` na chave `sl-evaluation-settings`, no padrão de
`sl-profile`/`sl-theme`. O store faz merge com os defaults · item novo entra com
default, item removido cai fora, valor corrompido é descartado.

Consumidor único hoje. Se uma segunda tela ler o mesmo estado, promover o hook
pra Context split (ver `../conventions/contexts.md`).

## Gotchas

- **`Toggle` do DS já é um `<label>`** · não embrulhar num label externo, senão
  clicar no texto liga e desliga no mesmo evento. Vale nas linhas do modal e nas
  células da tabela.
- **`Alert size="full-width"` engana pelo nome** · não é "ocupa a largura toda", é
  banner de sangrar no container: zera radius e as bordas de cima e laterais,
  deixando só a inferior. Dentro de container com padding parece quebrado. Pra
  aviso dentro de card ou modal, usar o default `"floating"`.
- **Aba em formato de pasta é o `SubHeader`**, não `Tabs`/`SegmentedControl` (que
  são pill) nem `UnderlineTabs` (paleta navy da Universidade Corporativa). Ele traz
  a linha de abas **e** o card conectado (`border-radius: 0 xl xl xl` +
  `padding: 3xl`), então o consumidor só empilha o conteúdo dentro. Fácil de não
  achar procurando por "tabs" · o nome não sugere abas.

## Escopo atual

Ciclo avaliativo é mock. Busca, filtro de status, ordenação e os toggles de
liberação funcionam (controle morto seria mentira na tela), mas "Nova Avaliação" e
o ícone de relatório da linha são inertes. Nenhum CRUD. Aba Relatórios e as demais
folhas do módulo são placeholder.
