---
title: Metas · importação em massa
updated: 2026-08-23
author: claude
tags: [modules, metas, importacao, upload, a11y]
related: [../patterns/modal.md, ../conventions/accessibility.md, ../conventions/sml-ui-sync.md]
---

# Metas · inserir metas em massa

ClickUp `86ahp4g7b` (matriz) + `86aj6rkfz` (design). Cliente Atlântica.

Hoje a carga de metas é serviço manual: o cliente manda planilha, a SML executa,
5 dias úteis, e template errado reinicia o ciclo. A v1 dá autonomia pra
**Administrador criar** metas em massa a partir de planilha. Edição em massa
virou HU futura · a expectativa original do cliente ("editar e inserir") é
atendida pela metade, e isso está decidido no card.

## Escopo do que existe em código

`src/modules/shared/goals/` · **starter point**, não a tela de Metas migrada.
Existe pra acionar e demonstrar o fluxo de importação com o PO.

Reproduzido: abas de 1º nível (Metas/Plano de metas/OKRs), de 2º nível
(Lista/Ciclos/Pendências), o header de ações da Lista (busca + Filtro Smart +
Gerenciar + Exportar + Nova Meta) **e a lista de metas em cards** (ver seção
"Lista de metas"). O item novo do menu Gerenciar e a importação são o que tem
comportamento real; o resto do header e os controles da lista são inertes.

As abas derivam da URL e navegam (invariante 16), com os mesmos paths do #80:
`/goals/list`, `/goals/cycles`, `/goals/pending`, `/goals/plan` e `/goals/okrs`
(`data/tabs.ts`). O módulo é montado em `/goals/*` e resolve as sub-rotas dentro
dele; só a Lista tem tela, as demais mostram um EmptyState até os PRs donos
entrarem (#80 Plano de metas, #22 OKRs, que registra `/goals/okrs/*` no App.tsx e
vence o splat).

Visibilidade por perfil: importação, relatório e a categoria "Metas em massa" só
aparecem para `admin`. O `superadmin` do Nutshell é a operação interna da
Smartleader, com shell próprio (`SuperAdminShell`), e não abre o módulo de Metas,
então não entra na regra.

O seletor "Estados de falha" (ferramenta de handoff que força cada falha) só
aparece no modo dev (`useDevMode().isDevMode`) e mora no header do modal, sem
camada própria.

## Ponto de entrada

Menu do botão **Gerenciar**, item "Inserir metas em massa", **logo abaixo de
"Planos de ação"**. Só renderiza pra perfil `admin` · os DoDs dizem que os
demais "não visualizam", então é **ocultar, não desabilitar** (item desabilitado
ainda revela que a funcionalidade existe). Esconder no front **não substitui** o
bloqueio no backend.

O menu usa o `DropdownMenu` do `@smartleader/ui`, que já entrega setas, Home/End,
Esc, `role="menu"`/`menuitem`, roving tabindex e portal. **Não escrever menu à
mão** · o comentário do PR #53 dizendo que o DS não expõe Dropdown está
desatualizado.

## Regras de produto que a tela precisa comunicar

1. **Importação é parcial e não tem desfazer.** Linhas válidas entram mesmo com
   linhas inválidas no arquivo. Corrigir depois é meta por meta, na tela.
2. **"Já existe" não é erro.** Contador, agrupamento e tom neutros, com texto
   dizendo que a linha foi ignorada de propósito. Se ficar igual a erro, a pessoa
   tenta "corrigir" meta que está certa.
3. **Uma causa invalida dezenas de linhas.** Peso de um responsável que não soma
   100% derruba todas as metas dele. Daí o detalhamento **agrupado por motivo e
   colapsado**: no cenário "nada criado" o mock gera 181 linhas num grupo só, e é
   isso que lista plana tornaria ilegível.
4. **A soma dos pesos considera só o arquivo.** Complementar metas de quem já tem
   metas no sistema exige incluir todas as metas da pessoa na planilha. É
   contraintuitivo justamente no caso da Atlântica (demandas picadas) · avisado
   no modal, antes do envio, não só no relatório de erro.
