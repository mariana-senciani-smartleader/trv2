---
title: Treinamento · Criação e realização de curso
updated: 2026-11-29
author: claude
tags: [module, treinamento, universidade, curso, admin, collaborator]
related: [universidade.md, ../conventions/port-handoff.md, ../conventions/routing.md, ../architecture/005-dev-mode.md]
---

# Treinamento · Criação e realização de curso

Editor de curso do admin e realização do curso pelo colaborador, no arranjo do
`wireframe-baixa_melhorias-aplicadas.html` (pasta `arquivos base/`). As funções
espelham o editor do SML em produção, mapeado em 29/11/2026 nos PDFs
`ScreenFlow_Criacao_de_Curso` e `Mapeamento_Colaborador_Todas_Atividades`.
O Nutshell não tinha o editor de curso: só a Universidade (academias, catálogo
de conteúdos, detalhe e player do aluno). O editor foi montado com componentes do
DS e com as peças da Universidade, sem visual do wireframe.

## Onde vive

`src/modules/admin/treinamento/course/` · `types.ts`, `rules/` (TS puro,
copia no port), `data/` (store mock em localStorage, descarta), `editor/`,
`learner/`, `routes.ts`.

| Rota | Perfil | O que abre |
| --- | --- | --- |
| `/studio?tab=conteudos&sub=conteudos` | admin | lista de Conteúdos (`ContentsManager` com `courseEditor`) |
| `/studio/course/:id?step=` | admin | editor · etapa na URL (`about`, `activities`, `facilitators`, `enrollment`, `gamification`, `forum`, `trails`) |
| `/training/contents` | colaborador e líder | catálogo de cursos (`UniversityCatalogGroups` com as categorias do admin ou as padrão) |

O detalhe e o player do colaborador são o `VideoDetailModal`: quando o conteúdo
clicado é um curso do store, ele entrega pro `CourseLearner` (mesmo shell
`AcademyContentDetailShell` do detalhe de sempre).

## Laço admin → colaborador

1. Admin · Universidade → Conteúdos → **Novo conteúdo** cria o rascunho
   "Seu Treinamento" e abre o editor (no SML é igual, sem passo intermediário).
2. Cada edição salva sozinha (`SaveStatus` "Salvo às HH:MM") e escreve a entrada
   do curso no catálogo (`toCatalogContent`). Curso novo entra no início do
   catálogo (`saveContent(..., { prepend: true })`).
3. **Publicar** muda o status (badge Rascunho → Publicado) e liga `visible` no
   catálogo. Só curso publicado aparece pro colaborador.
4. Barra de dev → **Trocar perfil** → Colaborador → Treinamento → Conteúdos. O
   curso aparece na fileira da categoria dele e, depois de iniciado, em
   "Continue Aprendendo" (o progresso grava em `course-progress`).

Seed: o curso de protótipo começa vazio (ver "Estado do protótipo").

## Estado do protótipo (botão ao lado do sininho)

Selo no `leftAction` do `TopMenu` (`course/prototype/`), só pra admin e
colaborador. Clicar alterna e leva à tela do estado:

