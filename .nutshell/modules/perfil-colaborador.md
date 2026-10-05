---
title: Perfil do colaborador
updated: 2026-09-11
author: claude
tags: [module, perfil, colaborador, sml-ui, completude, 86agmc1xx]
related: [../conventions/sml-ui-sync.md, ../conventions/component-checklist.md, ../components/app-shell.md, ../architecture/006-react-router.md]
---

# Perfil do colaborador

Réplica da tela de perfil do produto legado (Vue) reconstruída sobre o
`@smartleader/ui`. Protótipo visual: a aba **Perfil** é a única com conteúdo, e
nasce ativa por default.

Código em `src/modules/shared/profile/`.

## Rota

`/profile` e `/profile/:employeeId`. O `/team/employees` é da listagem
([Equipe · Colaboradores](./equipe-colaboradores.md)) · clicar num card de lá
abre `/profile/:employeeId`.

**A porta de entrada é "Meu Perfil"**, no dropdown do avatar do `TopMenu`, e
não a URL direta: é assim que a pessoa chega no perfil no produto. A rota vive
fora do `AppShell`, então não tem slug no registry de navegação e o
`navigateTo` do `useNavigation` não serve · o item usa `useNavigate` do React
Router direto. A app segue abrindo normal na `/home`.

O `TopMenu` mostra **Ana Beltrão com a foto dela**, lida de `EMPLOYEE_PROFILE`:
quem clica em "Meu Perfil" tem que encontrar lá a cara e o nome que viu no
topo. Ler do mock do módulo, em vez de repetir a string no shell, é o que
impede os dois de desencontrarem.

## Estrutura

O header (capa + identidade + abas) é **full bleed**: sem chrome de card,
encostado nas extremidades da área de conteúdo. Os cards começam abaixo dele.

| Peça | Arquivo | Componentes do DS |
|---|---|---|
| Capa + identidade + abas | `components/ProfileHero.tsx` | `Button`, `HelpIcon`, `Icon` |
| Abas underline | `components/ProfileHero.tsx` | `Tabs` (`variant="underline"`) |
| Card de seção (título + ações + colapso) | `components/SectionCard.tsx` | `Icon` |
| Campos em leitura | `components/ProfileFieldGrid.tsx` | local · `<dl>` em texto |
| Formações | `components/EducationList.tsx` | `Icon` |
| Experiências (timeline por empresa) | `components/ExperienceList.tsx` | `Icon` |
| Anexos | `components/AttachmentList.tsx` | `Icon` |
| Seções vazias | `ProfileView.tsx` | `EmptyState` |

## Decisões

**O header inteiro vive no container do conteúdo.** Identidade e fileira de
abas têm `max-width: var(--sl-container-max-width)` + `margin: 0 auto`, os
mesmos do `.body`. Full bleed de verdade são só **a capa e a hairline das
abas** · antes a identidade e as abas abriam pras extremidades da janela
enquanto os cards paravam nos 1440px, e em tela larga a foto, a média e a
primeira aba não fechavam coluna com nada. Agora avatar e card esquerdo
começam no mesmo x; média e card direito terminam no mesmo x.

**As abas ficam centradas** dentro desse container, não alinhadas à esquerda
como a identidade. Quem rola quando elas não cabem é o próprio `Tabs`, que
tem scroller interno com chevrons nas pontas.

**Campos de cadastro são texto, não formulário.** `ProfileFieldGrid` era o
`Input` do DS em `readOnly`, e a caixa com borda promete edição: a pessoa
clica esperando digitar e nada acontece. No produto quem abre a edição é o
lápis do header do bloco, então em repouso a grade é `<dl>` com rótulo acima
e valor em texto. Campo vazio mostra "Não informado" em cinza. O `Input` volta
quando a edição inline existir de verdade.

**Campo sensível não revela.** O documento fica sempre mascarado, sem olho: no
perfil de outra pessoa ele não é pra ser lido, e um botão de revelar convida
exatamente ao contrário.

