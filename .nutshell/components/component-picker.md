---
title: Seletor de componente · dev-only
updated: 2026-09-01
tags: [devmode, tooling, topmenu]
related: [../conventions/contexts.md, ../conventions/sml-ui-sync.md]
---

# Seletor de componente

Aba discreta na borda esquerda da janela que liga um modo de seleção: passar o mouse destaca o
elemento e mostra componente + arquivo:linha; clicar copia o bloco pra área de transferência. Serve
pra apontar um ponto da UI num chat sem mandar print. `Alt+C` liga e desliga sem o mouse; `Esc` sai.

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

## A linha vinha do módulo transformado, não do arquivo

**Achado pela frente mobile em 08/09/2026, e o desktop tinha o mesmo defeito.**

A pilha do `_debugStack` traz a posição no módulo **depois** da transformação do
Vite. O browser aplica sourcemap na exibição do DevTools, mas a string de
`error.stack` continua com a posição gerada · e cada import reescrito e cada JSX
expandido em `jsxDEV(...)` acrescenta linhas.

Por isso o desvio **cresce ao longo do arquivo**. Medido aqui:

| Arquivo | A pilha dizia | Estava em | Erro |
| --- | --- | --- | --- |
| `AdminInicio.tsx` (49 linhas) | 35 | 25 | 10 |
| `WhiteboardWelcomeModal.tsx` (133 linhas) | 100 | 59 | **41** |

Trinta e cinco apontava pro `<AgendaEmptyState>`, um elemento sem relação com o
que estava sob o cursor. **Isso é pior que não ter linha nenhuma**: manda quem
lê pro lugar errado com a confiança de um número exato.

### O conserto

O Vite serve cada módulo com **sourcemap inline em base64**. `primeSourceMap()`
busca o mesmo URL (já em cache do browser), decodifica o `mappings` VLQ e monta
um buscador de posição; `traduzir()` aplica quando o mapa já está em memória.
Cache por módulo, uma busca por arquivo.

Duas consequências de desenho:

- **Assíncrono, sem travar o hover.** A primeira passada num arquivo mostra só o
  caminho; o mapa chega e o rótulo redesenha com a linha. Da segunda em diante é
  instantâneo.
- **Sem tradução, sem linha.** `SourceLocation.mapped` marca o que passou pelo
  mapa. Quando falha, o rótulo e o bloco copiado mostram só o caminho do
  arquivo · a regra é a do achado: número errado é pior que número ausente.

Validado contra o disco em dois pontos: `ComponentPicker.tsx` gerado 243 → 239,
que é exatamente a linha do `<button`; e o título do módulo Início, que a pilha
punha em 35 e o mapa põe em 25, onde está o `title="Módulo Início"`.

## Estrutura

- `contexts/ComponentPickerContext.ts` + `ComponentPickerProvider.tsx` (split do invariante 9)
- `hooks/useComponentPicker.ts`
- `components/devmode/componentSource.ts` · leitura de fiber, pilha e classes de CSS Module
- `components/devmode/ComponentPicker.tsx` · gatilho (a aba) + overlay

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

## O gatilho é uma aba, não um botão no header

Morou no `leftAction` do TopMenu por uma boa razão (é o contrato publicado do `@smartleader/ui`, e
ferramenta de dev que exige versão nova de pacote não é usável por quem mais precisa dela). Saiu de
lá por uma razão melhor: **o backdrop de qualquer modal se pinta por cima do header**. Com uma modal
aberta · que é justo quando se quer apontar um componente dela · `elementFromPoint` sobre o botão
devolvia o overlay da modal, e o clique nunca chegava. Levantar o z-index do botão exigiria mexer no
CSS do pacote, proibido pelo invariante 12.

A aba vive em `ComponentPicker.tsx` com CSS próprio, logo **acima da aba da barra de dev**: a
vizinha ocupa a faixa de 16px a 48px da base, então esta fica em `bottom: 54px`, mesma linguagem
(`right: 0`, sem borda direita, raio só à esquerda). Ligada, assume a cor da marca e não recua no
hover · o estado precisa ler à distância, porque o cursor está em cruz do outro lado da tela.

**`z-index: 2147482900`**, cem abaixo do overlay do próprio seletor. Precisa vencer qualquer camada
da UI (backdrop de modal do DS é 500), senão a aba reproduz o problema que ela existe pra resolver.
Fica sob o destaque e o rótulo porque aqueles são a camada de leitura.

Duas heranças do tempo do TopMenu:

- **Estado ligado vai no ícone** (`cursor-click-01` ↔ `x-close`, ambos do `Icon` do DS · invariante
  5), não em cor sozinha.
- **O gatilho é identificado por `data-picker-toggle`**, exportado como `PICKER_TOGGLE_SELECTOR` de
  `componentSource.ts`. Era por `aria-label` enquanto o elemento era do DS e aquele era o único
  atributo sob controle do consumidor; agora o elemento é nosso, e um `data-*` não quebra se o
  rótulo mudar.