5. **ID/ID_PAI são referências locais da planilha.** No v1 a meta pai precisa
   estar no mesmo arquivo. Não aparece na tela · é a fonte de erro mais provável,
   então também está no aviso.
6. **Destino em evidência.** A carga grava na lista de onde o modal abriu, e a
   pessoa nunca escolhe esse destino. Abrir na lista errada gera dezenas de metas
   pra apagar à mão, e não há desfazer.

## Template

`public/templates/Template_Metas_SmartLeader.xlsx` (arquivo do card, renomeado de
`..._v2.xlsx` em 26/10/2026). A linha 1 traz a orientação de preenchimento de
cada coluna, conferida com a validação real do backend (`GoalController@addGoal`).
A aba **Lista** saiu em 26/10/2026: nada na aba Metas dependia dela (as listas
suspensas têm as opções inline) e ela era o de-para nome → id da carga manual,
com ids de emblema e de listas de uma empresa específica. Quem resolve nome →
registro na importação é o backend. Aba
**Metas** com header na **linha 2** e 42 colunas (`ID`, `ID_PAI`, `Emblema`,
`Objetivo`, `Responsável`, `Tipo Meta`, `BSC`, ..., `Peso`, `Melhor-se`,
`Range Min/Max`, interpolação, `JAN`..`DEZ`). Primeira linha de dados é a **3** · os números de linha do relatório
seguem isso.

## Lista de metas (reproducao da tela atual)

`GoalsList` + `GoalCard` reproduzem a tela de Metas > Lista: cards de indicadores
(Quantidade de Metas / alcancadas / Resultado / Diferenca), filtrar por
responsaveis + ordenar, selecao em massa, cabecalho por mes (Jan..Dez) e o card
de meta com anel de progresso no mes de acompanhamento + barra de metricas no
rodape (responsaveis, unidade, direcao, peso, ciclo, range min/max, aceite,
entrega, resultado anual). Grade compartilhada via `--goal-grid` (CSS var no
container) pra os meses alinharem entre cabecalho e cards.

As metas criadas pela importacao em massa entram como cards no topo: o
`BulkImportModal` chama `onImported(summary)` uma vez por importacao (guard por
`importId` num ref, pra reabrir o resultado nao duplicar), e `GoalsListView`
faz `buildImportedGoals(created, importId)` e prepende. O `import_id` viaja no
card, pensado pra Fase 2. A acao primaria do resultado vira "Ver metas na lista"
quando ha metas criadas (senao "Concluir").

Icones da barra de metricas sao a leitura mais proxima do print com o set do DS
(Lucide) · designer confirma os exatos se algum divergir.

## Cinco estados do modal

`padrão` → `arquivo selecionado` → `processando` → `resultado` | `falha`.

Processando bloqueia fechar: `dismissible={false}`, `closeButton={false}` e
rodapé sem ações. Falha de envio/processamento é estado **separado** de erro por
linha: em `interrupted` o texto diz que as metas já criadas permanecem e que
reenviar o mesmo arquivo é seguro (volta como "já existe", não duplica).

Como demonstrar tudo sem UI de debug: o mock **rota o cenário por tentativa**
(parcial → tudo criado → nada criado → interrompido), e "Enviar outro arquivo"
caminha entre eles. Arquivo ilegível dispara de verdade, pela validação de
extensão (escolher um `.pdf`).

## Acessibilidade · o que foi preciso resolver

- **`FileUpload` do DS deixa o `<input type="file">` com `tabIndex={-1}` e
  `aria-hidden="true"`** · quem recebe foco é a dropzone (`role="button"`,
  Enter/Espaço). Funciona por teclado, mas deixa a dropzone como único caminho.
  `ImportFileField` **soma** um `<label>` envolvendo um input real e focável.
  Componente próprio, só tokens, sem override do pacote.
- **Foco inicial precisa de `setTimeout`, não `requestAnimationFrame`** · quem
  abre o modal é um item do DropdownMenu, e o gerenciador de foco do menu devolve
  o foco ao trigger **depois** do efeito do modal. E rAF não dispara em aba
  oculta, o que também impede testar.