**O apoio do campo vai na mesma linha do valor**, separado por `·`
(`01/02/2021 · 5 anos, 7 meses e 10 dias`). Em linha própria ele esticava a
célula, e como a grade alinha por linha, a célula alta empurrava a seguinte
pra baixo · a "Matrícula" ficava boiando 30px longe do resto e lia como outro
assunto. O apoio é `text-xs` com `nowrap` e a folga é `xs` justamente pra
caber ao lado do valor na coluna estreita da grade.

O tempo de casa é **calculado**, não escrito: `exactElapsed()` em
`mockProfile.ts` dá a distância exata (anos, meses e dias) entre a admissão e
hoje, fechando o empréstimo de dias com o tamanho real do mês anterior. Roda
no carregamento do módulo, não no render · ler o relógio durante o render é
impuro (`react-hooks/purity`).

**Full bleed via margem negativa.** O `._content` do `AppShell` usa
`padding: var(--sl-spacing-4xl)`, então o hero anula com
`margin: calc(-1 * var(--sl-spacing-4xl))` nos lados e no topo. É token, não
número mágico: se o shell mudar o padding, o hero acompanha.

**As abas são o `Tabs` do DS em `variant="underline"`** (sml-ui 0.26+, via
[sml-ui#73](https://github.com/Smartleader/sml-ui/pull/73)). Antes era um
`ProfileTabs` local, porque o `UnderlineTabs` do pacote roda na paleta navy da
Universidade Corporativa e o `Tabs` só tinha pill · nenhum dos dois servia pra
uma página clara com traço de marca. Com a variante no DS, o local saiu.

**A barra continua local**, e só ela: o `Tabs` desenha a própria hairline, mas
na largura da **lista**, e o header pede ela atravessando a tela. `.tabsBar`
faz o full bleed e `.tabsInner` centra a fileira nos mesmos 1440px do
conteúdo. As duas linhas caem no mesmo y.

**O ponto de pendência virou contagem.** O local desenhava uma bolinha
piscando na aba Perfil; o `Tabs` tem `badge?: number` nativo e não tem dot.
Trocar a bolinha pelo número de itens que faltam diz mais pelo mesmo espaço
("Perfil 4" em vez de "Perfil •"), e evita estilo local em cima de componente
do pacote (invariante 12).

**O que a troca NÃO trouxe:** navegação por setas. Verificado com teclado real
na 0.27.1 · o tablist do `Tabs` não tem `onKeyDown`, as setas não movem o
foco. Nada regrediu (o `ProfileTabs` também não tinha), mas a expectativa da
revisão do PR não se confirma. Lacuna registrada em
`.sml-ui-pending/2026-10-04-tabs-arrow-navigation.md`.

**Avatar quadrado é `<img>` cru.** O `Avatar` do pacote é sempre circular e para
em 64px · o header pede quadrado de 140px. Proposta de `shape` + tamanhos maiores
em `.sml-ui-pending/avatar-square-shape.md`.

**Avatar sobrepondo a capa.** 160px, sobe 48px (30% da altura) pra dentro da
capa, com anel branco de 5px em **três lados** (`border-bottom: none`) e
**sem sombra**.

Sem sombra, a única parte do anel que aparece é a que está sobre a capa (48px
de altura) · abaixo da linha da capa é branco sobre branco. A forma branca
fica só na metade de cima da foto, que é exatamente onde ela tem trabalho:
recortar a imagem do gradiente. A sombra desenhava uma silhueta em volta da
foto **inteira**, inclusive na metade que já está sobre fundo branco e não
precisa de recorte nenhum.

O lado de baixo do anel saiu pelo mesmo motivo de sempre ser invisível, com um
efeito colateral ruim: ele empurrava a imagem 5px pra cima e desalinhava a
base da foto da linha de base do texto ao lado.

Precisa de `position: relative; z-index: 1`, senão a `.cover` (que é
`position: relative` por causa do botão de trocar capa) pinta por cima e come
justamente a parte sobreposta. Detalhe em `../conventions/css.md` (Gotchas).

**Nome, cargo e líder são um bloco de texto empilhado.** Cargo e liderança
ficavam lado a lado com um divisor vertical no meio, e a identidade virava uma
faixa larga e rala embaixo do nome · as informações liam soltas. Em três
linhas, elas leem como um bloco só, e como a faixa alinha pelo rodapé o bloco
cresce **pra cima**, ocupando o vazio que sobrava ao lado da foto.

A folga do bloco até a fileira de abas é `5xl` (40px). Com `3xl` o texto
encostava nas abas e os dois liam como uma coisa só.

**O bloco alinha pela linha de base, não pela caixa.** `align-items: flex-end`
casa as **caixas**, e a caixa da última linha termina ~5px abaixo da tinta
(meia entrelinha + descendente da fonte) · na tela o texto lia flutuando acima
da borda da foto, mesmo com os dois `bottom` medindo o mesmo número.
`margin-bottom: -5px` no `.identityText` desce o bloco por essa diferença.
Confirmado com marcador de linha de base (um `inline-block` de altura zero em
`vertical-align: baseline` senta com a borda de baixo na baseline): base do
texto e base da foto nos mesmos 332px.

**A folga entre capa e nome vem do alinhamento pelo rodapé.** A faixa de
identidade usa `align-items: flex-end`, então quem controla a distância do nome
e da média até a borda da capa é a sobreposição do avatar: sobram 112px de avatar
abaixo da capa, o que dá ~54px de respiro até o nome. Mexer no tamanho do avatar
ou na sobreposição mexe nessa folga.

**`SectionCard` é local, não `ContentContainer`.** O `ContentContainer` do pacote
não tem header com título + slot de ações, que é o que todo card do perfil pede.
Se o padrão aparecer num segundo módulo, promover pro DS.

**Cards da mesma linha esticam juntos** (`align-items: stretch` na grid), como no
legado: "Sobre mim" acompanha a altura de "Informações de Cadastro".

**`EmptyState` do DS é alto** (96px/80px de padding vertical). As cinco seções
vazias ficam com ~300px cada e a página passa de 3000px. É o comportamento do
pacote e não dá pra encolher sem override local (invariante 12). Se incomodar,
o caminho é uma variante `size="compact"` no DS, não CSS no Nutshell.

## Informe de completude (task 86agmc1xx · rev 2)

### Matriz de itens

**8 itens contáveis**: Foto de perfil, Sobre mim (≥1 caractere), Informações de
Cadastro, Campos Personalizados, Formação, Experiências, Certificações e
Idiomas · todos com regra binária, sem estado parcial.

**4 opcionais, fora do cálculo**: Projetos, Trabalhos Voluntários, Artigos
Publicados e Anexos. Recebem o rótulo `opcional` no header do bloco. Quem
acabou de entrar pode não ter projeto nem artigo, e cobrar isso enfraqueceria
o selo.

Os contáveis **não** ganham rótulo espelhado: marcar 8 dos 12 blocos com
"conta" polui a página pra dizer o que já é o default. O que é exceção leva
etiqueta.

Com 8 itens, **50% é exatamente 4 de 8** · os três estados do protótipo
(0% · 50% · 100%) caem em valores reais. Isso resolveu a pergunta das rodadas
anteriores: com 11 blocos não existia 50% exato.

**Ainda em aberto**: o card do ClickUp diz que cada campo personalizado conta
como 1 item, o que faz o total variar por cliente. Aqui está como bloco único
(total fixo de 8). Muda contador, resumo e tamanho da lista do float.

### O componente nunca fecha · só troca de forma

| Forma | Quando | Arquivo |
|---|---|---|
| Card em linha única | topo da página, abaixo das abas | `CompletionCard` |
| Float | ao rolar, automático | `CompletionFloat` |
| Recolhido | ao clicar nas flechas diagonais | idem · **bolinha** no quadradinho, **pílula** no toast |

O informe só aparece **na aba Perfil**: ele fala dos blocos dessa aba, e nas
outras virava ruído sem referente.

O card não lista mais o que falta ("falta X, Y e mais 2"). Aquela linha brigava
com o "4 de 8 itens" logo ao lado, dois recortes do mesmo dado na mesma linha ·
quem lista as pendências é o float. No lugar entrou "e conquiste o seu selo".

O card **não tem ×** e não expande. O gatilho card ↔ float é um
`IntersectionObserver` sobre uma sentinela de altura zero na posição do card,
com `rootMargin: -96px` no topo. Escolhi observer em vez de listener de scroll
por dois motivos: o critério da análise é literalmente "o card saiu do
viewport", e o container que rola pode não ser a janela. A sentinela fica
sempre montada · se ela sumisse junto com o card, a volta pro topo nunca
dispararia.

Duas variantes de float, que vão a gate: `side` (quadradinho, canto direito) e
`pill` (pílula no rodapé). No seletor do protótipo elas são **Lateral** e
**Inferior**, sem linha de apoio · são duas opções e a posição é óbvia na
tela, então "canto direito" e "inferior central" só repetiam o rótulo. Ambas arrastáveis e recolhíveis, e
**nenhuma tem CTA**: a lista inteira já é clicável, e o botão repetia a ação do
primeiro item.

**O quadradinho chega aberto, o toast chega fechado.** Em pílula o toast não
tapa nada, então abrir é gesto de quem quer ver · e aí ele cresce **pra
cima**; crescer pra baixo empurrava a lista pra fora da tela.

A pílula tem **largura fixa (272px), a mesma aberta e fechada**: abrir muda só
a altura, e a caixa não cresce de lado no meio da animação.

Quem manda no número é o estado **aberto**, que tem padding maior nos lados:
12 + anel 36 + 12 + texto 132 + 12 + controles 52 + 12 = 256, mais uma folga.
Nos 312px anteriores sobravam ~38px de vazio entre o texto e os controles, e
antes disso o `min-width: 360px` sobrava ainda mais.

Pegadinha da diminuição: o padding dos lados no aberto era `2xl` (20px). Com a
pílula estreita isso comia 22px do título e "Complete seu perfil" saía
**cortado** · só no aberto, porque fechado o padding esquerdo é `sm`. Foi pra
`lg`.

Abre pela **seta diagonal pra fora** ao lado dos pontinhos, ou clicando no
corpo da pílula; a mesma seta invertida (`ShrinkDiagonal`) recolhe. O par de
ícones lê como um gesto e seu inverso.

Crescer pra cima **não é de graça**: a âncora é presa pelo topo
(`position: fixed; top: 0; left: 0` + `transform: translate()`), então quem
faz isso é o `dockPoint` do dock inferior, que calcula `y` a partir da borda
de baixo, remedido a cada frame pelo `ResizeObserver`. Sem o observer o
componente media a altura recolhida (o `from { max-height: 0 }` do `drawerUp`
já valia na medição), posicionava pra uma caixa de 86px e a caixa real de
349px crescia pra baixo, jogando 5 dos 8 itens pra fora da tela.

**O estado de bolinha não existe no toast.** Recolher a pílula devolve ela à
pílula: `handleStash` só desliga o `expanded` e sai. Virar bolinha destruía a
identidade da peça de rodapé, e a pílula fechada já é pequena o bastante. A
pílula fechada é clicável e focável (`role="button"`, Enter/Espaço) pra
reabrir · e é ela quem reabre, não hover.

**Arrastar a pílula não pode reabrir ela.** Mesma armadilha da bolinha, com
uma volta a mais: a alça mora *dentro* do botão de reabrir, então agarrar os
pontinhos disparava o `click` do pai. São duas defesas juntas · a alça dá
`stopPropagation` no clique, e o `handleReopen` checa o limiar de movimento
(`movedRef`). E a alça **limpa** a marca ao engolir o clique: sem isso ela
ficava presa em `true`, porque quem normalmente limpa é o `handleReopen`, que
naquele caminho nunca roda · o resultado era a pílula ignorar o próximo
clique legítimo. Resumo do gesto: arrasta pelos pontinhos, abre clicando ao
lado deles.

O float é remontado a cada troca de variante (`key={floatLayout}` no
`ProfileView`). Dock, aberto/fechado e posição são estado interno com padrão
**diferente em cada forma** · sem remontar, o toast herdava o dock lateral e o
fechado do quadradinho.

**Todo item leva à sua seção, inclusive os concluídos.** Quem já subiu a foto
pode querer trocar, e o caminho tem que ser o mesmo.

**O float nunca fica solto no meio da tela.** Ao soltar o arrasto ele encaixa
no dock mais próximo entre inferior-central, lateral-direita e lateral-esquerda,
com uma animação elástica. O quadradinho é peça de lateral e o toast é peça de
rodapé · quem solta no miolo cai no dock que combina com a forma
(`PREFERRED_BIAS`).

Três armadilhas nesse cálculo, todas descobertas medindo em tela:

1. **`setPointerCapture` no elemento errado.** Ia no container enquanto os
   handlers estavam na alça (filho). Com a captura no container, o
   `pointermove` passa a ter ele como alvo e **nunca chega ao filho** · o
   arrasto não saía do lugar. Tem que ir em `e.currentTarget`.
2. **Ler o retângulo do DOM ao soltar.** Quando `pointermove` e `pointerup`
   caem no mesmo tick, o React ainda não pintou o move e o `getBoundingClientRect`
   devolve a posição anterior · o encaixe calcula do lugar errado. A posição
   vem de um `posRef` espelhando o estado. E o destino é aplicado no próprio
   handler: se o dock calculado for igual ao atual, a dependência do efeito não
   muda e ele não rodaria.
3. **Distância em pixels.** Numa tela larga o rodapé está sempre mais perto do
   centro que as laterais, então tudo caía pra baixo. A distância é normalizada
   pela dimensão de cada borda · soltar no centro dá empate e quem decide é o
   viés da variante, que é a intenção.

A posição é sempre `transform: translate()`, nunca `left`/`right`: é o que
permite animar entre dois docks que, como ancoragens CSS diferentes, não
interpolariam.

Os dois controles ficam **nos cantos**, fora do fluxo: 6 pontinhos pra arrastar
e o ícone de guardar no oposto. Assim o anel e o título ficam com a linha
inteira. No toast eles descem pro meio da altura, com respiro lateral.

Dois SVGs locais nos controles, os dois porque o equivalente do pacote diz
outra coisa: `GripDots` (o `dots-grid` é o `grip` do Lucide, com **9** pontos ·
a convenção de arrasto é 6) e `ShrinkDiagonal` (o `minimize-02` são quatro
cantos em colchete · duas setas convergindo é que lê como "encolhe isto").

O toast é **pílula** com raio máximo quando recolhido, e o anel encaixa na
tampa esquerda (padding curto desse lado). Ao abrir, o raio vira o de card **no
mesmo frame** (`transition: none` no estado aberto) e só volta a arredondar
depois que a altura recolhe (`transition-delay` no fechar) · sem isso a caixa
alta passa por uma forma oval no meio do caminho.

Guardado, o **quadradinho** vira bolinha encostada na direita (8px, só pra não
cobrir a barra de scroll), no meio exato da altura, e abre **no clique** · o
hover reabria sozinho quando o mouse só passava por perto. Ela também é
arrastável, sem alça separada: a bolinha inteira é a alça.

A posição é remedida por um `ResizeObserver` na casca **e** por um timer de
`SETTLE_MS` a cada troca de aberto/guardado. A medição do layout effect roda
no commit da troca de estado, e nesse frame o `from { max-height: 0 }` do
`drawerUp` (ou a transição de padding ao fechar) ainda vale · a caixa medida
não é a final. O observer cobre isso quadro a quadro onde ele roda; o timer
garante a posição final onde ele não roda. Sem ele, o toast era
posicionado com a altura recolhida e depois crescia pra fora da tela · o
`drawerUp` muda a altura **depois** do layout. `expanded`/`stashed` também
estão nas dependências do efeito, como rede: nem todo ambiente dispara o
observer.

A lista mostra **todos os 8 itens**, numerados: concluído em cinza com check,
pendente em escuro, e o próximo com o marcador cheio na cor de marca.

Animações, todas em CSS. Nenhuma passa por forma circular · o float nasce e
morre com raio de card:

- **entrada do quadradinho** · desliza da direita pra esquerda com um pulinho
  no fim (`slideInSide`)
- **entrada do toast** · sobe da própria base (`slideInBottom`)
- **abrir/fechar o toast** · `drawerUp` em `max-height`, com os itens entrando
  escalonados (22ms entre eles)
- **guardar (quadradinho)** · recolhe na diagonal, na direção do próprio ícone
  que disparou (`stashAway`, 280ms)
- **encaixar** · `transform` com curva elástica ao soltar o arrasto
- **saída** · espelho da entrada de cada variante (`slideOutSide` /
  `slideOutBottom`, 260ms)

A saída precisa de estado, senão não existe: rolar de volta pro topo desmonta
o float **num frame**. O `ProfileView` separa `floating` de `floatLeaving` ·
`floating` cai na hora (o card volta pro lugar imediatamente) e
`floatLeaving` segura o nó montado por `FLOAT_EXIT_MS` com a classe
`.leaving`. Quem decide é o callback do `IntersectionObserver`, que não
enxerga o estado do render · daí o espelho em `floatingRef`.

A classe de saída vai na **casca**, nunca na âncora: a âncora carrega o
`translate` do dock, e animar `transform` nela apagaria a posição.

A âncora só ganha `transition` **depois** do primeiro posicionamento (classe
`.instant` no primeiro frame, estado `animate`). Sem isso a transição do dock
competia com a animação de entrada e o quadradinho aparecia escorregando do
canto superior esquerdo em vez de deslizar da direita.

O card estático **não** anima na entrada: ele é conteúdo de página, e só os
floats se movem.

A âncora e a casca são elementos separados · a âncora carrega posição e o
`transform` que centraliza, a casca carrega as animações. Juntos, animar
transform apagaria o translate da centralização.

O toast inferior fica em `bottom: 7xl` e não `3xl` porque a `DevFloatingBar` mora no
mesmo canto · em produção, sem ela, pode descer.

### Peças novas, fora do DS

- `ProgressRing` · anel com percentual no centro. Não existe no pacote; usa os
  mesmos tokens da `ProgressBar` (`--sl-gray-200` / `--sl-brand-600`).
- `ArrowDownLong` · seta de haste longa e **ponta cheia**. O set é Lucide e lá
  toda seta é vazada, o que sugere dropdown · e aqui nada abre embaixo. Pedido
  em `.sml-ui-pending/icon-solid-arrow.md`.

### 100% · modal comemorativo

`CompletionModal` sobre o `Modal` do DS (`heroFullBleed`, `centerAligned`):
banner, foto com o selo no canto inferior direito, lista de desbloqueios e uma
única ação. Substitui o alerta de topo da rodada 1. O confete vive fora do
modal porque cruza a tela inteira.

Banner: foto do Unsplash (Jason Leung · confete sobre fundo turquesa, sem
pessoas), em `public/images/celebration-banner.jpg` · 1280×360, 47 KB.

Layout: foto **quadrada** de 112px sobreposta ao banner com o selo no canto
inferior direito (sem anel branco atrás · o selo já tem contorno próprio), ×
sobre o banner no canto superior direito, e os desbloqueios em dois cards
brancos com stroke cinza. No hover o card avança 4px com a sombra crescendo, e
o selo dá o pulinho junto. A miniatura do perfil tem stroke escuro de 2px, pra
ler como moldura de tela.

A miniatura de tela do segundo card é **deitada**: 116×62, com dois blocos
numa linha só. Com quatro blocos em 2×2 ela dava 98×84 e estourava a altura
do slot da arte (`.unlockArt`, 62px) · como o slot não corta, o desenho
invadia a folga até o rótulo e sobrava ~1px. Capa, avatar e abas do wireframe
ficaram do tamanho que eram: quem cedeu foi o padding, o gap interno e a
fileira de blocos.

Os dois desenhos têm altura diferente (selo 44, wireframe 62) e são
centralizados no mesmo slot, então a folga até o rótulo **nunca fica igual**
nos dois cards · a diferença é exatamente a sobra do selo. O `gap` do card
subiu de `lg` pra `xl` pra compensar: 16px no wireframe, 25px no selo.
Igualar de verdade só encolhendo os elementos de cima do wireframe ou
aumentando o selo.

O confete fica em `z-index: 400` · o overlay do `Modal` do pacote é 100, e a
comemoração precisa cruzar por cima dele.

O selo dentro do modal vai **sem tooltip** (`withTooltip={false}`): o texto que
ele carrega já está escrito ao lado. No header do perfil ele mantém o tooltip.

Raio e tamanho do título vão pelo `className` que o `Modal` expõe · `3xl` no
canto (um degrau acima do `2xl` padrão) e `text-xl` no título.

### Chegada ao destino

`goToSection(sectionId, align)` tem dois modos e o `SectionCard` recebe
`pulsing` pra piscar o contorno duas vezes (com `prefers-reduced-motion`, vira
destaque estático):

- **`auto`** · clique na lista do float. Só rola se a seção não estiver
  inteira na tela · puxar a página sem necessidade desorienta.
- **`center`** · o CTA "Completar agora" do card. Rola **sempre** e deixa o
  bloco no meio da tela. O card mora no topo da página, então em tela alta o
  alvo já estava visível e o `auto` fazia o clique parecer morto; e encostar
  no topo deixava o bloco cortado pela metade. O CTA promete "vou te levar aí
  pra preencher", então o bloco tem que chegar inteiro. Bloco mais alto que a
  janela não tem centro útil (centralizar cortaria o título) · esse encosta
  no topo.

"Foto de perfil" **não é o alvo do CTA**: ela não tem bloco pra preencher na
página, e um CTA precisa levar a algum lugar onde dê pra fazer alguma coisa ·
o CTA pega a primeira pendência que não seja ela. Na lista do float a foto
continua clicável, e o destino é o próprio avatar do header, que pulsa via
`photoPulsing` (`ProfileHero`).

### Não implementado

O estado de **falha no cálculo** (informe some por completo, blocos sobem) está
mapeado na análise mas não tem entrada no seletor de estados, que a própria
análise define com só três opções.

## Mock

`data/mockProfile.ts` · **Ana Beltrão**, Analista Financeiro Pleno, a mesma
pessoa de `modules/shared/hierarquia/data/mockOrg.ts` (`collab-ana`): avatar,
cargo, matrícula e média (86,40%) batem entre as duas telas. A liderança direta
aqui é **Helena Vasconcelos**, nome plausível no lugar do `Daenerys Targaryen` do
org chart, porque o perfil precisa passar por pessoa real.

Fotos: `/assets/profiles/profile-collab-ana.png` (headshot) e
`/assets/profiles/profile-cover.png` (capa gradiente, a mesma do
`NodeProfileModal` da hierarquia).
