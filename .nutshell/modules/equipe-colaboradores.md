---
title: Equipe · Colaboradores
updated: 2026-09-11
author: claude
tags: [module, equipe, colaboradores, sml-ui, card]
related: [./perfil-colaborador.md, ../conventions/component-checklist.md, ../design-system/tokens.md]
---

# Equipe · Colaboradores

Grade de cards do time. Redesenho da tela legada (Vue) sobre o DS 4.0 · mesmas
informações, mesmos controles e os mesmos três medidores do card antigo, com o
visual trocado.

Código em `src/modules/shared/team/`.

## Rota

`/team/employees` (item de menu **Equipe · Colaboradores**), dentro do
`AppShell`. Clicar num card abre `/profile/:employeeId`, que é a tela cheia do
[perfil](./perfil-colaborador.md).

Essa rota **era** o perfil enquanto a listagem não existia. Agora que ela
existe, o perfil ficou só em `/profile` e `/profile/:employeeId`.

## O que é do DS e o que é local

**Do DS, sem customização**: `ModuleHeader` (título, subtítulo, busca e o slot
de ações com Filtro Smart / Agrupar / Ações / + Colaborador), `Avatar`,
`Button`, `DropdownMenu`, `EmptyState`, `HelpIcon`, `Icon`.

**Local**: a grade e o `EmployeeCard`, mais duas peças pequenas que o DS não
tem · `GaugeMeter` e `StarRating`.

| Peça | Arquivo |
|---|---|
| Tela + header + grade | `TeamView.tsx` |
| Card do colaborador | `components/EmployeeCard.tsx` |
| Medidor semicircular | `components/GaugeMeter.tsx` |
| Fileira de estrelas | `components/StarRating.tsx` |
| Mock | `data/mockEmployees.ts` |

## Decisões do card

**A foto fica no centro do card, não no centro do que sobrou.** As duas
colunas laterais do topo têm `flex: 1 1 0` e a do meio tem largura própria.
Com `space-between`, como "Ordenação" é mais largo que "Pontos", a foto
vivia 17px deslocada pra direita.

**Cargo e setor em linhas próprias, sempre duas.** Juntos numa linha só
(`Cargo, Setor`) eles quebravam em lugares diferentes conforme o comprimento:
um card ficava com uma linha, o vizinho com duas, e a faixa dos medidores
começava numa altura em cada um. O bloco de identidade tem `min-height: 58px`
(nome 24 + 2 de margem + cargo 16 + setor 16) pra reservar a caixa mesmo
quando falta o setor.

As duas linhas andam **coladas**: `gap: 0` no bloco e entrelinha de 16, não
18. Numa fonte de 12px, 18 de entrelinha abre 6px de vazio entre elas e o
cargo para de ler como a mesma frase do setor · quem afasta é só a margem de
2px do nome.

**A nota respira igual nos dois lados.** Em caixa os vazios eram 16 em cima e
20 embaixo, mas o entrelinha do cargo (3px) e o do próprio "0,0" (4px)
engordam só o de cima · medindo a tinta, 20px embaixo lia mais apertado que
16 em cima. O rodapé do bloco foi pra `3xl`.

**A hierarquia é o redesenho.** O card legado empilhava oito blocos com o
mesmo peso visual e nada dominava. Aqui a identidade manda no topo, os três
medidores ficam numa **faixa cinza de largura total** que corta o card ao meio
(é ela que separa "quem é" de "como vai", sem precisar de mais uma hairline na
pilha), e progresso e feedback viram linhas de apoio.

**O card tem sete destinos, não um.** Perfil, PDI, Treinamento, os quatro
contadores e o impersonar · e **botão não aninha em botão**: é HTML
inválido e o navegador desmonta a árvore. Então o card **não** é um botão
gigante. Quem abre o perfil é o bloco de identidade (foto, nome, cargo e
nota); cada atalho é o seu próprio `<button>`; a faixa dos medidores não
clica em nada.

**As duas metades de baixo são espécies diferentes, e o desenho diz isso.**
PDI e Treinamento levam pra **outros módulos** do sistema; os quatro
contadores são uma família só de números de gestão contínua. Desenhar os
seis igual (que foi a primeira tentativa) afirmava que eram a mesma coisa.

| | Trilhas (PDI, Treinamento) | Contadores (os quatro feedbacks) |
|---|---|---|
| Forma | linha de largura total | tile quadrado 2x2 |
| Moldura | sem caixa · hairline entre as duas | contorno + raio `lg` |
| Dado | `ProgressBar` do DS + "1 de 10" | número grande |
| Afordance | chevron que avança 2px no hover | fundo que acende |

A barra de progresso é o `ProgressBar` do DS em `size="sm"`, com
`max={Math.max(total, 1)}` · gente sem PDI tem `0 de 0`, e `max: 0` daria
divisão por zero.

A folga entre os dois grupos (`2xl`) é maior que a de dentro de cada um
(`md`) · é o espaçamento que diz onde um assunto acaba e começa o outro.

**Impersonar fica isolado no rodapé.** É a única ação da peça que muda quem
você é dentro do sistema · misturada às outras, viraria clique acidental. No
legado ela era o único caminho pra dentro do colaborador; agora é uma saída
lateral, e o caminho normal é abrir o perfil.

