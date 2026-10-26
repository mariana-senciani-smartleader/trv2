# Pesquisas · lista, construtor com pré-visualização e relatório "Resultados com comentários" · o que este protótipo decidiu

Documento de handoff. Existe para que quem implementar de verdade não precise
deduzir regra lendo JSX.

Cards:

- [Relatório de pesquisa e-NPS traga pelo menos a nota vinculada ao comentário](https://app.clickup.com/t/86ajjk90g) (cliente Teknisa) · §2 a §8.
- [Possibilidade de visualização da pesquisa como colaborador durante a construção](https://app.clickup.com/t/86ajbnkmd) (cliente Vivara) · lista de pesquisas, construtor e pré-visualização · §9.
- [Função para transferir plano de ação da pesquisa para outro responsável](https://app.clickup.com/t/86ajjn4zq) (cliente Atlântica) · plano de ação com dono, responsável em leitura, transferência e histórico · §10.

## 1 · O que se copia e o que se reescreve

| Pasta | Natureza | No port |
| --- | --- | --- |
| `rules/` | TS puro · acesso, montagem das linhas, filtro, colunas do export, formatos, eventos | **copia** |
| `types.ts` | contratos de dados | **copia** |
| `src/lib/xlsx.ts` (compartilhado) | gerador de `.xlsx` sem dependência | copia **se** o export ficar no cliente |
| `data/` | store mock (pesquisas, respostas fictícias, escopo e recusa) e telemetria mock | **descarta** |
| `views/`, `components/`, `index.tsx`, `paths.ts` | React e rotas | **reescreve** |

São **21% das linhas fora do mock copiáveis** (`rules/` + `types.ts`, 384 de 1.865),
**37%** se o export continuar no cliente. Contado com `wc -l` em 06/10/2026,
excluindo `data/`. O resto é tela, e duas cascas existem só por falta de slot no DS:
o cabeçalho da pesquisa (`ModuleHeader`) e o do card do relatório (`TableCardHeader`) · §8.

## 2 · Telas e rotas

| Rota | Tela |
| --- | --- |
| `/surveys` | `SurveyListView` · lista de pesquisas (§9) |
| `/surveys/:surveyId/:section` de pesquisa em construção | `SurveyBuilderView` · construtor com Configurações, Questão e Participantes (§9) |
| `/surveys/:surveyId/results/:tab` | `SurveyDetailView` · cabeçalho da pesquisa + abas de pasta de Resultados |
| `/surveys/:surveyId/:section` de pesquisa ativa | `SurveyDetailView` · Questões, Participantes, Configurações (aviso de não migrado) |
| `/surveys/:surveyId/results/reports/:reportId` | `SurveyDetailView` · relatório aberto **dentro** da aba Relatórios (hoje só `enps-comments`) |
| `/surveys/:surveyId` | construtor em Configurações (em construção) ou `results/reports` (ativa) |
| caminho inválido | volta pra lista |

Quem decide entre construtor e tela da pesquisa ativa é o id (`isDraftSurvey`, em
`index.tsx`). No produto é o status da pesquisa que decide.
| relatório com id desconhecido ou fora de Resultados > Relatórios | volta pra lista de relatórios |

Aba (`results`, `questions`, `participants`, `settings`) e sub-aba (`overview`,
`general-comments`, `answers`, `reports`, `action-plan`) **vêm da URL**. Só
Resultados > Relatórios tem conteúdo; o resto abre um aviso no lugar. No produto a
aba padrão deve ser Overview · aqui é Relatórios porque é onde está o card.

"Resultados com comentários" é o **primeiro item** da lista de relatórios, acima dos
"Resultado de eNPS por Área/Unidade/…". Ele abre **dentro do painel** da aba, como os
relatórios do Smartleader atual: o cabeçalho "Relatórios + Filtro Smart" continua,
entra "← Voltar" (volta pra lista) e, abaixo, o card do relatório · o `Table` do DS,
com título e controles (filtro de pergunta, busca, "Baixar relatório") no slot
`header` e a `Pagination` do DS no slot `pagination` · variante `aligned-right`, com
"1-10 de N" à esquerda e **10 linhas por página** (pedido do Victor).

O filtro de pergunta mostra **uma badge com a contagem** ("1 selecionado", "2
selecionados"), nunca o texto da pergunta · `components/QuestionFilter.tsx`.

Busca, filtro de pergunta e página do relatório, e pulso/perguntas do cabeçalho são
**estado de componente**, não URL.

Pesquisas do mock, uma por cenário do card:

| `surveyId` | Pulsos | Gestor (time CS) | Cenários |
| --- | --- | --- | --- |
| `enps-2026` | 7 mensais, o último aberto | liberado, acima do mínimo | 2, 4 a 7, 9 |
| `enps-onboarding` | nenhum | liberado, 3 respondentes (mínimo 5) | 1 (Admin), 3 (Gestor) |
| `enps-leadership` | 3 trimestrais | visibilidade não liberada | 8 |

O perfil troca na barra de dev. Colaborador cai no bloqueio por perfil.

## 3 · Mapa para a API

**Não verificado.** Não houve acesso aos models nem aos resources. O único insumo
é a extração anexada ao card ("modelo extraído pelo Allan via banco"), com três
colunas: `nota`, `classificacao`, `comentario`. São nomes de saída de consulta,
não necessariamente colunas de tabela. Por isso não existe `rules/api-contract.ts`
ainda · ele nasce quando alguém ler o backend.

| Protótipo (`types.ts`) | Origem provável | Status |
| --- | --- | --- |
| `NpsAnswer.score` | `nota` | a verificar |
| `NpsAnswer.comment` | `comentario` | a verificar |
| `NpsAnswer.questionId`, `pulseId` | não aparecem na extração (1 pergunta, sem pulso) | a verificar |
| `SurveySummary.minRespondents`, `teamVisibilityReleased` | configuração da pesquisa | a verificar |
| `SurveyDetail.status`, `cadence`, `startsAt` | cabeçalho da pesquisa no Smartleader atual | a verificar |
| (fora) | `classificacao` (Promotor/Neutro/Detrator) | fora por decisão · HU à risca |

Achado na extração que contradiz a HU: **das 318 respostas, nenhuma tem
comentário vazio e 23 (7%) são só "." ou pontuação.** O comentário parece
obrigatório hoje e o respondente digita "." para passar. Consequências: a
"célula em branco" da HU quase não acontece com dado real, e o "." aparece como
comentário. O protótipo não trata pontuação pura como vazio (HU à risca) · levar
ao PO se o campo deve virar opcional ou se o relatório normaliza.

## 4 · Quem é o dono da conta

| Servidor | Tela |
| --- | --- |
| Recorte do Gestor pela lógica de visibilidade padrão do módulo | Montar as linhas (`buildCommentRows`) |
| Contagem de respondentes **distintos** do escopo (`scopeRespondentCount`) | Ordenar, filtrar por pergunta, buscar |
| Decisão de acesso, no GET **e** no export (`resolveCommentsReportAccess`) | Montar o XLSX (`buildCommentsExportRows` + `src/lib/xlsx.ts`) |
| Decisão da aba Relatórios (a mesma resposta acima, devolvida com o detalhe) | Esconder a aba e redirecionar quando a resposta é não |

O protótipo nunca recebe identidade de respondente: o store conta e descarta.
Se o export for para o servidor (volume grande, auditoria), ele precisa aplicar
`filterCommentRows` com a mesma normalização da busca (sem acento, sem caixa),
senão a planilha diverge da tela.

## 5 · As regras que não estão óbvias na tela

1. **Resposta sem comentário não some.** Comentário nulo ou só de espaço vira
   célula em branco. A única exceção é com busca ativa: sem texto, não há o que casar.
2. **O export leva o recorte filtrado inteiro, não a página.** Mesmas colunas da
   tela · Pulso só existe quando a pesquisa tem pulsos, nos dois lugares.
3. **A ordem não pode denunciar ninguém.** Pulso mais recente primeiro, depois a
   posição da pergunta. Dentro disso vale a ordem do servidor, que **não pode vir
   agrupada por área ou time** (linhas vizinhas entregariam a área) nem ordenada
   por data de resposta. O mock embaralha de propósito.
4. **O limiar vale só pro Gestor.** O card tem duas leituras: o fluxo (passo 2)
   esconde a aba para todos abaixo do mínimo; a tabela de acesso diz que o Admin
   acessa "independente de limiar", e o cenário 3 é de Gestor. Decisão do Victor
   em 06/10/2026: Admin sempre vê.
5. **A aba Relatórios segue a regra do relatório.** O cenário 3 esconde a aba
   inteira do Gestor sem acesso (abaixo do mínimo ou sem visibilidade liberada), não
   só o item. Sem a aba, a sub-aba padrão cai pra Overview e a URL antiga redireciona.
6. **Risco de anonimato que a HU não cobre:** o mínimo é medido no escopo inteiro
   (todos os pulsos). Uma equipe pode passar do mínimo no acumulado e ter 1 ou 2
   respondentes num pulso isolado · a coluna Pulso permite isolar essas pessoas.
   Recomendação para o PO: aplicar o mínimo **por pulso** para o Gestor (ocultar as
   linhas do pulso abaixo do limiar). Não implementado.
7. **Telemetria sem conteúdo.** Os eventos `surveys.enps_comments_report.viewed`
   e `.exported` levam contagens e flags, nunca o termo buscado (pode ser trecho de
   comentário). Em dev o `viewed` é registrado duas vezes por causa do StrictMode.

## 6 · Permissão por perfil

| Ação | Admin | Gestor | Outros |
| --- | --- | --- | --- |
| Abrir a tela da pesquisa | sim | sim | não |
| Ver a aba Relatórios e o relatório | sempre | visibilidade liberada **e** escopo ≥ mínimo | não |
| Exportar XLSX | sempre | mesmas condições de ver | não |

O card exige o bloqueio **no frontend e no backend**. O protótipo tem as três
camadas: esconde a aba Relatórios (e com ela o relatório) de quem não pode,
redireciona pra Overview quem abre a URL da aba ou do relatório direto, e o store mock
devolve `denied` sem nenhuma linha (o componente do relatório mostra o motivo se essa
recusa chegar até ele). O port precisa das três, com o backend recusando o GET e o
export pela mesma regra.

## 7 · O que o protótipo NÃO resolve

- As pesquisas e-NPS deste relatório não aparecem na lista de pesquisas (§9), que
  só tem as pesquisas em construção · abrem pelo endereço direto.
- Overview, Comentários gerais, Respostas, Plano de ação, Questões, Participantes e
  Configurações · só a estrutura (aviso de não migrado).
- Os outros relatórios da lista, o Filtro Smart e os botões do cabeçalho
  (compartilhar, QR Code, pausar, finalizar, exportar participantes) · são visuais.
- Os seletores de pulso e de perguntas do cabeçalho mudam o rótulo, mas não filtram
  nenhum resultado ainda.
- A lógica de visibilidade real do Gestor · o mock simplifica para um time (CS).
- Paginação e busca no servidor · tudo em memória, bom até alguns milhares de linhas.
- Colunas Classificação e Área · fora da HU (a Área por anonimato).
- Ordenação por coluna · a HU não pede. Ordenar por Nota é o atalho natural para
  "achar as notas 0", candidato a próxima iteração.

## 8 · Armadilha de ambiente

- Nenhuma dependência nova. Usa `@smartleader/ui` `^0.27`: `Tabs`, `SubHeader`
  (aba de pasta com o canto em curva e o painel colado), `Tag` com
  `action="dropdown"`, `Badge`, `Button`, `Table` com `wrap`, `Pagination`
  `aligned-right`, `Popover`, `Checkbox`, `EmptyState`.
- **O filtro de pergunta não é o `MultiSelect` do DS**: ele desenha um chip por item
  com o texto inteiro e a pergunta longa estoura o campo. `QuestionFilter` compõe
  `Popover` + `Checkbox` + `Tag` com um gatilho que copia a cara do campo · proposta
  do modo de contagem em `.sml-ui-pending/2026-10-06-multiselect-count-summary.md`.
- **O cabeçalho da pesquisa não é o `ModuleHeader` do DS**, é um espelho dele em
  `components/SurveyHeader.module.css` (mesmos tokens e medidas), usado pela
  pesquisa ativa (`SurveyHero`) e pelo construtor (`SurveyBuilderView`). O componente não tem
  onde pôr a linha Status/Cadência/Pulsos/Perguntas. Proposta do slot em
  `.sml-ui-pending/2026-10-06-module-header-meta-slot.md` · com ela publicada, o
  espelho sai e entra `<ModuleHeader meta={…} />`.
- Ícones: o `Icon` padrão (`single`) troca o nome Untitled por um Lucide, e vários
  colapsam no mesmo desenho (todo `bar-chart-*` vira `ChartBar`, o `target-*` perde a
  seta). As linhas de relatório e o ícone de destaque usam `variant="duo"`, o único
  que desenha o quadrado com barras, o quadro e o alvo com seta do Smartleader atual.
  Compartilhar é `share-02` (`Share2`, os três nós) · `share-07` vira caixa com seta.
- **O cabeçalho do card do relatório também é local**: o `TableCardHeader` não tem
  ícone à esquerda do título e usa título grande e escuro (`text-lg` semibold). Aqui é
  `text-md` regular `text-quaternary`, um degrau acima do legado (`text-sm`) a pedido
  do Victor. Proposta em
  `.sml-ui-pending/2026-10-06-table-pagination-border-and-header-icon.md`, que também
  registra a **linha dupla de 2px** acima da paginação (borda do `Table` + borda da
  `Pagination`) · bug do pacote, não corrigido aqui de propósito (invariante 12).
- `lib/xlsx.ts` é cópia adaptada do gerador da branch `feat/smart-tasks` (ainda
  fora da main). Subiu pra `src/lib/xlsx.ts` quando o relatório de assinaturas
  pendentes do Feedback passou a usar também.
- `scripts/check-assets.mjs` e `scripts/check-asset-refs.mjs` comparavam caminho
  com `\` no Windows e falhavam o `npm run build` local (na CI Linux passa).
  Corrigidos nesta branch, mesmo bug já corrigido no `check-fonts.mjs`.

## 9 · Lista de pesquisas, construtor e pré-visualização (card 86ajbnkmd)

HU no próprio card (abaixo do pedido do CS). Telas a partir dos prints do
Smartleader atual, refeitas com componentes do DS mantendo posições e espaçamentos.

| Tela | O que tem | Componentes |
| --- | --- | --- |
| Lista (`/surveys`) | busca, filtros Tipo/Status/Período, Ordenação de pesquisas, Nova pesquisa; tabela com seleção, ordenação por coluna, menu da linha e paginação | `ModuleHeader`, `Input`, `Select`, `Popover` + `DatePicker`, `Button`, `Table` com as opções padrão (sem zebra) dentro de `ContentContainer`, `Tag`, `DropdownMenu`, `Pagination` `aligned-right` |
| Construtor (`/surveys/:id/settings`) | voltar, título + selo do tipo, Pré-visualizar · Testar pesquisa · Ativar pesquisa, Status/Cadência/Pulsos, abas Configurações · Questão (contador) · Participantes | `SurveyHeader` (espelho do `ModuleHeader`), `Tag`, `Tabs`, `EmptyState` |
| Pré-visualização | tela cheia sobre o construtor, faixa "Pré-visualização · as respostas não são registradas", Reiniciar e Sair (Esc e o X também saem); no palco, o modal de resposta do colaborador | `Modal size="full"` com um palco no corpo |
| Tela inteira (Psicossocial, Clima, Satisfação e Engajamento) | sensibilização (título, imagem opcional, descrição, Começar), uma questão por vez (selo da pesquisa, pergunta, opções, Voltar/Próximo, "Questão 01 / 03"), rodapé com anonimato e setas, conclusão "Obrigado por responder essa pesquisa" | `SurveyPlayer` no palco: `Badge`, `Button`, `Toggle`, `Textarea`, `EmptyState`; `ScaleOptions layout="compact"` (emoji, o mesmo seletor do Sentimentos) ou `RadioGroup` do DS `type="card"` vertical (alternativas em texto, um cartão por linha), "Comente" e resposta aberta com `Textarea` + `MinLengthCounter`, `ProgressBar` no rodapé |
| Modal de resposta (e-NPS, Pulse/Sentimentos e Preferência) | título da pesquisa, pergunta, escala (números ou emoji + rótulo), comentário, anonimato (selo "Pesquisa Anônima" ou chave "Enviar Anonimamente"), Cancelar e Enviar | `Modal` com `container` = palco (o overlay fica dentro da prévia), `Textarea`, `Toggle`, `Button`; escala local `ScaleOptions` |

A prévia desenha o **mesmo modal** que o colaborador abre (960px, como o
`ResearchModal` do ng-app), dentro do palco da tela cheia. Fechar o modal do colaborador (X,
Cancelar, Esc ou clique fora) sai da prévia, como o colaborador saindo da pesquisa.
Enviar troca o palco por "Pesquisa respondida com sucesso" (o aviso que o colaborador
recebe no legado), avisando que nada foi gravado, com "Responder de novo". Reiniciar
zera as respostas.

**Fonte das regras do modal de resposta**: o Smartleader atual, lido no GitHub em
07/10/2026 · `ng-app/components/research/research/user/components/ResearchPulse/components/ResearchModal/index.vue`
(tela e validação) e `api-smartleader/database/seeders/ResearchScaleSeeder.php`
(escalas padrão de cada tipo, com rótulos e emojis). A tela inteira é o
`ResearchPlayer` do mesmo diretório (`StartSlide`, `QuestionSlide`, `ConclusionSlide`,
`ContainerHeader`, `ContainerFooter`), usado pelos tipos 1, 3, 6 e 7 (Clima,
Engajamento, Psicossocial, Satisfação) · Sentimentos e e-NPS usam o modal. As perguntas
dos modelos estão em `api-smartleader/database/seeders/ResearchTemplateSeeder.php`. As
escalas que faltam já estão lá:
Clima (4 opções, sem emoji), Engajamento (5, sem emoji), Psicossocial e Satisfação
(5, com emoji), e-NPS (0 a 10, sem emoji).

Regras (em `rules/`):

- **Quem vê o botão Pré-visualizar** é quem edita a pesquisa (`canEditSurvey`). No
  protótipo, o Admin; o Gestor abre o construtor sem o botão. No produto decide a
  permissão de editar pesquisas do perfil, e o backend recusa a prévia de quem não pode.
- **"Pré-visualizar" x "Testar pesquisa"** (08/10/2026: o Victor clicava em Testar achando
  que era a prévia). Separados pela consequência: "Pré-visualizar" só mostra · botão
  secundário com olho, sozinho à esquerda de um divisor (o divisor separa; o Victor
  preferiu manter secundário em vez de terciário); "Testar pesquisa" envia a pessoas ·
  secundário com a proveta do legado, ao lado de "Ativar" (o Victor testou avião de papel
  e preferiu manter a proveta: o divisor já resolve a separação). Dica no hover dos dois dizendo o efeito. Testar pede confirmação
  (`TestSurveyModal`, copiado do `testResearch` do legado, com "testaram" corrigido
  pra "testarem"); ao confirmar, o legado põe a pesquisa em teste e abre a escolha de quem
  testa (`AddTestersModal`) · fora do protótipo, aqui vira um aviso (`Notification`)
  embaixo à direita. No legado, Testar é exclusivo do Plano PRO (fora dele, tooltip) ·
  não reproduzido.
- **Log de abertura** (`SURVEY_PREVIEW_EVENTS.opened`): quem e qual pesquisa vão no
  evento, o horário é carimbado por quem grava. Disparado no clique, não em efeito.
- **Filtros e ordenação da lista** (`filterSurveyList`, `sortSurveyList`): busca sem
  acento e sem caixa; Período pega a pesquisa cujo período cruza o intervalo (sem data
  de fim vale até sempre); sem ordenação escolhida, mais recente primeiro; Ordenação
  vazia vai pro fim nos dois sentidos.
- **Coluna Período**: com fim, "DD/MM/AAAA a DD/MM/AAAA"; sem fim, "A partir de
  DD/MM/AAAA". O legado escreve "à"; aqui é "a", como no relatório.
- **Enviar libera com uma opção escolhida em cada pergunta** (`canSubmitAnswers`,
  o `:disabled="!option_id"` do legado). O **comentário obrigatório** é configuração
  da pergunta (`flag_is_required_comment`) e só é cobrado no clique
  (`missingRequiredComments`), com "O campo comentário é obrigatório" no campo · o
  erro some ao escrever. No mock, o e-NPS cobra (a extração da Teknisa, §3, não tem
  resposta sem comentário) e o Pulse não.
- **Tela inteira, uma questão por vez** (`SurveyPlayer`, regras do `ResearchPlayer`):
  Próximo só libera com a opção escolhida e, se houver, o comentário obrigatório
  preenchido (`isAnswerComplete` · aqui o comentário TRAVA o botão, no modal é cobrado
  no clique); é o Próximo que grava a resposta. Voltar aparece a partir do 2º slide (a 1ª
  questão volta pra sensibilização). No rodapé: seta pra cima volta, seta pra baixo só
  avança por questão já gravada, seta dupla pula pra próxima sem resposta (ou a
  conclusão); as setas somem na sensibilização enquanto nada foi respondido, e o rodapé
  some na conclusão. "Fechar Pesquisa" sai da prévia. Na prévia a tela inteira ocupa o corpo de ponta a
  ponta e **sem o X do cabeçalho** do colaborador (`closable={false}`), porque a prévia
  já tem o X e o "Sair" logo acima (pedido do Victor, 07/10/2026). Na Psicossocial as opções
  vêm na ordem do print (Concordo Totalmente primeiro), o inverso da posição no seeder.
- **Três motores de resposta na tela inteira** (Satisfação): escala de sentimento com
  emoji, alternativas em texto (as duas com "Comente" opcional, rótulo padrão do legado) e
  **resposta aberta** (`kind: 'text'`, sem escala, campo sem rótulo nomeado pela pergunta).
- **Mínimo de caracteres** (`minCharacters`, a `min_characters` da conta no legado; 5
  no mock): texto escrito abaixo do mínimo trava o Próximo **mesmo em campo opcional**; o
  contador "N/M caracteres mínimos" só aparece em campo obrigatório, à direita embaixo,
  vermelho vazio, amarelo abaixo, verde ao atingir (`minLengthStatus`,
  `showsMinLengthCounter`). O `CharCounter` do DS conta pra máximo, por isso o contador
  é local. Na tela inteira o mínimo vale; no modal, não (o `ResearchModal` não aplica).
- **Barra de progresso** no rodapé, colada embaixo: questões respondidas sobre o total,
  só nas telas de questão (`ProgressBar` do DS, `size="sm"`).
- **Conclusão com check animado** (`SurveyCompletion` + `SuccessCheck`), nas duas
  telas de sucesso (modal e tela inteira): o check se forma (disco, contorno, traço) e,
  ao fechar, pulsa e solta halo e faíscas, como recompensa por terminar (pedido do
  Victor, 08/10/2026). Coreografia em `.nutshell/patterns/animations.md`. Substitui o
  `EmptyState`, cujo ícone é estático. Puramente visual · no port, a mesma tela.
- **Troca de tela animada** (`SurveyPlayer`, `ResearchSlide` do legado com animate.css e
  `mode="out-in"`): avançando, a tela sai subindo e esmaecendo e a próxima entra de baixo
  pra cima; voltando, o inverso. **200ms cada etapa** (pedido do Victor, 08/10/2026 · o
  legado usa 500ms + 1s). Vale pra sensibilização, questões e
  conclusão, e pra todos os caminhos (Começar, Próximo, Voltar, setas do rodapé). Cliques
  de navegação durante a troca são ignorados; com "reduzir movimento" a troca é
  imediata. Durações em `LEAVE_MS`/`ENTER_MS`, passadas inline pro CSS.
- **Anonimato** é da pesquisa: inteira anônima mostra o selo "Pesquisa Anônima" à
  esquerda dos botões; "colaborador escolhe" mostra a chave "Enviar Anonimamente"
  colada nos botões. Nunca os dois.

Decisões do Victor (07/10/2026):

- "Perfil do colaborador" no pedido do CS = a **perspectiva** do colaborador. O botão
  fica no construtor.
- A prévia mostra o **estado atual do construtor, mesmo sem salvar** · por isso é
  tela cheia sobre o construtor, e não uma rota própria.
- Prévia como **colaborador genérico**.
- **A pesquisa de hoje não tem lógica entre perguntas nem conteúdo que muda por
  respondente** · os cenários disso saíram da HU. Não simular essas coisas na prévia.

Ainda não feito:

- **Preferência no modal, escolha única**: opções só de texto, comentário opcional e
  "Enviar Anonimamente". Única como no legado (`flag_is_multiple: 0`, e o `ResearchModal`
  guarda uma opção só), apesar da pergunta no plural do print. As opções do print eram
  texto de teste · no mock, benefícios plausíveis.
- **Engajamento sem print**: conteúdo definido pelo Victor (08/10/2026) · sensibilização +
  3 alternativas sem emoji, de "Concordo Totalmente" a "Discordo Totalmente", com os
  rótulos intermediários da escala de Engajamento do seeder.
- **Satisfação: 2ª e 3ª questões são texto nosso**: o modelo de Satisfação do seeder vem
  sem questões e as do print são texto de teste ("Vejo fantasmas"). A 1ª é do banco de
  modelos.
- **Clima com 5 opções (com "Neutro")**, como no print · a escala padrão do Clima no
  seeder tem 4 (Discordo Totalmente, Discordo Parcialmente, Concordo Parcialmente,
  Concordo Totalmente, sem Neutro). A pesquisa do print foi configurada com outra
  escala; confirmar qual vale como padrão.
- Barra de progresso do rodapé da tela inteira (`a-progress` no legado) · não aparece
  nos prints (0% na 1ª questão), ficou de fora. Até
  lá, a prévia deles mostra "Visão do colaborador ainda não montada"
  (`respondentView: null` em `data/drafts.ts`).
- Conteúdo das abas do construtor · `EmptyState`. Cada pesquisa finge estar
  configurada (`data/drafts.ts`, com o total de questões do contador).
- Testar pesquisa, Ativar pesquisa, Ordenação de pesquisas e Nova pesquisa · visuais.
- Botão Pré-visualizar desabilitado sem perguntas (HU, cenário 8) · nenhuma pesquisa
  do mock está sem pergunta.

Armadilhas:

- **O cartão de filtros da lista não é o `ModuleHeader`**: o componente só tem a busca
  com ações à direita, e a tela põe os filtros colados na busca. Espelho do `.tabsCard`
  em `views/SurveyListView.module.css` · proposta em
  `.sml-ui-pending/2026-10-07-module-header-toolbar-slot.md`.
- **Alternativas usam o `RadioGroup` do DS** (Clima, Engajamento, 2ª da Satisfação ·
  pedido do Victor, 08/10/2026): `type="card"`, vertical, um cartão por linha na largura
  toda, com a bolinha do rádio à direita (o legado não tem bolinha) e 58px de altura (o
  respiro do cartão do DS; o legado tem 42px). Controlado com `value=""` enquanto nada foi
  escolhido. As caixas de emoji e número seguem no `ScaleOptions` (o cartão do DS põe o
  ícone numa caixinha de 32px à esquerda, com bolinha · não é o seletor do Sentimentos).
- **Um seletor de emoji só, em todas as pesquisas** (pedido do Victor, 08/10/2026, pra
  padronizar): o do Sentimentos (`layout="compact"`: caixas brancas com borda, emoji de
  50px e rótulo). **Todas as caixas de uma questão têm a mesma largura e altura** (a linha
  é dividida em partes iguais; rótulo longo quebra em duas linhas) · no legado elas
  crescem conforme o rótulo. No legado a tela inteira usa cartões cinza
  com emoji de 80px (Psicossocial, Satisfação) · aqui não, de propósito.
- **Palco de ponta a ponta com margem negativa**: o corpo do `Modal` tem 16px em cima e
  embaixo e 24px dos lados, sem prop pra tirar; o palco da tela inteira devolve esses
  tokens. Proposta de `bodyPadding="none"` em
  `.sml-ui-pending/2026-10-07-modal-body-padding-none.md`.
- **Logo do cabeçalho troca com o tema**: `logo-lg-black.svg` no claro,
  `smartleader-logo.svg` (texto branco) no escuro, via `[data-theme='dark']`.
- **Imagem da sensibilização** reaproveita `/images/trail-bemestar.jpg` (trilha de
  bem-estar da Universidade) · nenhum asset novo.
- **A escala não é do DS** (não existe escala de opções no pacote): `ScaleOptions`
  é um `radiogroup` local com tokens (setas, Home e End mudam a opção), com as medidas
  do legado (caixas crescendo pra ocupar a linha, 12px entre elas, 80px de altura
  mínima). Selecionada ganha fundo e borda da marca (o legado só troca a borda). O título e o
  "Enviar" desabilitado seguem o `Modal`/`Button` do DS, não o legado (título 20px
  regular e "Enviar" azul-claro no print).
- **Emojis animados fora do DS**: são os GIFs do legado
  (`ng-app/static/img/research/emojis/<nome>.gif`, 256px e 1,4 a 1,6 MB), trazidos com
  o ok do Victor e reduzidos com ffmpeg pra 100px (4 a 320 KB) em
  `public/assets/surveys/emojis/`, com o 1º quadro em PNG pra quem usa "reduzir
  movimento". `expressionless` já é parado no legado. Proposta de componente em
  `.sml-ui-pending/2026-10-07-animated-emoji.md`.
- O ícone de "Ordenação de pesquisas" é `switch-vertical-01` em `variant="duo"`: no
  `single` ele vira o `StretchVertical` do Lucide, que não são as setas ⇅ do legado.
- O menu da linha usa um `Button` terciário com `dots-vertical` como gatilho (o padrão
  do `DropdownMenu` é reticências na horizontal; o legado é vertical). O clique no menu
  para a propagação, senão o portal borbulha até a linha e abre a pesquisa.

## 10 · Plano de ação (card 86ajjn4zq)

Pedido da Atlântica: transferir o plano de quem saiu da empresa sem recriar e sem perder
o que já foi feito. O Victor ampliou em 13/10/2026: o plano ganha dono, o responsável
passa a ver o plano (hoje não vê se não for Líder ou Admin), o status deixa de depender do
primeiro check e tudo vira histórico.

### Como é hoje (lido em 13/10/2026 no `ng-app` e na `api-smartleader` via `gh`)

- Tela: `ng-app/components/research/research/admin/components/researchDetails/Tabs/ResultsTab/Tabs/ActionPlanTab/` (tabela + `ActionPlanModal` + `ActionPanTask`). API: `api-smartleader/app/Http/Controllers/Research/ActionPlan/ActionPlanController.php`, rotas em `routes/api_modules/research.php`.
- **Não existe criador.** O model `ActionPlan` não tem `created_by`; os `FormRequest` (`Get`, `Update`, `Delete`) só conferem `customer_id` · qualquer pessoa da conta edita e exclui qualquer plano pela API.
- Responsável = UMA pessoa (`action_plan_has_users`, a 1ª linha). Líder só escolhe a si mesmo e a própria hierarquia (`assignableUserIds`, respeitando `flag_leader_can_see_indirect_hierarchy`); Admin escolhe qualquer pessoa.
- E-mail ao criar (`ActionPlanCreatedMail`) e pendência (`countPending`) só saem se o responsável for **Líder ou Admin** · o colaborador escolhido como responsável não fica sabendo.
- Status calculado no `ActionPlansListResource::generateStatus`: concluído se todas as tarefas têm `done`; senão atrasado se passou do fim; senão "em andamento" só se já passou do início **e** alguma tarefa tem progresso; senão "a iniciar". `done` vira `true` com progresso 100 e **nunca volta a `false`** (desmarcar não reabre o plano).
- Atividade tem progresso 0..100 (slider) e o check é atalho pra 100. Exclusão é lógica (`SoftDeletes` em cascata). Clonar abre o modal preenchido com "(cópia)" e salva como novo.

### O que muda (decisões do Victor em 13 e 14/10/2026)

| Pergunta | Decisão | Onde |
| --- | --- | --- |
| Quem edita | **Só quem criou o plano** (Admin ou Líder), mais o responsável com a chave ligada (14/10). O Admin que não criou vê, transfere e exclui, mas não edita, não mexe no andamento nem nas configurações. Excluir: criador e Admin, em qualquer status (13/10). | `resolveActionPlanPermissions` |
| Responsável | Vê em **leitura** e atualiza o andamento (check e %). Com a chave "Responsável pode editar o plano" ligada pelo criador, edita pelo botão "Editar plano" do rodapé do modal · não transfere, não mexe nas configurações e não exclui. O andamento grava na hora, sem botão Salvar (14/10). | idem + `isEditAllowed` |
| Quem mais vê | **Admin vê todos** os planos da pesquisa, transfere o responsável e exclui qualquer um. Não existe troca de criador (13/10): com o criador desligado, ninguém mais edita (só o responsável com a chave); o Admin transfere, exclui ou duplica. Líder vê os que criou, os de que é responsável e, **em leitura**, os de que alguém da equipe dele é responsável (14/10 · `teamMemberIds` do viewer, mesma hierarquia da escolha de responsável; no produto, indireta só com a flag da conta). | `filterActionPlans` |
| Responsável sem perfil de gestão | Entra por **"Meus planos de ação"** (item Pesquisas do menu do colaborador) e pelo link do e-mail e da pendência. | `MyActionPlansView`, `myActionPlans` |
| Início e fim | **Data inicia, atividades concluem**: "Em andamento" na data de início sem depender de check; "Concluído" com todas em 100% (e volta se uma for desmarcada); "Atrasado" depois do fim com pendência. | `resolveActionPlanStatus` |
| Quem excluiu | Plano excluído sai da tabela; o **Admin liga "Planos excluídos"** no painel de filtros e a tabela passa a mostrar **só** os excluídos (13/10), que abrem em leitura com o histórico mostrando quem excluiu e quando. | `filterActionPlans` (`showDeleted`) |

Inferido no protótipo (validar no refinamento, estão na HU como inferências):

- As **configurações** (notificações e a chave do responsável) são só do criador (14/10) · o responsável e o Admin que não criou não as veem, nem no modo leitura nem editando (desligar os próprios lembretes anularia o propósito). Esconder a seção de quem só lê foi pedido do Victor em 13/10.
- **Transferir** = trocar só o responsável (criador e Admin). Sem troca de criador (Victor, 13/10): a chave "Responsável pode editar o plano" é do plano e vale pro novo responsável. O responsável segue a regra de hierarquia de hoje pro Líder.
- **Plano concluído** (todas em 100%) não se edita nem se transfere (Victor, 13/10); o andamento segue, e desmarcar reabre. Duplicar e excluir continuam.
- **Excluir**: criador e Admin, em qualquer status (Victor, 13/10: todo plano tem "Excluir" no kebab do Admin). O Líder que é só responsável não exclui, só quem criou (confirmado pelo Victor em 14/10).
- **Destaque na tabela**: plano aberto com responsável desligado (`needsNewResponsible`) ganha linha âmbar com barra laranja, selo laranja e link "Transferir" na célula. Concluído e excluído não destacam (Victor, 13/10), e a linha só destaca pra quem pode transferir · o Líder que só acompanha a equipe vê o selo, sem o destaque (14/10). CSS via `rowClassName`; proposta de `rowTone` no DS em `.sml-ui-pending/table-row-tone.md`.
- **Duplicar** zera o andamento das atividades e as datas; quem salva a cópia vira o criador; a 1ª linha do histórico diz de qual plano veio.
- Pessoa **desligada** some dos seletores, mas continua no histórico e no plano com o selo "Desligado(a)"; o modal avisa quem pode transferir.
- O **export** só leva os planos que quem exporta pode ver (o legado exportava todos).
- O e-mail e a pendência passam a valer para **qualquer** responsável, inclusive colaborador, e para o novo responsável numa transferência.

### Histórico

`ActionPlan.history` (uma linha por mudança, com `actorId` e `at` carimbados por quem grava). `diffActionPlan` compara o plano salvo com o formulário e devolve uma linha por campo mudado (nome, período, responsável, observações, notificações, chave, atividade criada/renomeada/excluída/andamento) mais `completed`/`reopened` quando o plano fecha ou reabre. Salvar sem mudar nada não gera linha. `progressChanges` faz o mesmo para o check/% do modo leitura (grava na hora, sem botão Salvar). `describeActionPlanChangeParts` devolve o texto de cada linha em pedaços, com `strong` no que importa (atividade, %, pessoas, datas, nome do plano · pedido do Victor em 13/10); a tela põe em negrito e `describeActionPlanChange` junta em texto puro pro export. No mesmo horário, o evento gravado por último aparece primeiro (o "Plano concluído" fica acima do check que o causou).

**No port:** o histórico tem que ser gravado **no servidor**, na mesma transação da mudança, nunca montado pela tela (a tela pode mentir o autor). A tabela nova seria algo como `action_plan_events (id, action_plan_id, actor_user_id, kind, payload jsonb, created_at)`; os nomes NÃO foram verificados, a API não tem nada parecido hoje. Guardar o **nome** da atividade no evento (não só o id): atividade excluída continua legível no histórico.

### O que se copia

| Pasta | No port |
| --- | --- |
| `rules/action-plan.ts`, `rules/action-plan-history.ts` | **copia** · permissões, status, validação, diff do histórico, filtros, ordenação, export |
| `types.ts` (bloco "Plano de ação") | **copia** |
| `data/action-plans.ts` | **descarta** (pessoas e planos fictícios; o "servidor" aplica as mesmas regras) |
| `components/action-plan/`, `views/MyActionPlansView.tsx` | **reescreve** |

São **26% das linhas fora do mock copiáveis** (`rules/` + bloco de `types.ts`, 681 de 2.609), contado com `wc -l` em 13/10/2026.

### Telas e rotas

| Rota | Tela |
| --- | --- |
| `/surveys/:surveyId/results/action-plan` | `ActionPlanPanel` dentro da aba de pasta Plano de ação |
| `/surveys/:surveyId/results/action-plan/:planId` | idem + modal do plano aberto (link do e-mail para Admin e Líder) |
| `/surveys/my-action-plans` | `MyActionPlansView` · planos de que a pessoa é responsável, de qualquer pesquisa |
| `/surveys/my-action-plans/:planId` | idem + modal aberto (link do e-mail para o colaborador) |
| `/surveys` com perfil Colaborador | redireciona para `/surveys/my-action-plans` |

O plano aberto **vem da URL** (o link precisa abrir o plano). Modo leitura x edição,
aba Plano/Histórico, filtros e página são estado de componente. O 4º segmento da rota
da pesquisa virou `:itemId` (relatório em Relatórios, plano em Plano de ação).

Perfis do protótipo (barra de dev): Admin = Mariana Lopes, Líder = Carlos Mendes,
Colaborador = Beto Rocha. Os cenários estão no cabeçalho de `data/action-plans.ts`.

### Telas · detalhes

- **Modal abre em leitura pra todo mundo**, com abas "Plano" e "Histórico" (`Tabs` `pill`, a variação de botão, pedido do Victor) e **sem kebab** (Victor, 13/10): editar = botão "Editar plano" no rodapé, ao lado de Fechar; transferir = link "Transferir" ao lado do nome do responsável; duplicar e excluir só na tabela. O "Editar plano" do kebab da tabela abre direto na edição (Salvar e Cancelar fecham o modal).
- Avisos no topo do modal só em dois casos (Victor, 13/10): plano concluído e responsável desligado. Os de papel (criador, Admin, responsável com ou sem edição) e o de excluído saíram por redundância. Avisos = `Alert` do DS no tamanho padrão (`floating`, card com borda) e ícone padrão da cor · o `full-width` é faixa de página e não serve dentro de modal (correção do Victor em 13/10).
- Modo leitura: seções (resumo, andamento, atividades, observações, configurações) separadas por divisor (pedido do Victor em 13/10). "Observações" some, com o divisor, quando o plano não tem nenhuma (14/10). É um `<hr>` local com `--sl-border-secondary`, porque o `ContentDivider` do DS pinta a linha com token de fundo e some · `.sml-ui-pending/content-divider-line-token.md`.
- **Só do protótipo, não portar, e só no modo dev** (`useDevMode`, `import.meta.env.DEV`): a lista de pesquisas (`/surveys`) abre com as e-NPS ativas no topo (`prototypeSurveyListOrder` em `data/drafts.ts`) e a linha que não está em construção abre Resultados > Plano de ação, com "Ver planos de ação" no menu. Fora do modo dev a lista segue o fluxo do #94/#96: `DEFAULT_SURVEY_LIST_SORT` e a linha abre a pesquisa (revisão do Bruno no #102, 21/10). As e-NPS ativas continuam listadas nos dois modos.
- Tabela: o criador vai na 2ª linha da célula do plano ("Criado por:"), como o "Tipo:" da lista de pesquisas · a coluna a mais estourava o card a 1440px.
- **Larguras** (revisão do Bruno no #102, 21/10): as duas tabelas cabem a 1200px sem rolar. Sem larguras fixas: só a coluna Plano cresce e quebra linha, as outras ficam no tamanho do conteúdo, com `dense` do DS nas curtas. Na tabela da pesquisa, Data de início e Data de entrega viraram a coluna **Prazo** (`formatActionPlanPeriod`: "09/09 a 09/10/2026", ordena pela entrega), e o selo "Desligado(a)" e o "Transferir" foram pra 2ª linha da célula do responsável. Em Meus planos, a barra de progresso tem no mínimo 160px.
- Lacunas do DS registradas na revisão: `Slider` (`.sml-ui-pending/slider.md`, o andamento é `range` nativo) e `ActivityTimeline` genérico (`.sml-ui-pending/activity-timeline.md`, junto com o histórico das indicações do #98).
- O DS não tem Slider: o andamento é `<input type="range">` nativo com `accent-color` da marca, passo de 10% (o teclado gera no máximo 10 linhas no histórico) e grava ao soltar.
- Tabela: ações da linha num **kebab** (`DropdownMenu` com gatilho `dots-vertical`, como a lista de pesquisas): "Acompanhar plano" sempre primeiro (abre o modal em leitura, igual ao clique na linha) e Editar, Transferir, Duplicar e Excluir conforme a permissão (`rowActionItems`) · os ícones soltos saíram (Victor, 13/10).
- Sair da edição (X, Cancelar) ou do "Novo plano" com mudança pendente abre `DiscardChangesModal` ("Descartar as alterações?" / "Descartar o novo plano?"). Quem decide é `isActionPlanDraftDirty` (compara o formulário com o ponto de partida). No modo leitura não há aviso: o andamento grava na hora (Victor, 13/10).
- Status = `Badge` `pill-color` do DS (não o `Tag`, cujo cinza é o chip branco com borda): A iniciar cinza, Em andamento brand, Atrasado warning, Concluído success, Excluído error (`ActionPlanStatusBadge`). Na lista de pesquisas a coluna Status também virou `Badge` (`STATUS_BADGES`: Em construção cinza, Ativa success); o cabeçalho da pesquisa segue com `Tag` (`STATUS_TAGS`), fiel ao legado. Cores pedidas pelo Victor em 13/10.
- Aviso de confirmação = `Notification` do DS em portal, fixo no canto (z-index 900: acima dos modais, abaixo dos popovers portados em 1000). O módulo não tinha toast.
- **Filtros da tabela da pesquisa num painel lateral** (Victor, 19/10): a barra tem só a busca, à esquerda, e o botão "Filtros" ao lado, com o número de filtros ativos (`countActiveActionPlanFilters`). O botão abre o `Sheet` do DS pela esquerda, altura toda (`ActionPlanFiltersSheet`), na **estrutura e no comportamento do Smart Filter** do Smartleader, com componentes do DS e sem a faixa azul ao lado do título: categorias à esquerda (Responsável, Criadores, Status e Planos excluídos, este só pro Admin; ligado, Status sai), a aberta em azul, e as opções dela à direita (nas de pessoa, busca + uma linha por pessoa com foto, nome e cargo). Tudo mexe num rascunho: "Salvar" aplica e fecha, "Limpar filtros" (link à esquerda do rodapé) desmarca tudo, fechar descarta. O painel tem 720px por **exceção local à invariante 12** (o `Sheet` para em 560px), autorizada pelo Victor em 19/10 e registrada em `.sml-ui-pending/2026-10-19-sheet-size-xl.md` · no port, usar o tamanho do DS que existir. Todas as colunas ordenam. Em Meus planos de ação os filtros seguem na barra (`QuestionFilter`: Pesquisa, Criado por, Status) + ordenação nas colunas, e sem coluna escolhida o que pede ação vem antes (`sortMyActionPlansDefault`). Regras em `filterActionPlans` (recebe `today`), `filterMyActionPlans`, `sortActionPlans`.
- Ícone de transferir = `user-right-01` em `variant="duo"` · no `single` vira um bonequinho sem seta.
- Com o responsável desligado, o link "Transferir" ao lado do nome some · o atalho fica só no aviso do topo (Victor, 13/10).
- "Meus planos de ação": a coluna Atividades é a `ProgressBar` do DS com as atividades concluídas sobre o total, com a contagem "1 de 4" ao lado (Victor, 14/10). É a conta por atividade concluída; a barra "Andamento do plano" do modal é a média dos %.
- Campo de responsável (formulário e "Transferir plano"): `Select` do DS com a foto da pessoa nas opções (`icon`) e também no campo depois de escolhida (`iconLeading` com o mesmo `PersonAvatar`) · pedido do Victor em 14/10.