- **Foco de volta ao "Gerenciar" é explícito.** A armadilha do `Modal` restaura o
  elemento ativo na abertura, mas ali o ativo era o item do menu, que desmonta ·
  com o nó fora do documento a restauração não acontece.
- **Uma região `aria-live` só.** O `Alert` do DS já é região live: onde há Alert,
  a região do modal fica calada, senão o leitor fala duas vezes. Progresso
  determinado se anuncia sozinho via `role="progressbar"`.
- **Situação por linha em palavra** (`erro` / `já existe`), não só por cor.

## Contraste · dois achados do DS no tema escuro

Auditoria de contraste de todo texto do modal, nos dois temas, apontou dois
problemas **do pacote**, não do módulo:

- `Badge` `pill-color`: texto no tom 700 sobre fundo no tom 100 dá **2.27:1** no
  escuro (mínimo 4.5 pra 12px). Nem o tom 500 salva (4.03). Por isso a contagem
  de linhas do grupo é **texto neutro**, não Badge.
- `Button variant="primary"`: branco sobre `--sl-brand-600` dá **3.17:1** no
  escuro. Afeta todo botão primário do produto.

Registrados em `.sml-ui-pending/2026-08-23-badge-contraste-dark.md`. Nada foi
restilizado localmente (invariante 12).

Resolvido no `@smartleader/ui` 0.27: o variant `compact` do `FileUploadItem`
mostrava `100%` num arquivo apenas escolhido (fallback do percentual pra 100 no
status `complete`). O percentual virou opcional e o pendente local foi apagado.

## Reaproveitamento do PR #53

Layout herdado do `ImportIndicacoesModal` (branch `feat/carga_de_indicacoes`,
**não mergeada**): moldura do `Modal` com título e largura por etapa, rodapé
custom via `actions`, `FileUpload` com validação de extensão feita no consumidor,
máquina de estados com cleanup de timer, cards de contador com featured icon
composto localmente.

Como aquele PR não está na `main`, **não deu pra extrair util compartilhado** e
fazer o modal antigo consumir · `downloadText` está duplicado de propósito. Ao
mergear o #53, vale extrair.

## Exportar · Relatório de importação de metas (v2)

O botão **Exportar** da Lista abre um `DropdownMenu` (`components/ExportMenu.tsx`)
com as opções da tela real, na ordem de lá: PDF, Relatório Analítico, Relatório
Simplificado, Modelo de importação, Relatório Consolidado, Relatório de Aceite de
Metas, Relatório de Log de Metas. Todas **inertes** (clicar só fecha o menu), mas
NÃO `disabled`: todos os itens do Exportar têm o mesmo ícone (`file-06`) e a mesma
cor, e o relatório novo não se destaca. Item `disabled` do DS usa
`--sl-text-disabled`, que o Nutshell não carrega (só existe no `tokens.css` do
pacote, não no `legacy-tokens.css`) · registrado em `.sml-ui-pending/`. Analítico e Simplificado levam o ícone de ajuste à direita
(colunas configuráveis na produção) · o item do DS não tem slot trailing, então o
ícone vai dentro do rótulo.

Depois de um separador, só pra Administrador: **Relatório de importação de metas**, que
abre `ImportReportModal` · a mesma UI da aba Gerenciamento → Relatórios da v1
(`feat/inserir_metas_em_massa`): filtro por status e período, tabela de cargas e
kebab por linha (Ver metas na lista, Ver resultado, Baixar relatório de erros).
Colunas curtas com `dense` pra caber nos 1200px do modal sem rolagem.

O histórico (`BulkImportModal/importRecords.ts`) começa com 3 cargas de exemplo,
cujas metas já entram na Lista, e recebe cada carga concluída no modal · com ou
sem meta criada. Os lotes do Smart Filter derivam desse histórico. Não há linha
"Processando": nesta versão a carga roda no modal e só avisa ao concluir.
"Ver metas na lista" fecha o relatório e aplica o filtro do lote.

