---
title: Seletor de componente · dev-only
updated: 2026-09-01
tags: [devmode, tooling, topmenu]
related: [../conventions/contexts.md, ../conventions/sml-ui-sync.md]
---

# Seletor de componente

Botão ao lado do sino no TopMenu que liga um modo de seleção: passar o mouse destaca o elemento e
mostra componente + arquivo:linha; clicar copia o bloco pra área de transferência. Serve pra apontar
um ponto da UI num chat sem mandar print.

## De onde vem a localização

Do **`_debugStack` do fiber**, não de transform de build. React 19 cria, em dev, um `Error` no
`jsxDEV` de cada elemento; a pilha dele aponta pro arquivo e linha onde o JSX foi escrito:

```
at GoalsShell (http://localhost:5180/src/modules/shared/goals/components/GoalsShell.tsx?t=…:52:25)
```

`src/components/devmode/componentSource.ts` descarta os quadros do runtime (topo `jsxDEV`, fundo
`react_stack_bottom_frame`) e devolve o primeiro que cai em `/src/`.

**Por que não um plugin Babel:** o `@vitejs/plugin-react` v6 largou o Babel (usa oxc) e **não expõe
mais a opção `babel`**, então carimbar `data-source` no JSX exigiria um parser próprio. Se um dia a
leitura do fiber quebrar, a alternativa é um plugin Vite com parser, não a opção `babel`.

**Consequência:** funciona só em dev. Em produção o `_debugStack` não existe · o componente inteiro
retorna `null` sob `import.meta.env.DEV`.

## Estrutura

- `contexts/ComponentPickerContext.ts` + `ComponentPickerProvider.tsx` (split do invariante 9)
- `hooks/useComponentPicker.ts`
- `components/devmode/componentSource.ts` · leitura de fiber, pilha e classes de CSS Module
- `components/devmode/ComponentPicker.tsx` · overlay

O overlay é **montado condicionalmente** pelo pai (`{active && <PickerOverlay/>}`) em vez de ler
`active` por dentro. É o que dispensa resetar `hovered` num effect · o estado nasce e morre com o
modo (invariante 10).

Listeners em `capture: true` no document, pra o clique ser interceptado antes dos handlers da
aplicação · selecionar um botão não dispara a ação dele. Destaque e rótulo usam
`pointer-events: none`, senão o overlay vira o alvo do `elementFromPoint` e o seletor só enxerga
a si mesmo.

**O gatilho é a exceção da captura.** Interceptar tudo na fase de captura significa que o clique no
próprio botão de ligar/desligar também é lido como seleção · desistir do modo saía copiando os dados
do botão. Por isso o overlay ignora cliques (e hover) dentro de
`[data-action-id="component-picker"]`, e ali só desliga. Vale pra qualquer botão que ligue um modo
que intercepta clique: o modo precisa reconhecer o próprio gatilho.

## Mudança que isso exigiu no `@smartleader/ui`

O `leftAction` do `TopMenu` renderizava **um** botão só, e já era o atalho de reabrir a
DevFloatingBar. Passou a aceitar também um array (`TopMenuLeftAction[]`), ignorando entradas falsy
pra permitir composição condicional inline. A forma de objeto continua válida · mudança aditiva.
Ganhou também `active`, que marca o botão com `data-active` (o `leftAction` agora pode representar
um modo ligado, não só um atalho que dispara e volta), e o `id` passou a sair no DOM como
`data-action-id` · sem isso o modo não tem como reconhecer o próprio gatilho.

Depois de mexer no pacote: `npm run sml-ui:push`. **O push não alcança worktree que não esteja
registrado no store do yalc** · nesse caso rodar `npx yalc update @smartleader/ui` dentro do
worktree. E o push sozinho **não basta**: o Vite continua servindo o módulo em cache, então
`rm -rf node_modules/.vite` + reiniciar o dev server. Sintoma de que faltou isso: a mudança anterior
aparece na tela e a nova não (aqui o `aria-pressed` estava lá e o `data-action-id` não).
