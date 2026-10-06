# Pesquisas · tela da pesquisa e relatório "Resultados com comentários" · o que este protótipo decidiu

Documento de handoff. Existe para que quem implementar de verdade não precise
deduzir regra lendo JSX.

Card: [Relatório de pesquisa e-NPS traga pelo menos a nota vinculada ao comentário](https://app.clickup.com/t/86ajjk90g) (cliente Teknisa).

## 1 · O que se copia e o que se reescreve

| Pasta | Natureza | No port |
| --- | --- | --- |
| `rules/` | TS puro · acesso, montagem das linhas, filtro, colunas do export, formatos, eventos | **copia** |
| `types.ts` | contratos de dados | **copia** |
| `lib/xlsx.ts` | gerador de `.xlsx` sem dependência | copia **se** o export ficar no cliente |
| `data/` | store mock (pesquisas, respostas fictícias, escopo e recusa) e telemetria mock | **descarta** |
| `views/`, `components/`, `index.tsx`, `paths.ts` | React e rotas | **reescreve** |

São **21% das linhas fora do mock copiáveis** (`rules/` + `types.ts`, 384 de 1.865),
**37%** se o export continuar no cliente. Contado com `wc -l` em 06/10/2026,
excluindo `data/`. O resto é tela, e duas cascas existem só por falta de slot no DS:
o cabeçalho da pesquisa (`ModuleHeader`) e o do card do relatório (`TableCardHeader`) · §8.

## 2 · Telas e rotas

| Rota | Tela |
| --- | --- |
| `/surveys/:surveyId/results/:tab` | `SurveyDetailView` · cabeçalho da pesquisa + abas de pasta de Resultados |
| `/surveys/:surveyId/:section` | `SurveyDetailView` · Questões, Participantes, Configurações (aviso de não migrado) |
| `/surveys/:surveyId/results/reports/:reportId` | `SurveyDetailView` · relatório aberto **dentro** da aba Relatórios (hoje só `enps-comments`) |
| `/surveys`, `/surveys/:surveyId` e caminho inválido | redireciona pra `results/reports` (não existe lista de pesquisas no Nutshell) |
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
| Decisão de acesso, no GET **e** no export (`resolveCommentsReportAccess`) | Montar o XLSX (`buildCommentsExportRows` + `lib/xlsx.ts`) |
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

- Lista de pesquisas · "Voltar para a lista de Pesquisas" leva a `/surveys`, que
  hoje reabre a pesquisa padrão.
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
  `components/SurveyHero.module.css` (mesmos tokens e medidas). O componente não tem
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
  fora da main). Quando as duas chegarem, consolidar numa cópia compartilhada.
- `scripts/check-assets.mjs` e `scripts/check-asset-refs.mjs` comparavam caminho
  com `\` no Windows e falhavam o `npm run build` local (na CI Linux passa).
  Corrigidos nesta branch, mesmo bug já corrigido no `check-fonts.mjs`.