A Lista pagina de 20 em 20 e tem os ajustes de desempenho da v1 (memo nos cards,
anel vazio em CSS, busca diferida), porque as cargas de exemplo somam ~380 metas.

## Smart Filter · drawer lateral (Fase 2)

`SmartFilterSheet` usa o `Sheet` do DS (`side="left"` + backdrop escuro), NÃO um
modal central · é o padrao do DS pra Smart Filter (o print do design mostra
drawer da esquerda). Layout de duas colunas: categorias a esquerda (contador nas
de escolha múltipla, ponto nas de escolha única fora do padrão), valores a
direita (rádio pra escolha única; "Selecionar tudo" + checkboxes pra múltipla;
busca acima de 12 opções), rodapé "Limpar Filtro / N filtros / Salvar".

**As opções são as do filtro de Metas em produção** (ng-app `stage`,
`components/goal/modals/SmartFilterModal.vue`, alimentado por
`Goal/GoalFiltersController.php` no api-smartleader) · só as opções, o layout é o
do DS 4. Categorias em `FILTER_CATEGORIES` (`components/smartFilter.ts`):

| Categoria | Escolha | Opções | Quem vê |
|---|---|---|---|
| Início / Término | única | Janeiro..Dezembro (padrão Jan / Dez) | todos |
| Ano fiscal | única | 2024..2027 (padrão 2026) | todos |
| Agrupar por | única | Nenhum, Objetivo estratégico, Perspectiva BSC, Responsável | todos |
| Filtrar por | única | Todas, Organizacionais, Individuais, Estratégicas, Em Atraso, Pontuais, Cronogramas, Favoritas, Alcançadas, Não Apuradas | todos |
| Regionais, Unidades, Diretorias, Áreas, Cargos, Níveis de Cargos, Líderes | múltipla | **mock** (cenário Atlântica) · em produção vêm da base do cliente | admin + líder |
| Equipe | única | Todos, Coliderados, Equipe Direta, Equipe Indireta | admin |
| Nível de Confiança | múltipla | Alta, Média, Baixa, Sem Confiança | admin + líder |
| Aceite | única | Todos, Pendente de assinatura, Rejeitado, Aprovado | todos (em produção só com `request_goal_acceptance_with_signature`) |
| Metas em massa | múltipla | lotes importados na sessão ("data · arquivo · N metas") | admin |

**Só "Metas em massa" recorta os cards.** As metas mock não têm regional,
unidade, cargo etc., então as demais categorias ficam aplicadas sem mudar a
lista. A Lista registra cada lote quando o modal avisa a importação (o modal
passa o nome do arquivo); a chave do lote é o `importId` carimbado no card.

**O filtro mora na URL** · um parâmetro por categoria, em inglês, só o que
difere do padrão (`/goals?year=2025&subsidiary=<slug>&batch=<id>`). Cada valor
aplicado vira `Tag` removível acima da lista, com "Limpar filtros".

Reset do rascunho na abertura via padrao "adjusting state on prop change"
(setState no render, nao em effect · invariante #10).

## Controles da lista fora do SML-UI (reproduzidos do print)

"Filtrar por Responsáveis" (círculo cinza + `user-edit`), "Ordenar" (Select +
botao A-Z · glifo `arrow-down-a-z` por SVG inline, porque o set do DS nao tem
esse icone), sub-abas decorativas (Minhas Metas / Metas da Equipe [ativa] /
Coliderados / Indiretos) e "Selecionar todas" com fundo cinza. Gerenciar usa
`sliders-02`. Icones do rodape do card sao a leitura mais proxima do print com o
set do DS · balança = `scales-02`, ciclo em azul, range num pill, aceite com
`pencil-line`.

## Fase 2 · fora do código

Filtro "Metas Importadas" no Smart Filter (`import_id IS NOT NULL`, só
Administrador). A subtask de design não cobre isso · é interface nova, sem
desenho, e o `ImportSummary.importId` já existe pensando nela.