### As duas abas cobrem 18px de dois itens do menu, e isso foi decidido

Na borda esquerda aquela faixa não está vazia: é o rodapé do SideMenu. Medido em
10/09/2026, com a janela em 1280x720:

| Aba | Cobre | Sobreposição |
| --- | --- | --- |
| barra de dev (`bottom: 16px`) | SmartApps | 18 x 32 px |
| seletor (`bottom: 54px`) | Onboarding | 18 x 27 px |

Como as abas ficam por cima, aqueles 18px de cada item · a coluna do ícone ·
passam a acionar a aba em vez do menu. **É escolha, não descuido:** a alternativa
medida era subir as duas pro único vão livre da coluna (95px entre "Mais" e
"Onboarding"), o que resolveria a colisão mas amarraria a posição a um vão que
some quando um módulo novo entra no menu. Entre perder 18px de dois itens de
navegação de protótipo e ter uma posição que quebra em silêncio, ficou a
primeira.

Se o menu mudar e a sobreposição passar a incomodar, a saída estável é colar as
abas na borda do menu (`left: 86px`) em vez da borda da janela · custa a leitura
de "afordância da janela", que é o que justifica o desenho encostado.

## As abas aparecem com o ponteiro na coluna do menu

Fora da coluna do menu lateral as duas abas **encolhem numa microaba de 4px sem
ícone**, colada na borda; o ponteiro entrando na coluna as devolve inteiras
(26px, ícone à mostra).

**Encolher, não sumir.** Sumir por completo apagava a pista: quem não sabe que a
ferramenta existe nunca ia levar o mouse até a coluna pra descobrir. Os 4px dizem
"tem algo aqui" e nada além disso. Eles são geometria desta peça, não espaço do
sistema · por isso número cru e não `--sl-spacing-xs`, que por acaso vale o mesmo
(invariante 18).

**E a microaba precisa contrastar, senão ela não existe.** Na primeira tentativa
ela herdou o fundo claro da aba inteira: branco a 40% sobre o SideMenu branco,
razão de contraste **1.00** · invisível, e indistinguível de um bug. O fundo
agora é `--sl-text-primary`, o único token que inverte com o tema (escuro no
claro, claro no escuro) · o DS não tem token de superfície invertida, e usar um
token de texto como fundo é o mais próximo disso.

A opacidade calibra o peso: **0.35, que dá 2.17** contra o menu. Começou em 0.55
(3.8) e desceu por decisão de design · o vinco aparece pra quem passa o olho pela
borda e não puxa atenção de quem está lendo a tela. Abaixo disso volta a virar a
ausência que a microaba existe pra evitar.

### A sequência de fechar a barra

Fechar a `DevFloatingBar` encadeia três movimentos, nesta ordem:

1. a barra desliza até a borda esquerda (`devBarSlideOut`, 0.22s)
2. a aba entra por aquele lado e fica **inteira**, com ícone
3. passados 500ms, retrai pra microaba

O passo 3 existe por causa de onde o ponteiro está: no instante do fechamento ele
está no botão de fechar, no rodapé da barra, e não na coluna do menu · a regra de
posição encolheria a aba na hora, e quem clicou veria a barra sumir e nada
aparecer. A carência está em `useLingerAfterClose.ts` e vale pras duas abas, que
retraem juntas.

Medido: 350ms a aba tem 19px (entrando), 600ms tem 26px (inteira), 900ms tem 5px
(retraindo), 1300ms assenta em 4px. Quem decide é `devmode/usePointerInMenuColumn.ts`, usado pelos dois
componentes · elas leem como um par mesmo vivendo em arquivos diferentes.

**A versão anterior reagia a movimento e recolhia por inatividade** (1s parado).
Isso fazia as abas piscarem na tela inteira, inclusive pra quem estava só lendo
conteúdo do outro lado da janela, e sumirem no meio de uma leitura. Ligar a
aparição ao LUGAR onde elas moram é mais previsível: a ferramenta responde quando
você vai até ela.

Decisões que o comportamento carrega:

- **Geometria, não `mouseenter` no elemento.** As abas são `position: fixed` e
  vivem fora do `<aside>` no DOM, mas por cima dele na tela (x 0 a 26, dentro dos
  0 a 68 da coluna). Com listener de entrada/saída no elemento, mover o mouse do
  menu pra cima da aba dispararia `mouseleave` justo no gesto de clicar nela.
- **O retângulo é relido no máximo a cada 250ms**, não a cada evento ·
  `getBoundingClientRect` força cálculo de layout, e a 60 eventos por segundo
  isso é trabalho à toa. O intervalo cobre a troca de variante do menu, que muda
  a largura da coluna.
- **Ponteiro fora da janela recolhe.** Sem isso a aba ficaria pendurada quando o
  mouse sai pela lateral esquerda.
