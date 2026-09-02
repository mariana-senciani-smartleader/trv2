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

## Não depende de versão do `@smartleader/ui`

O botão usa a forma de **objeto** do `leftAction` (`{ icon, ariaLabel, onClick }`), que é o contrato
publicado do pacote · a ferramenta roda em qualquer instalação, sem clonar o `sml-ui` ao lado nem
esperar release. Foi decisão explícita: ferramenta de desenvolvimento que exige versão nova de
pacote não é usável por quem mais precisa dela (design).

Duas consequências de ficar no contrato antigo:

- **Estado ligado vai no ícone**, não numa prop · o contrato não tem `active`.
- **O gatilho é identificado por `aria-label`**, não por `data-*` · é o único atributo do botão que
  o consumidor controla. Os rótulos são exportados de `componentSource.ts`
  (`PICKER_TOGGLE_LABEL_ON/OFF` + `PICKER_TOGGLE_SELECTOR`) pra não virarem string mágica repetida.

## O slot ficou livre porque a alça de reabrir voltou pra barra

O `leftAction` cabe um botão só, e já era o atalho de reabrir a `DevFloatingBar` · com a barra
fechada o componente retornava `null`, então aquele ícone era a **única** saída.

A alça passou pro próprio `DevFloatingBar`, que fechado encolhe numa **aba colada na borda direita**
em vez de sumir · `right: 0`, sem borda do lado direito, raio só nos cantos esquerdos. Um botão
flutuante com folga na lateral lê como conteúdo da página; encostado na borda lê como afordância da
janela, que é o que ela é. O botão de reabrir fica junto do que ele reabre, e o slot do TopMenu deixa
de ser recurso disputado por qualquer afordância de sessão.

A aba fica na **mesma faixa vertical da barra aberta** (16px a 48px da base) · fechar e reabrir não
desloca o olho verticalmente.

Ao fechar, a barra **desliza até a borda direita** antes de sumir, e a aba entra deslizando de fora
para dentro. Ao reabrir, o trajeto é o mesmo ao contrário: a aba sai pela borda e a barra nasce ali,
vindo até o centro · o olho segue o caminho de volta em vez de reencontrar a barra do zero. O movimento existe pra dizer PARA ONDE ela foi: sem ele, a barra some do centro e a aba
aparece na lateral, sem ligação entre as duas coisas. O `closing` mantém a barra montada durante a
saída (desmonte imediato não dá o que animar) e é dirigido pelo clique, não por effect (invariante
10). O alvo do deslize é `calc(50vw - 100%)`, que vale pra qualquer largura da barra · o dock está
em `left: 50%`, então deslocá-lo pela própria largura encosta a borda direita na da janela.

**A classe `dockOpening` não é removida ao fim da animação.** Tirar a classe devolve o `.dock` para a
sua animação de entrada original (`devBarIn`), que reinicia do zero e pisca · custou um flash de
opacidade zero ~340ms depois de reabrir. Ela cai só quando a barra fecha de novo, junto com a
aplicação de `dockClosing`, porque as duas ativas ao mesmo tempo deixariam a de entrada (mais
específica) vencer a de saída.