- Admin · **Empty** (curso `course-onboarding` vazio, "Seu Treinamento") ou
  **Preenchido** (todos os campos com o curso "Onboarding: integração de novos
  colaboradores", 3 módulos e os 8 tipos de atividade). Fica em rascunho;
  publicar põe no catálogo. Trocar o estado do admin zera o progresso.
- Colaborador · **Não respondido** (0%) ou **Respondido** (tudo concluído,
  quizzes certos). Abre Treinamento → Conteúdos.

`data/prototypeState.ts` guarda o estado e uma `revision` usada como `key` no
editor e no player pra remontarem. O catálogo do colaborador abre com a fileira
"Publicados recentemente" (cursos publicados no editor).

## Universidade Corporativa desligada

`UNIVERSITY_ENABLED = false` em `src/config/features.ts` esconde academias,
página da universidade, acesso e configurações da universidade (menu do admin,
abas e banner do hub) e o item "Uni. Corporativa" de líder e colaborador. Com a
chave desligada, todo `/training/*` do colaborador abre o catálogo de cursos. O
código continua no projeto · `true` restaura.

## Decisões

- **Etapas vêm da URL** (`?step=`), não de estado · é o roteamento das abas em
  forma de trilha. A trilha marca com check a etapa concluída e com cadeado a
  que ainda não foi alcançada: a etapa abre quando todas as **essenciais**
  anteriores estão completas (`courseStepStates` em `rules/course.ts`). Deep
  link pra etapa bloqueada cai na primeira pendente (`resolveOpenStep`).
  Fórum e Trilhas são só leitura, então nunca ganham check.
- **Trilha vertical local** (`StepNav`) · o DS não tem navegação vertical de
  seções (mesma situação do `SetupMenu`). Proposta em
  `.sml-ui-pending/2026-11-29-vertical-step-nav.md`.
- **Marcadores na cor de marca, não no verde de sucesso.** O estado da trilha
  é "onde estou no formulário", não "deu certo": a escala `--sl-brand-*`
  amarra a trilha ao rótulo da etapa ativa, que já era
  `--sl-text-brand-primary`. Concluída = check branco sobre `--sl-brand-600`;
  atual = anel da marca com halo `--sl-brand-50` e a bolinha acesa; pendente =
  bolinha apagada; bloqueada = cadeado tracejado. O halo acompanha a etapa
  **aberta** mesmo quando ela já está concluída, senão o check se perde no
  meio dos outros.
- **Microinteração só na virada.** Fechar uma etapa faz o marcador pular, o
  check entrar girando e estourar seis brilhos brancos; o conector cresce de
  cima pra baixo até a etapa seguinte. `StepMarker` guarda o estado anterior e
  compara **durante o render** (não num `useEffect`, que roda depois da pintura
  e atrasaria o brilho em relação ao check), então abrir a página com etapas já
  concluídas não dispara nada. O estouro sai do DOM no `animationend` do anel,
  que é a animação mais longa. Tudo desligado em `prefers-reduced-motion`.
- **A trilha não tem fundo na etapa ativa.** Chegou a ter um realce branco que
  deslizava de uma linha pra outra; saiu a pedido (01/12/2026): sobre a coluna
  cinza, a pastilha branca disputava com o hover e lia como defeito, não como
  marcação. Quem responde "estou aqui" é o rótulo na cor da marca mais o halo do
  marcador · o estado já estava dito duas vezes. O hover usa
  `--sl-border-secondary` como superfície, o neutro um passo mais escuro que o
  fundo da trilha (`--sl-bg-secondary`), porque hover da mesma cor do fundo é
  hover invisível.
- **Replay da virada no modo Preenchido** (`StepNav replay`). No modo
  demonstrativo o curso chega pronto, então a microinteração acima nunca
  aconteceria na tela · e é justamente ela que se quer mostrar numa
  apresentação, sem preencher o curso inteiro ao vivo. Com `replay`, a trilha
  abre com as etapas ainda não marcadas e as revela de 520ms em 520ms; cada
  virada dispara o mesmo motion da edição real, porque é o mesmo caminho de
  código (nada de uma animação "de demo" em paralelo, que envelheceria
  separada da verdadeira). Em `prefers-reduced-motion` abre tudo marcado.
- **Editor é um documento só, não um wizard.** Todas as etapas liberadas são
  seções empilhadas na mesma rolagem: terminou "Sobre", "Atividades" aparece
  logo abaixo, sem voltar à trilha pra clicar. Parar e clicar a cada etapa é
  onde o usuário desengaja. As bloqueadas não são renderizadas · a regra de
  liberação continua sendo `courseStepStates`, agora decidindo o que existe na
  página, não só o que está clicável.
  **Uma etapa é um card inteiro**, e tudo o que ela tem dentro é `FormCard`:
  os sete cards principais são os sete passos (Sobre esse curso, Atividades,
  Facilitadores, Inscrição, Gamificação, Fórum, Trilhas) e nada fica solto
  encostado na borda · lista de módulos, de facilitadores ou de conquistas
  mora sempre num subcard nomeado. O título é o do próprio passo ("Sobre o
  curso") · o rótulo da trilha não se repete aqui, senão a tela abre com dois
  títulos quase iguais, um embaixo do outro, e o de cima não diz nada novo.
  **Subcard se separa por elevação, não por cor**: mesma superfície do card
  (`--sl-bg-primary`) com `--sl-shadow-sm`. Chegou a usar fundo secundário e
  saiu a pedido (01/12/2026) · o cinza empilhado deixava a etapa com cara de
  área desabilitada. Pelo mesmo motivo a lista perdeu a moldura própria: dentro
  do subcard, borda dentro de borda vira caixa dentro de caixa, então separa só
  a linha entre os itens.
  A etapa em leitura **sobe** (`shadow-lg`) e pulsa ao assumir (`stepFocus`,
  `sm → xl → lg`): com tudo na mesma rolagem, é o que avisa que a etapa mudou.
  Nada de traço colorido em volta do card inteiro · vira moldura e disputa
  atenção com o formulário. A animação reinicia sozinha a cada troca, porque é
  ao passar a casar com `[data-current='true']` que a regra com `animation`
  começa a valer; e como `animation` é substituída e não somada, o `sectionIn`
  da regra base não reencena a cada rolagem.
  A trilha vira índice: clicar rola até a seção, e a rolagem é que atualiza
  `?step=`. A URL continua sendo a fonte de verdade (invariante 16) · mudou só
  quem escreve nela. A etapa ativa é a última seção cujo topo passou da linha
  de leitura, a 40% da janela · proporção, e não um número fixo, porque onde
  uma seção rolada pro topo repousa depende do cabeçalho fixo e do padding do
  scroller do AppShell. O ouvinte de rolagem fica na janela em **captura**:
  `scroll` não borbulha, mas é capturado, então pega o scroller da casca sem
  precisar encontrá-lo.
- **Conteúdo sem teto de largura** · os cards do formulário preenchem a coluna
  (`.content` sem `max-width`). O campo de valor segue estreito
  (`.narrowField`): é numérico curto, esticar não ajuda a ler.
- **Avisos do player sem `Alert` do DS** · dentro da raiz escura da
  Universidade o `Alert` de aviso mantém o fundo claro e recebe texto claro.
  `Notice` local usa `bg-secondary`/`border-secondary`. O mesmo vale pro
  certo/errado do quiz: borda e marcador coloridos, fundo neutro.
- **Vídeo, embed e áudio** reusam o `VideoPlayerModal` da Universidade (ganhou
  `onComplete` e `lockSeek`). A conclusão vem do fim da reprodução simulada.
- **Quiz e progresso** reproduzem o SML: nota = acertos/total × 100, meta =
  nota mínima × 10, tentativas limitadas, atividade concluída ao finalizar o
  quiz mesmo sem atingir a meta (`rules/quiz.ts`, `rules/progress.ts`).
- Categorias do curso usam o catálogo da Universidade; o `MultiSelect`
  `creatable` cria categoria livre (só no curso, não vira linha do catálogo).
- **Pré-visualização sempre clara.** O `AcademyContentDetailShell` não lê os
  tokens `--sl-*`: pinta com as variáveis `--uc-*` da Universidade, que são
  escuras. Em vez de sobrescrever o CSS do pacote (invariante 12), a ilha
  `.lightPreview` (`CourseLearner.module.css`) **entrega** a paleta clara que o
  componente consome, e o `data-theme="light"` ao lado cuida dos `--sl-*`. O
  modal de conclusão é portalizado, então recebe o nó da ilha como `container`.
- **Catálogo de Conteúdos acompanha o container** · o `.wrap` do
  `ContentsManager` tinha `max-width: 1280px` e parava antes do fim do card
  (1280 dentro de 1685 num monitor de 1920). O teto só valia na página cheia ·
  o modal já passava `wrapEmbedded`, que o anulava. Os pontos de quebra viraram
  **`@container`**: a tela vive dentro da casca (menu de 95px + margens) e
  também dentro de modal, então `@media` de viewport mede a janela errada ·
  é a lição de `.nutshell/patterns/editor-preview.md`. Abaixo de 620px de
  **container** os filtros vão a duas colunas, a miniatura sai da primeira
  coluna e as tags são seguradas em 140px pra sobrar largura pro título;
  abaixo de 380px tudo empilha. Com `wrap` no título e `dense` em
  Duração/Ativo, o piso da tabela caiu de 955px para 581px · em 1024 o scroll
  lateral sumiu. **Trilhas** tinha o mesmo teto duplicado no próprio arquivo e
  recebeu o mesmo tratamento, com um ponto de quebra só (420px de container) ·
  são dois filtros, não três. O `.grid2` do formulário ficou de fora da
  container query de propósito: vive dentro de um `Modal` portalizado, fora do
  `.wrap`, então a regra nunca dispararia ali.
- **Selo "Dados demonstrativos" só nas abas de exemplo** · Conteúdos e Trilhas
  são catálogos reais, criados e editados no protótipo, então não levam o selo
  (`UniversityAdmin.tsx`, no `panelHeading`). As abas de apoio de Conteúdos
  (validações, categorias) e as demais do módulo continuam com ele.
- **Tabela de Conteúdos** · a linha mostra status (Rascunho/Publicado), switch
  de **Ativo** (publica o curso ou devolve pra rascunho; no conteúdo legado,
  liga a visibilidade) e menu com Editar e Excluir. O kebab não abria: o
  `stopPropagation` no botão impedia o clique de chegar na âncora do
  `DropdownMenu` · passou pro span de fora, que ainda barra o clique da linha.

## Certificados

`editor/certificates/` + `data/certificateStore.ts` + `rules/certificate.ts`.

- **Base de 5 modelos** desenhados em SVG (`CertificateDesigns.tsx`): Clássico,
  Gradiente, Minimalista, Geométrico e Midnight. Sem arquivo externo · a cor é
  atributo do SVG (documento impresso, paleta própria) e a tipografia vem do
  token, pela classe `art`.
- **CRUD** na `CertificateManagerModal`: usar, duplicar, editar e excluir. Os
  modelos da base não são editáveis nem removíveis · só duplicáveis.
- **Upload da arte da empresa** (`artworkFile.ts`) · a imagem é reduzida pra
  1800px antes de virar data URL, senão um PNG de 300 dpi estoura a cota do
  localStorage e o modelo some sem aviso.
- **Local das assinaturas** · `CertificateCanvas` põe campos arrastáveis sobre
  a arte (ponteiro, e setas pelo teclado). A posição é **percentual**, então
  vale em qualquer tamanho de tela e na geração em alta resolução. Papéis:
  professor, facilitador e aluno (o aluno envia a própria assinatura ao
  concluir). Cada desenho tem posições iniciais próprias (`DEFAULT_SLOTS`),
  porque o espaço livre muda de arte pra arte.
- **Seleção nos dois sentidos** · clicar no campo sobre a arte seleciona a
  linha correspondente no painel, e clicar na linha do painel seleciona o campo
  na arte. É um `selectedId` só, no `CertificateEditorModal`, que também
  alimenta o "Texto sob a linha" · sem isso o usuário precisa adivinhar qual
  campo está editando.
- O painel ao lado traz o **layout** (paisagem/retrato, só no upload) e a
  orientação de como desenhar o certificado. A coluna tem 360px e os botões de
  papel vão numa grade de três, pra "Aluno" não quebrar pra baixo de
  "Facilitador"; o modal acompanha com `maxWidth` de 1320.

## Modais · o contrato do DS

Todo modal do módulo usa o `Modal` do `@smartleader/ui` com as mesmas quatro
props, no formato que o DS documenta:

- **`maxHeight="viewport"`** sempre que o corpo possa passar da tela. Sem ela o
  modal cresce junto com o conteúdo e quem rola é o overlay · a barra aparece
  **fora** do cartão e as ações somem abaixo da dobra. Com ela, header e ações
  ficam fixos, o corpo rola e o DS ainda desenha o degradê que avisa que há
  mais conteúdo embaixo. Era o que faltava em todos os modais do curso.
- **`featuredIcon` + `headerType="horizontalLeftAligned"`** · o ícone 48×48 ao
  lado do texto, não empilhado. É o que alinha o X com o bloco do título.
- **`divider`** · o HR de largura cheia no header e nas ações.

Modais de confirmação (`size="sm"`, texto curto, `featuredIconShape="circle"`
em `error`/`success`) não levam `maxHeight` · não têm o que rolar.

## Gamificação

`editor/gamification/` · oito emblemas ilustrados e animados em SVG, cada um
com a frase do desafio. A animação é CSS e para em `prefers-reduced-motion`.
Catálogo em `achievementBadges.ts`, desenho em `AchievementBadge.tsx` (separados
porque o lint pede um arquivo só de componentes).

### O modal de conquista é largo, não alto

`modals/AchievementModal.tsx` · **duas colunas**: cadastro à esquerda (nome,
conclusão, pontuação e a prévia do que o colaborador vai receber), catálogo de
emblemas à direita, em duas fileiras de quatro. `size="xl"` com
`maxWidth={960}` · com os 480px do `md` a grade de oito emblemas empurrava o
formulário pra fora da primeira dobra e o modal ficava com cara de tela de
celular. A proporção fica em ~1,85 : 1, na mesma família dos outros modais do
produto.

As colunas são **flex com base em px** (`.achievementForm` 1 1 280px,
`.badgeCatalog` 3 1 340px), não media query: quem decide se as duas cabem lado
a lado é a largura do modal, e media query mede a janela, que aqui não diz
nada. Abaixo de ~820px de janela o modal encolhe e o catálogo cai pra três
colunas sozinho.

## Pendências (comportamento do wireframe que o Nutshell não tem)

Checklist de pré-publicação que bloqueia o Publicar · barra de progresso real
de upload · máscara e troca de moeda no custo · reordenar por arraste · filtro
do catálogo por turma do colaborador e fileira "Obrigatórios" pelo curso
obrigatório · imagem nas questões do quiz · Fórum e Versões como telas reais ·
geração do certificado em PDF com as assinaturas aplicadas e envio da
assinatura pelo aluno · player real de SCORM, PDF (só mostra PDF enviado na
sessão) e embed do YouTube.

## Comparativo antes/depois

`docs/comparativo-treinamento-antes-depois.pdf` · 14 páginas, A4 paisagem, com
as telas do SML de hoje (capturadas do `wireframe-baixa_como é hoje.html`) ao
lado das telas do protótipo, a tabela De→Para item a item e as pendências.
Gerado com reportlab · o script fica no scratchpad da sessão, não no repo.

## Catálogo e curso do colaborador (01/12/2026)

- **Catálogo em modo claro, em grid.** `universidade/app/page.tsx` aplica `CONTENTS_LIGHT_THEME` no root quando a rota é o catálogo. Os cards são `course-catalog-card.tsx` (badges `badge-modern` gray, matriculados, descrição em 2 linhas com a íntegra em `Tooltip` no hover do card, instrutor com foto, `Button` primary do DS) dentro de `course-catalog-groups.tsx`.
- **Todo conteúdo do catálogo abre no player do curso.** Conteúdo que não nasceu no editor ganha um curso de exemplo em `course/data/catalogCourses.ts` (2 ou 3 módulos, cada um com SCORM, PDF, vídeo e quiz). O que só o catálogo tem (indicação, comentários, certificado, fórum) entra pelos `extras` do `CourseLearner`.
- **Sem o header "Smartleader" dentro do curso.** O `AcademyContentDetailShell` do DS sempre desenha a barra, então o curso usa `learner/LearnerShell.tsx` (X no canto, Escape, trava de rolagem). A faixa "Indicado por" também é local, porque a do DS sempre desenha o "Ver mensagem".
- **Vídeo de verdade.** `learner/CourseVideoPlayer.tsx` é um `<video>` com linha do tempo arrastável, som e tela cheia. O arquivo hoje é uma demonstração CC0 por URL (`SAMPLE_VIDEO_URL`) · falta o vídeo próprio de cada curso.
- **SCORM em etapas.** `learner/ScormLesson.tsx` troca o acordeão por telas com progresso e revisão em cartões.
- **PDFs reais** em `public/training/modulo-{1,2,3}.pdf` (cópia de `Conteúdos Curso/`). O texto deles é do curso de liderança na era da IA, reaproveitado em todos os cursos.
- **Confete do coração**: `learner/confettiBurst.ts`, imperativo, serve também aos corações de componente do DS.
- **Pessoas**: `course/data/people.ts` dá grafia em português, cargo e foto (banco `public/assets/avatars`) pra cada nome do seed.
- **"Continue Aprendendo" tem card próprio** (01/12/2026): `universidade/components/continue-learning-card.tsx` (+ `.module.css`) · capa quadrada com selo "N materiais", tipo "Curso", título, `ProgressBar` do DS, botão `secondary` "Continuar" e uma faixa "Avance seu aprendizado com…" que abre o próximo curso sugerido (mesma categoria e ainda não iniciado). O percentual do card sai do mesmo curso que abre ao clicar (`progressFromPercent` → `progressPercent`), senão o card diz 61% e o curso 58%. As demais fileiras seguem com `course-catalog-card`.
- **Revisão de "Continue Aprendendo" (01/12/2026):** a fileira virou carrossel (`horizontal-carousel.tsx` · flechas nas laterais, snap, sem barra de rolagem) no lugar da grade empilhada. O card perdeu o selo "N materiais", o ícone de tipo "Curso" e a faixa de sugestão · nada disso existe no DS. Badges dos cards das outras fileiras passaram de `badge-modern` gray pra `pill-color` **blue** (o gray ficava sem contraste sobre o card claro).

## Player de vídeo dentro do curso · chrome removido (02/12/2026)

Pedido da Mariana: dentro do curso o player não mostra a pílula de estágio
("Adquirindo conhecimento · 43%"), a barra fina de progresso colada no topo nem
o botão X do canto superior direito.

Os três são do `EpisodePlayerModal` do `@smartleader/ui` e não tinham como ser
desligados. Em vez de override local (invariante 12), o componente ganhou três
props opcionais, todas `true` por padrão · nada muda pra quem já usa:

- `showKnowledgeStage`
- `showTopProgress`
- `showCloseButton`

`universidade/components/video-player-modal.tsx` passa as três como `false`.

**Saída do player**: sem o X, quem fecha é o `Esc` (`useEscapeKey` do DS, já
existente). Se em algum momento o player for usado onde o Esc não baste, é
preciso devolver o X ou oferecer outra saída visível.

## Tags do cabeçalho do curso · modern gray (02/12/2026)

As tags do `ContentDetailHeader` do DS eram `<span>` com cor rotativa por
posição (1ª azul, 2ª âmbar, demais cinza) · hierarquia que as categorias de um
curso não têm. O componente ganhou `tagAppearance`:

- `"rotating"` (padrão) · comportamento antigo, nada muda pra quem já usa
- `"modern"` · usa o `Badge` do DS em `badge-modern` cinza, size sm

`CourseLearner` passa `tagAppearance="modern"`. Contraste medido: `#414651`
sobre `#fafafa`, bem acima do mínimo.

## Treinamento do colaborador · header, abas e progresso (02/12/2026)

**Header.** A tela deixou o título solto e passou a usar o `ModuleHeader` do DS,
igual ao módulo Início. Como o root da Universidade já cancela os 32px do
`_content` do AppShell com margem negativa, a página devolve esse padding antes
do `ModuleHeader` · senão a faixa branca dele sairia 32px pra fora da tela.

**Abas** (`collaborator-training-page.tsx`):

- `Catálogo de cursos` · as fileiras por categoria de sempre
- `Cursos concluídos` · grid dos conteúdos com progresso 100
- `Meus certificados` · `Table` do DS com curso, categorias, duração, data de
  conclusão e o botão que abre o certificado (pré-visualização + download)

**Progresso.** `getSeedProgress` sorteava o progresso por hash do id · curso
nunca aberto aparecia concluído, e o conjunto mudava sem motivo. Agora o seed é
explícito: `1` = 30, `3` = 50, `5` = 100, resto 0. Quem não está na lista nasce
não iniciado.

O percentual exibido vem de atividades concluídas / total, então um seed de 30%
num curso de 12 atividades mostra 33% (4 de 12) · 30 exato não existe com
módulos de 4 atividades.

**Data de conclusão.** `setProgress` grava `smartleader-course-completed-at` na
primeira vez que o curso fecha em 100%. É o que a aba de certificados mostra.
Progresso gravado antes desta mudança aparece com "—".

**Descrição.** `fullDescription` monta o texto da página do curso a partir do
resumo do catálogo, dos objetivos e dos títulos das aulas. Antes todos os cursos
terminavam com o mesmo parágrafo genérico.

**Ainda igual em todos os cursos**: o arquivo de vídeo das aulas é o mesmo demo
CC0 (`SAMPLE_VIDEO_URL`), por decisão da Mariana ("deixa o demo"). Capa,
instrutor e descrição são próprios de cada curso.

## Aba Certificado · visualização antes da conclusão (02/12/2026)

Curso em andamento mostra o certificado, mas sem as ações: no lugar da
`CertificateActionsBar` entra uma faixa com cadeado · *"Quando você completar o
curso, poderá baixar seu certificado aqui ou na aba 'Meus certificados' no
catálogo de cursos."* O subtítulo também muda ("Este é o certificado que você
recebe ao concluir o curso"). Em 100% volta tudo ao normal.

Como o conteúdo da aba vem de fora (`extras.certificate` em
`video-detail-modal.tsx`) e o progresso vive dentro do `CourseLearner`, o campo
passou a aceitar **função**:

```ts
certificate?: ReactNode | ((completed: boolean) => ReactNode);
```

`CourseLearner` chama com `isCourseCompleted(course, progress)`, então a faixa
troca sozinha no momento em que o colaborador fecha a última atividade, sem
recarregar. A forma `ReactNode` continua valendo para quem não liga pro estado.

A faixa não usa `Alert` do DS pelo mesmo motivo do `Notice` deste arquivo: a
raiz escura da Universidade troca o token de texto mas não o fundo tingido.

## Busca e filtro de categoria no catálogo do colaborador (02/12/2026)

O `ModuleHeader` de Treinamento passou a levar busca (`searchValue` /
`onSearchChange` / `searchPlaceholder`) e, no slot `actions`, um `MultiSelect`
com as categorias do catálogo (`categories` de `lib/studio/catalog.ts` · as
mesmas que o admin usa no filtro de Conteúdos e que aparecem como badge no
card). `actions` só renderiza junto com a busca · é a regra do próprio DS.

- **Busca** casa pelo nome do curso, sem acento e sem diferenciar maiúscula
  (`normalize`) · "lider" acha "Liderança que Inspira".
- **Categoria** é multi-seleção com "Selecionar todos"; vazio = todas. O curso
  entra se tiver **qualquer** uma das categorias marcadas.
- O par vale nas **três abas**. Quem procura um curso não sabe em qual aba ele
  está, e um filtro que zera ao trocar de aba obrigaria a digitar de novo.
- Os estados vazios mudam de texto quando há filtro ativo ("Nenhum certificado
  com esse filtro") · sem isso a tela diria "você ainda não tem certificados"
  para quem tem, só não naquela categoria.

`CourseCatalogGroups` ganhou a prop `filter?: (content: Content) => boolean`,
aplicada ao `getContents()` antes de agrupar · as seções sem resultado somem, e
quando nenhuma sobra entra um `EmptyState` de busca.

No mesmo passo, o padding lateral de 32px do `CourseCatalogGroups` saiu: o
container da aba já tem o dele, e os dois somados jogavam o catálogo 32px pra
dentro em relação ao header.

### `searchWidth="fill"` no ModuleHeader

A busca do header para em **343px** por padrão (spec do Figma, node 19865:5507)
e as ações vão pro extremo direito da linha. Isso funciona quando `actions` são
um ou dois botões; com um filtro de largura própria no slot, sobra um buraco no
meio e a busca parece pequena demais pro card.

Prop nova no DS (`sml-ui`, `ModuleHeader`), opt-in e sem quebrar ninguém:

```tsx
searchWidth?: "fixed" | "fill"; // padrão "fixed"
```

Em `"fill"` a busca cresce até encostar nas ações com **8px**
(`--sl-spacing-md`), via `.searchWrapperFill` + `.searchActionsRowFill`. Medido
na tela: linha de 1008 = busca 740 + 8 + filtro 260. Story `SearchFill` no
NutBook.

## Marco de gamificação · comemoração aos 50%

Pedido da Mariana (02/12/2026): em qualquer curso, ao cruzar **50%** o
colaborador vê um modal comemorativo com os pontos que ganhou e a ponte pro
Marketplace. A referência de desenho é a comemoração de 100% do perfil
(PR #87, `CompletionModal`).

### A regra já existia · o gatilho é que faltava

O editor de curso tem a etapa **Gamificação**, e o tipo `Achievement` já traz
`completionPct`, `points` e `badgeId`. Nada disso chegava no colaborador. Em
vez de cravar "50%" no componente, o marco sai do que o admin configurou ·
`rules/gamification.ts` (TS puro, invariante 17):

| Função | O que decide |
|---|---|
| `achievementsUnlocked(course, before, after)` | marcos cruzados entre dois pontos do progresso, em ordem |
| `pointsEarned(course, progress)` | pontos somados no curso até aqui |
| `defaultAchievements(courseId)` | 50% · 50 pontos (foguete) e 100% · 150 pontos (troféu) |

Compara **percentual com percentual**, não "a atividade X fechou o marco":
uma atividade só pode atravessar mais de um marco de uma vez (curso de duas
atividades com marcos a 30% e 50% entrega os dois juntos), e é assim que o
valor configurado em `%` no editor se mantém como fonte da decisão.

`courseFromCatalog` passou a nascer com `defaultAchievements(id)` · curso que
não veio do editor nunca passou pela etapa de Gamificação, e sem isso a
mecânica só existiria no curso-protótipo.

### Sequência · a conquista espera a atividade terminar

As duas comemorações são modais e o DS não empilha overlay. A conquista entra
numa **fila** (`unlocked`) preenchida dentro do `commit` do `CourseLearner`, e
o modal só abre quando a conclusão da atividade sai da frente:

```tsx
const celebrating = completion === null ? (unlocked[0] ?? null) : null;
```

Funciona igual pro quiz (depois do "Ver resultado"/"Próxima atividade").

Vídeo e áudio precisaram de um segundo freio. Eles concluem em silêncio (o
player simulado tem tela de fim própria), então a conquista entrava **por cima**
do "Episódio concluído!" e escondia o resumo do que a pessoa aprendeu · pego na
captura do PDF, não no código. O viewer passou a avisar a casca quando abre
camada própria:

```tsx
onOverlayChange?: (open: boolean) => void;  // ViewerProps
const celebrating = completion === null && !viewerOverlay ? (unlocked[0] ?? null) : null;
```

A conquista espera o "Voltar" do player. `open()` zera o sinal ao trocar de
atividade, pro caso de o viewer desmontar sem avisar.

Aos 100% a ordem é: modal de curso concluído → conquista do troféu. Verificado
num curso de 12 atividades: 50% → +50, 100% → +150, "200 no total".

### O modal

`learner/AchievementUnlockedModal.tsx`. Banner, emblema sobreposto, pontos e a
faixa do Marketplace.

- O **emblema é o `AchievementBadge` do editor** (SVG já animado, com halo e
  faíscas). Pousa com mola (`badgeLand`) e solta um anel na cor do próprio
  emblema (`--halo`, vindo do `badgeDef`) · a paleta é da ilustração, como a
  arte do certificado, por isso vem em atributo e não em token.
- **Os pontos sobem de zero** (`PointsCounter`, `requestAnimationFrame`). O
  `setState` mora no callback do rAF, não no corpo do efeito · é animação no
  tempo, não estado derivado, então não cai na invariante 10. Com
  `prefers-reduced-motion` a duração vira zero e o número entra pronto.
- `PointsCounter` leva `key={achievement.id}`: dois marcos seguidos com a mesma
  pontuação não re-disparariam a contagem só pela dependência do efeito.
- O modal **monta e desmonta com a conquista** em vez de ficar sempre no DOM
  com `open` falso · confete e contador precisam reiniciar a cada marco.
- **`.market` é flex**, então a frase inteira vai num `<span>` só. Com o
  `<strong>Marketplace</strong>` solto, ele virava uma coluna no meio do texto
  e a frase quebrava em três (pego na verificação).

### Marketplace

"Ver o Marketplace" fecha o curso e vai pra `gamificacao > marketplace` via
`navigateToSub` (invariante 16). O progresso fica salvo, então sair não perde
nada. O botão **não aparece na pré-visualização do admin** (`mode === 'preview'`)
· ali não há pra onde ir, o admin está editando o curso.

### Confete promovido

`CompletionConfetti` saiu de `shared/profile/components/completion/` para
`src/components/feedback/Confetti/` (`Confetti`). Não tinha nada de um módulo
só, e duplicar 58 partículas de CSS pro curso não se justificava. Único
consumidor anterior (`ProfileHero`) reapontado · a comemoração de 100% do
perfil continua com os mesmos 58 confetes.

## Modal do certificado · deitado, com botão primary (03/12/2026)

O certificado é um documento em paisagem. No `size="lg"` (512px) ele saía em pé
e o modal ficava com cara de tela de celular. Agora é `size="xl"` com
`maxWidth={920}`, a largura em que a arte assume a proporção do impresso ·
920×714 medido, razão 1,29.

### Por que o `CertificateActionsBar` do DS não entra aqui

O componente do `@smartleader/ui` pinta o botão de baixar com `--uc-primary`,
a paleta legada da Universidade (laranja), e rende junto um "Compartilhar
certificado" que, com `shareActions` vazio, abre um menu sem nenhuma opção ·
era o segundo botão sem rótulo que aparecia na tela.

Em vez de corrigir por CSS local, que a invariante 12 proíbe, a tela passou a
montar as ações no slot `actions` do próprio `Modal`, com `Button` do DS:
`Fechar` secundário e `Baixar certificado` primary. A barra continua em uso no
`video-detail-modal`, onde existem ações de compartilhar de verdade.

## Card de módulo · ações no More options (03/12/2026)

Renomear e excluir viviam soltos no cabeçalho do card e só apareciam no hover ·
quem não passava o mouse não sabia que existiam. Agora o cabeçalho tem três
coisas sempre visíveis: `Material de apoio` (secondary), `Conteúdo` (**primary**,
que é a ação principal do card) e o `DropdownMenu` do DS com `tone="solid"`.

O gatilho do menu é reticências **verticais** num botão com a mesma moldura dos
ícones da lista. A alça de arrastar vem depois dele, sem moldura e a **50%** de
opacidade (100% no hover e no foco) · é um atalho, não uma ação de peso igual
às outras três.

O menu segue o padrão de ação destrutiva do DS: `Editar nome do módulo`,
`Mover para cima`, `Mover para baixo`, `{ type: 'separator' }` e
`Excluir módulo` com `destructive: true` · rótulo vermelho, não o item inteiro.

Mover módulo virou regra: `moveModule(course, index, direction)` para os saltos
de uma casa do menu e `reorderModules(course, from, to)` para a alça, os dois em
`rules/mutations.ts`.

### A alça usa dnd-kit, no mesmo molde dos campos personalizados

`useSortable` é hook, então não pode ser chamado dentro do `.map` da lista · daí
o `SortableModule`, que renderiza o `<section>` do card e entrega a alça pro
cabeçalho por render prop. O `PointerSensor` pede 6px antes de pegar, senão o
clique que abre e fecha o módulo viraria arrasto na primeira tremida do mouse.

As lixeiras das linhas de atividade saem vermelhas paradas, não só no hover
(`.iconButton[data-tone='danger']`), no mesmo `--sl-text-error-primary` do item
destrutivo do menu.

## Galeria de imagens · a busca não achava "liderança" (03/12/2026)

A integração Unsplash já existia (`universidade/lib/studio/unsplash.ts`): com
`VITE_UNSPLASH_ACCESS_KEY` usa a API, sem chave filtra um catálogo curado de
URLs do CDN. O que quebrava era acento · as tags são escritas sem acento
("lideranca") e `hay.includes("liderança")` nunca batia. A busca mais provável
da tela devolvia zero.

Agora `normalize()` tira o acento dos dois lados (NFD + remoção de diacríticos)
e `stem()` resolve plural simples. O catálogo foi de 12 para 24 fotos, e o modal
mostra atalhos de tag (`SEARCH_SUGGESTIONS`) abaixo do campo, porque num
catálogo curado a pessoa não tem como adivinhar a palavra que existe.

As 12 fotos novas entram sem crédito individual (`SEM_CREDITO`) · não dá para
inventar autor. Com a chave da API, a Unsplash devolve autor e link de verdade.

## Material de apoio · renomear e excluir na própria lista (03/12/2026)

A tira no rodapé do módulo era uma linha de texto só ("1 material de apoio:
organograma.pdf") · dava pra ver os arquivos e nada mais. Agora é rótulo com a
contagem e uma lista, um arquivo por linha, cada um com o mesmo `DropdownMenu`
do card: `Renomear arquivo`, separador e `Excluir arquivo` em vermelho.

O renome acontece na própria linha, com `Input size="sm"`, como o do módulo ·
abrir um modal pra trocar um nome é caro demais pro que a ação é. Enter grava,
Escape desfaz, nome vazio mantém o anterior.

Regras novas em `rules/mutations.ts`: `renameSupportMaterial` e
`removeSupportMaterial`. O modal de material de apoio continua sendo o caminho
de subir arquivo novo.

## Foco do teste · menu e abas travados em Conteúdos

Flag `TRAINING_DEMO_LOCK` em `src/config/features.ts` (desligar volta tudo). Pra quem testa o protótipo não se perder no volume de telas:

- **Admin**: no menu lateral só **Treinamento > Conteúdos** fica ativo. O resto (inclusive Onboarding e SmartApps) aparece apagado (`opacity .45`) com cursor `not-allowed` (o bloqueio vermelho do sistema) e sem ação. Mesma regra nas abas do Treinamento (`isTrainingTabLocked`) e nas subabas · só Conteúdos > Conteúdos abre.
- **Colaborador**: mesma trava no menu, e **Trilhas e Relatórios saem** do submenu (removidos, não desabilitados). Sobra Conteúdos.
- Implementação: `src/config/navigation/demoLock.ts` marca `disabled` nos itens · item com filho liberado continua ativo (senão o caminho até ele fecharia).
- **`@smartleader/ui` (sml-ui)**: `SideMenu` ganhou `disabled` em `NavItemData`/`SubMenuItem` (variante Classic · Modern e Mobile ainda ignoram a prop). Editado direto no `../sml-ui`, ainda sem commit/changeset lá.