- **`:hover` e `:focus-visible` devolvem a aba inteira**, por especificidade
  (`.toggleTab:hover` tem uma classe + uma pseudo-classe contra a classe só de
  `.toggleTabTucked`) · mirar nos 4px é o gesto de chamá-la de volta.
- **A aba clipa o conteúdo** (`overflow: hidden`) e o ícone sai por opacidade,
  com transição mais curta que a da largura · sem isso ele vazaria pra fora dos
  4px e pareceria espremido enquanto a aba encolhe.

## No modo de seleção, ponteiro só seleciona

Interceptar só `click` não bastava. `pointerdown` e `mousedown` continuavam chegando na aplicação, e
é neles que começa **todo arrasto**: dnd-kit, resize de painel, slider. Uma seleção em cima de uma
alça de arrasto abria o gesto, e o `click` engolido nunca o fechava · a tela ficava com um arrasto
pela metade. Foi assim que uma sessão de design terminou com a tela "redimensionada sozinha".

O overlay engole, em captura, `pointerdown`, `mousedown`, `pointerup`, `mouseup` e `dblclick`. O
`preventDefault` também tira o foco e a seleção de texto do caminho, então o modo não escreve em
campo nem arrasta nada. O gatilho é a exceção · precisa receber o próprio clique pra desligar.

## O fallback do clipboard não pode rolar a página

`navigator.clipboard.writeText` falha quando o documento não está focado ou a permissão é negada, e
aí entra o `textarea` + `execCommand`. Duas armadilhas ali, as duas custaram tela torta:

- **`position: fixed` sem `top`/`left` mantém a posição estática do elemento.** Um `appendChild` no
  fim do `body` põe isso depois de todo o conteúdo, muitas vezes fora da viewport.
- **`select()` foca o campo, e focar rola o container mais próximo pra revelá-lo.** Era o que
  empurrava o shell pra baixo e deixava a faixa vazia no topo da janela.

A forma correta é `top: 0; left: 0`, 1px, `focus({ preventScroll: true })` e `setSelectionRange`. O
foco anterior é devolvido no fim, senão o focus trap de uma modal aberta fica sem âncora.

## Atalho de teclado

`Alt+C` liga e desliga, por listener em captura no `document` (`ComponentPickerProvider`). Nasceu
como saída para o header coberto e ficou depois da aba: teclado não disputa empilhamento e roda
antes de qualquer handler de modal, inclusive do focus trap. Casa por `event.code === 'KeyC'` **ou**
`event.key === 'c'` · o primeiro ignora layout, o segundo cobre evento sintético (que chega sem
`code`). Sem `ctrl`/`meta` pra não colidir com o inspetor do Chrome.

## A alça de reabrir a barra também saiu do TopMenu

O `leftAction` cabe um botão só, e já era o atalho de reabrir a `DevFloatingBar` · com a barra
fechada o componente retornava `null`, então aquele ícone era a **única** saída. Hoje o slot está
vazio: as duas afordâncias de sessão moram na borda esquerda, uma acima da outra.

A alça passou pro próprio `DevFloatingBar`, que fechado encolhe numa **aba colada na borda direita**
em vez de sumir · `right: 0`, sem borda do lado direito, raio só nos cantos esquerdos. Um botão
flutuante com folga na lateral lê como conteúdo da página; encostado na borda lê como afordância da
janela, que é o que ela é. O botão de reabrir fica junto do que ele reabre, e o slot do TopMenu deixa
de ser recurso disputado por qualquer afordância de sessão.

A aba fica na **mesma faixa vertical da barra aberta** (16px a 48px da base) · fechar e reabrir não
desloca o olho verticalmente.

Ao fechar, a barra **desliza até a borda esquerda** antes de sumir, e a aba entra deslizando de fora
para dentro. Ao reabrir, o trajeto é o mesmo ao contrário: a aba sai pela borda e a barra nasce ali,
vindo até o centro · o olho segue o caminho de volta em vez de reencontrar a barra do zero. O movimento existe pra dizer PARA ONDE ela foi: sem ele, a barra some do centro e a aba
aparece na lateral, sem ligação entre as duas coisas. O `closing` mantém a barra montada durante a
saída (desmonte imediato não dá o que animar) e é dirigido pelo clique, não por effect (invariante
10). O alvo do deslize é `-50vw`, que vale pra qualquer largura da barra · o dock está
em `left: 50%`, então puxá-lo exatamente isso encosta sua borda esquerda na da janela.

**A classe `dockOpening` não é removida ao fim da animação.** Tirar a classe devolve o `.dock` para a
sua animação de entrada original (`devBarIn`), que reinicia do zero e pisca · custou um flash de
opacidade zero ~340ms depois de reabrir. Ela cai só quando a barra fecha de novo, junto com a
aplicação de `dockClosing`, porque as duas ativas ao mesmo tempo deixariam a de entrada (mais
específica) vencer a de saída.