**Os contadores são 2x2, não 1x4.** Com quatro colunas numa coluna de 265px
cada tile ficava com ~52px: os rótulos se encostavam e não sobrava área de
clique. Em duas linhas cada um ganha o dobro de largura, cabe ícone + valor +
rótulo numa linha e ainda sobra folga entre eles.

**Os contadores usam o nome por extenso**, como no legado: Feedback de
Melhoria, Feedback Favorável, Feedback Especial e Avaliação Expressa.
Encurtar pra "Melhoria / Favorável / Especial / Expressa" economizava uma
linha, mas quem lê o card precisa saber que são feedbacks.

Pra caber, o tile empilha: **ícone + número na primeira linha, nome na
segunda**, usando a largura inteira. Com ícone à esquerda e texto à direita
sobravam ~63px pro nome e ele quebrava em três linhas. O rótulo tem
`min-height: 32px` (duas linhas) · dois dos quatro nomes cabem em uma, e sem a
reserva os tiles ficavam de alturas diferentes.

**"Avaliação Expressa" não é contagem.** Os outros três contadores saem com
dois dígitos (`02`), esse sai com dois decimais (`6,14`) · é nota, não volume.
Está no tipo (`EmployeeFeedbackCounts.express`) e no formatador.

## `GaugeMeter`

SVG local, não recharts: são três arcos estáticos por card e a tela mostra
dezenas de cards. Montar um chart engine pra cada um custa caro e não ganha
nada, já que não tem eixo, tooltip nem interação. O arco é um `path`
semicircular com `stroke-dasharray` no comprimento da meia circunferência e
`stroke-dashoffset` proporcional ao valor · animar o valor sai de graça.

**A cor vive no traço e no número.** Com 0% não sobra arco pra pintar, e 0% é
justamente o estado mais comum da tela · sem a cor no número o card perderia o
sinal exatamente quando ele mais importa. Faixas: < 34% erro, < 67% alerta, daí
pra cima sucesso · mesma leitura do legado, onde 0% é vermelho.

**O raio é 30, não 26.** O número mora dentro do vão do arco, e a largura
disponível ali é `2·√(r² − dy²)`. Com r=26 o vão na altura do texto dava
exatamente os 47px de "86,40%" em `text-xs` · o número encostava nos dois lados
do traço. Com r=30 sobram 12px de cada lado.

## `StarRating`

Duas fileiras sobrepostas: a de baixo é o contorno completo, a de cima é a
versão preenchida cortada na largura da nota. O wrapper precisa de
`width: max-content` · sem isso o corte tomaria o card inteiro como base.

**As duas fileiras precisam de `flex: none`.** A preenchida vive dentro de uma
caixa mais estreita que ela, e a regra do flex é **encolher** o que não cabe,
não cortar · sem isso as cinco estrelas se espremiam umas sobre as outras em
vez de as que faltam ficarem escondidas. Quem corta é o `overflow: hidden` do
`.fill`, e só funciona quando nada dentro cede largura. Vale nos dois níveis:
a fileira dentro do `.fill` e cada `svg` dentro da fileira.

**O corte vai em px e cai sempre em cima de uma estrela**, nunca no vão entre
duas. Com largura proporcional crua (`percentual do total`) 4,3 cortava a
quinta estrela em 30% e 3,6 cortava a quarta no meio do vão de 2px · sobrava
um caco solto, que lê como defeito de render e não como nota. A conta é
`inteiras × (tamanho + vão) + (meia ? tamanho / 2 : 0)`, com a fração
arredondada pra meia mais próxima (< 0,25 desce; < 0,75 vira meia; o resto
sobe). 4,3 dá 4 cheias e meia, 2,8 dá 3 cheias.

## Mock

12 pessoas cobrindo os estados que o card precisa mostrar: zerado (o caso mais
comum na tela legada), meio e verde, com e sem foto. O contador do título usa
**`EMPLOYEE_TOTAL` (175)**, não `EMPLOYEES.length`: a tela real pagina, e
trocar o número por "12" faria o protótipo mentir sobre a escala · 175 cards é
o que torna a densidade do card um assunto de design. Com busca ativa a
contagem passa a ser a real.

## Pendências no DS

`GaugeMeter` e `StarRating` são genéricos e não deviam viver aqui a longo
prazo. Os dois estão registrados em `.sml-ui-pending/`:

- **`2026-10-02-progress-circle-tier-1.md`** · promover o `ProgressCircle`
  (hoje em `dist/legacy/`) a Tier 1 com cor por faixa, e aposentar tanto o
  `GaugeMeter` quanto o `ProgressRing` do perfil.
- **`2026-10-02-star-rating.md`** · `StarRating` como componente novo do DS.

## Armadilha de token

`--sl-blue-*`, `--sl-success-400` e `--sl-warning-400` **não existem**. As
escalas de status param em 300 e pulam pra 500, e não há paleta `blue` separada
da `brand`. Token inexistente não quebra nada · a declaração cai e o elemento
fica transparente, que foi como o fundo das iniciais do `Avatar` sumiu. Vale
conferir contra `src/styles/tokens.css` e `@smartleader/ui-tokens` antes de
confiar num nome plausível.
