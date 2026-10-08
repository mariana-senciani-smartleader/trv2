# Turnover · dashboard de Equipe > Turnover com números fixos nos gráficos · o que este protótipo decidiu

Documento de handoff para quem implementa. Diz o que copiar, o que reescrever e o
que o protótipo não resolve. Não repete o código.

Cards: [Apresentação fixa dos dados do gráfico "Comparativo de status dos colaboradores no período"](https://app.clickup.com/t/86afa8v7n) (CS · Teknisa)

## 1 · O que copia e o que reescreve

| Pasta | Destino |
| --- | --- |
| `rules/` | copia · TS puro, zero React |
| `types.ts` | copia |
| `data/` | descarta · mock que imita os endpoints do legado |
| `views/`, `components/`, `index.tsx` | reescreve |

São **30% das linhas fora do mock copiáveis** (`rules/` + `types.ts`, 435 de
1.450). Contado com `wc -l` em 08/10/2026, excluindo `data/`.

O que não está aqui e é o mais importante da entrega: **os números fixos nas
barras são do DS**, não deste módulo. Vivem em `BarChart` do `@smartleader/ui`
(`showValues`, ver §8). O Turnover só liga a prop.

## 2 · Telas e rotas

| Rota | Tela |
| --- | --- |
| `/team/turnover` | dashboard inteiro · item de menu Equipe > Turnover (perfil Admin) |

Período, agrupamento, "Ver por", ano de início, lista (Inativos/Ativos), busca,
ordenação e página são **estado do componente**, não URL. O legado guardava o
filtro em `localStorage` (`sml-employee-turnover-filter`); o protótipo não guarda.

Quatro blocos, na ordem do legado: Contagem total no período e Comparativo de
status (lado a lado), Inativações por tipo, Tabela de usuários.

## 3 · Mapa para a API

**Não verificado contra o backend.** Os nomes de endpoint e de campo vêm do
front legado (`ng-app/components/employee/turnover/`), lido em 08/10/2026. Por
isso não existe `rules/api-contract.ts` · ele nasce quando alguém ler o
`api-smartleader`.

| Protótipo (`types.ts`) | Legado | Status |
| --- | --- | --- |
| `TotalCounting` | `POST turnover/total-counting-graph` → `active`, `entries`, `exits`, `turnover_rate` | a verificar |
| `StatusComparison` | `POST turnover/comparition-graph` (`grouping_type`, `period_group_by`, `startYear`) → `labels`, `active`, `entries`, `exits` | a verificar |
| `InactivationsByReason` | `POST turnover/reasons-graph` → `reasons_labels`, `total_dismissals_by_reason_period`, `dismissal_percentages`, `total_inactive_period`, `total_inactive_company_wide` | a verificar |
| `TurnoverEmployee` (inativos) | `POST users/setup/inactive-users-smartfilter` | a verificar |
| `TurnoverEmployee` (ativos) | `POST turnover/list-actives` (`subsidiary_name`, `boards_name`...) | a verificar |
| `TurnoverReasonId` | `turnover-reasons.mixin.js` (1 a 10) | lido |

Achados no legado que importam para o port:

- **O legado transforma 0 em `null`** no comparativo (`transformData`), e por
  isso a barra zerada some. A HU pede o contrário: 0 é linha fina com "0", e só
  período sem dado é `null`. O backend precisa devolver `null` (ou não devolver)
  para mês que ainda não começou, e `0` para mês sem movimento.
- **A linha "Média" nunca é desenhada.** O comparativo declara a série
  `turnover_rate` em Tempo de casa e Faixa etária, mas `this.dataChart` é
  remontado sem esse campo. O protótipo não traz a linha.
- Rótulos das faixas de Tempo de casa e Faixa etária vêm do servidor (traduzidos
  no front). Os do mock são inventados.

## 4 · Quem é o dono da conta

| Servidor | Tela |
| --- | --- |
| Somar entradas e saídas do período, por mês, ano ou faixa | Mostrar `null` como "sem dado" e 0 como linha |
| Contar ativos no fim do período | Escolher anos do "Ano de início" (`startYearOptions`) |
| Taxa de turnover (`turnover_rate`) | Contagem e % por motivo (`reasonShares`) |
| Recorte do Filtro Smart (hierarquia, áreas...) | Busca, ordenação e paginação da tabela (protótipo) |

A taxa usa a fórmula de `rules/rate.ts` (a mesma do popover do legado). Se a
tela passar a calcular, tem que usar essa função, para o número bater com o
servidor.

## 5 · As regras que não estão óbvias na tela

1. **0 não é "sem dado".** Mês ou ano com movimento zero mostra a linha fina com
   "0". Mês que ainda não começou (no ano corrente) não mostra barra, número nem
   tooltip (`hasPeriodStarted`). Vale para o "Ver por: Ano" também: ano sem
   histórico fica vazio.
2. **Número que não cabe na barra.** Primeiro o número inteiro; se não couber, o
   abreviado ("1,2 mi"); se nem ele couber, o número fica na vertical. Em PT-BR o
   abreviado de milhar ("1,2 mil") é **mais largo** que "1.240", então na prática
   a abreviação só entra em milhões. A HU (passo 6, cenário 6) diz "1.240 vira
   1,2 mil" e precisa ser ajustada.
3. **A escala ganha folga no topo** quando os números estão ligados, para o
   rótulo da maior barra não ser cortado.
4. **Contagem total é uma série com três categorias**, como no legado: Ativos,
   Entradas e Saídas são colunas separadas, cada uma com a sua cor
   (`BarChartSeries.colors`), o hover realça só a coluna sob o mouse e o tooltip
   mostra o número sem "%" (com uma série só, a % seria sempre 100%).
   Em "Inativações por tipo" o hover realça a linha inteira e o tooltip segue o
   legado: título "Sem motivo (20)" e a linha "Inativações (%) 95,24%". Motivo
   zerado é um traço azul com "0,00%" (também no tooltip), o mesmo papel do 0
   no comparativo.
5. **Período invertido não existe.** Trocar "De" para depois de "Até" arrasta o
   "Até" junto, e vice-versa (`withStartMonth`, `withEndMonth`).
6. **"Ano de início" acompanha o ano do filtro.** São os 5 anos anteriores;
   trocar o ano do filtro para um em que a escolha some volta ao padrão (`resolveStartYear`).
7. **Motivos zerados aparecem.** "Inativações por tipo" lista os 10 motivos,
   sempre na mesma ordem, como o legado.
8. **O número no "Filtro Smart"** conta só o que foge do padrão: ano diferente do
   corrente, mês inicial diferente de janeiro, mês final diferente de dezembro
   (`countActiveFilters`, mesma conta do legado para o período).

## 6 · Permissão por perfil

| Ação | Admin | Líder | Colaborador |
| --- | --- | --- | --- |
| Abrir o dashboard | sim | só com `leader_can_view_turnover` | não |
| Exportar relatório | sim | sim (se abre o dashboard) | não |
| Importar relatório | sim | não | não |
| Reativar / inativar pela seta da tabela | conforme permissões do perfil | `flag_leader_remove_employee` | não |

O protótipo tem duas camadas: o menu só mostra Turnover para Admin, e a rota
redireciona para `/home` quem não passa em `canViewTurnover`. O port precisa da
terceira (o backend recusando os quatro endpoints pela mesma regra).

## 7 · O que o protótipo NÃO resolve

- **Filtro Smart só tem período.** Hierarquia, equipe, líderes, cargos, áreas,
  unidades, regionais, diretorias, células e turnos são do Filtro Smart da
  Equipe, que o Nutshell ainda não tem.
- **A seta da tabela não abre nada.** No legado ela abre a gaveta de reativação
  (inativos) ou de inativação (ativos), regras de `canInactivateTarget` inclusas.
- **"Ações" não exporta nem importa.** Os itens estão no menu, sem ação.
- O chip de período não é clicável (no legado abre o filtro).

## 8 · Armadilha de ambiente

**O `BarChart` com `showValues` ainda não está publicado.** A mudança vive no
branch `feat/grafico-comparativo-status-colaboradores` do `sml-ui` (worktree local em
`C:\Projetos-SML\sml-ui-barchart`, sem push), com changeset `minor`. No worktree
do Nutshell o `dist` do pacote foi sobrescrito por esse build (versão continua
0.27.2, então o `check:sml-ui` passa). Um `npm install` cru desfaz o override e o
Turnover quebra no `tsc` (`showValues` não existe) e perde os números.

Antes de mergear este módulo: publicar o `sml-ui` com o `BarChart` novo e
subir o range de `@smartleader/ui` no `package.json`.
