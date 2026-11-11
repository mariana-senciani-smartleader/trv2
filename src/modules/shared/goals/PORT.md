# Plano de Metas · o que este protótipo decidiu

Documento de handoff. Existe para que quem implementar de verdade **não precise
deduzir regra lendo JSX** · deduzir é onde o retrabalho erra, e o erro é
silencioso.

Cards: [86ak6ehbg](https://app.clickup.com/t/86ak6ehbg) (encerrar meta) e
[86ak6tjyf](https://app.clickup.com/t/86ak6tjyf) (evidência obrigatória).

---

## 1 · O que se copia e o que se reescreve

| Pasta | Natureza | No port |
| --- | --- | --- |
| `rules/` | TS puro · decisões e cálculos, zero React | **copia** |
| `types.ts` | contratos de dados | **copia** |
| `rules/api-contract.ts` | nomes reais de tabela e coluna | **lê** |
| `styles/` | CSS Modules · o conteúdo das regras copia; os nomes de classe, não (são hash) | **copia** |
| `data/` | store mock em memória | **descarta** |
| `views/`, `components/` | React | **reescreve** |

São 36% das linhas copiáveis. O resto é React e store de mentira.

---

## 2 · Telas e rotas

| Rota | Tela |
| --- | --- |
| `/goals/plan` | Listagem de planos · visão geral, filtros, uma linha por pessoa |
| `/goals/plan/:personId` | Plano do colaborador · cards de meta, Encerrar/Reativar |
| `/goals/plan/tracking` | Acompanhamento · KPIs e grade Jan-Dez por meta |
| `/goals/plan/tracking/:goalId/appraise` | Apuração · página inteira, 11 colunas |
| `/goals/plan/settings` | Configurações · tabela de configurações de plano |
| `/goals/plan/settings/new` | Nova configuração · wizard de 3 passos |

Dois níveis de aba, ambos derivados da URL. Nenhum estado de aba em componente.

---

## 3 · Mapa para a API

Verificado em 02/09/2026 no `api-smartleader`: models Eloquent, resources
(`GoalPlanResources`, `GoalAttachments`) e o helper que monta a apuração
(`GoalHelper::monthsStatistics`). Detalhe completo em `rules/api-contract.ts`.

### Regras do plano · colunas de `goal_plan`

| Protótipo | Coluna |
| --- | --- |
| `minGoals.enabled` / `.value` | `allow_minimum_goal_count` / `minimum_goal_count` |
| `maxGoals.enabled` / `.value` | `allow_maximum_goal_count` / `maximum_goal_count` |
| `weightsMustTotal100` | `goals_weights_must_total_100` |
| `allowOneTimeGoals` | `allow_one_time_goals` |
| `rangeRules.defaultRange` | `use_default_range` + `default_min_range` / `default_max_range` |
| `rangeRules.fieldVisibility` | `editable_fields` · a API guarda **a lista**, não um booleano |
| `status` | string (`goalPlanStatus->name`), não id · DRAFT=1, ACTIVE=2 |
| `peopleCount` / `cycleCount` | `employee_count` / `cycle_count` |

### Apuração · `months_statistics`, não a tabela

O front **não** recebe linhas de `goals_counting`. Recebe um array calculado por
`GoalHelper::monthsStatistics()`, embutido no recurso da meta. Três coisas aí
contradizem o protótipo:

| Achado | Consequência |
| --- | --- |
| `percentage` e `diff` **já vêm calculados** | Já tratado · ver "Quem é o dono da conta" abaixo |
| `amount_*` vêm **formatados em pt-BR** ("1.000,00"), com gêmeo `real_amount_*` numérico | aplicar `decimal2()` em cima formata duas vezes · usar `real_amount_*` para conta e `amount_*` para exibir |
| `percentage` tem **6 casas** | é a origem do `10.000000%` dos cards, que eu tratei como escolha de exibição |

| Protótipo | Campo |
| --- | --- |
| `monthIndex` (0-11) | `target_month` (**1-12** · converter na fronteira) |
| `planned` | `target_situation` |
| `actual` | `actual_situation` |
| coluna "Plano de ação" | `fca` · Fato, Causa, Ação · estrutura, não contador |
| farol | provavelmente `status {id, label}` · **conferir**, o protótipo deriva da faixa |

Existe também `pending_months_statistics` e `under_review_situation`: um fluxo de
validação de apuração que o protótipo não modela.

### Na apuração, só o Realizado é editável

O **planejado vem da criação da meta**, onde se define o objetivo, o período e
se os meses acumulam por soma ou média (`calc_month_type`, `'s'` ou `'m'`). A
apuração lança o realizado; ela não redefine a meta.

Duas consequências que o protótipo tinha erradas:

- O planejado existe em **todo mês do período**, inclusive nos ainda não
  lançados. Antes só existia onde havia apuração, o que deixava metade da tabela
  vazia e o objetivo total errado.
- O **desvio é percentual**, não absoluto: quanto o realizado ficou acima ou
  abaixo do planejado. A unidade da meta não entra nessa coluna.

Consequência para o acumulado: meta de percentual acumula por **média**, meta de
volume por **soma**. Tratar as duas igual dá número errado, e o erro é
silencioso.

`calc_month_type` tem histórico de bug no produto · existe um comando
`FixGoalPlanCountingsCalcMonthType` no backend para corrigir metas criadas com
valor errado.

### As doze linhas já existem

`GET /goals/{id}/countings/{year}/show` devolve **as doze**, com
`actual_situation: null` nas não apuradas. Não se cria lançamento: apurar é
preencher uma linha que nasceu junto com a meta.

**E os meses seguem o ano fiscal, não o calendário.** No exemplo da doc da API,
`month_number: 1` é *Abril*; o mês inicial vem de `CustomerConfigValue` (config
2). O protótipo assume Jan-Dez · a grade do Acompanhamento e a tabela de
apuração precisam dessa configuração antes de valerem para todo cliente. É a
lacuna mais provável de passar despercebida, porque com cliente de ano civil
tudo parece certo.

### Anexo · `goals_attachment`

Já aponta para `goals_counting_id`, que é o vínculo que o DoD pede. Dois detalhes
do recurso:

- **A `url` é assinada e temporária · 60 minutos.** Tela aberta por mais de uma
  hora fica com link morto. Recarregar a lista, não guardar a URL.
- **Não existe `size`.** O `FileUpload` do DS pede tamanho em bytes, então ou a
  tela deixa de exibir o tamanho, ou a API passa a devolver.

### O que o backend precisa criar

Duas colunas novas em `goal_plan`, irmãs de `allow_one_time_goals`:

- `allow_goal_closure` · card 86ak6ehbg
- `require_appraisal_evidence` · card 86ak6tjyf

**Não** em `goal_plan_cycle_rules` · aquela tabela guarda janelas de ciclo
(assignment, review, evaluation) com `start_date` e `end_date`. Estas duas são
chaves de comportamento do plano.

A tabela `goals_attachment` **já existe** e já aponta para `goals_counting_id`,
que é exatamente o "vinculada à meta e ao período apurado" do DoD. O que falta é
a validação de obrigatoriedade, não a estrutura.

---

## 4 · Quem é o dono da conta

O servidor calcula atingimento, desvio e acumulado. As funções de `rules/appraisal.ts`
são divididas por essa fronteira, e **o nome declara a intenção**:

| Prefixo | Papel | Onde é usada |
| --- | --- | --- |
| `saved*` | lê o que o servidor apurou · é a verdade | grade Jan-Dez do Acompanhamento |
| `preview*` | calcula localmente | tabela de Apuração, refletindo edição **não salva** |

A separação existe porque as duas coisas parecem a mesma e não são: o servidor
não conhece o que ainda não foi enviado, e recalcular o que ele já mandou produz
um segundo número para a mesma pergunta, divergente no arredondamento (a API
trunca em 6 casas).

Nada de `preview*` deve ser exibido como resultado apurado nem persistido. Mês
sem apuração salva fica **vazio** na grade, não com um número inventado.

`simulateServerStatistics()` é andaime do protótipo: na implementação real as
estatísticas chegam na resposta do salvamento e essa função deixa de existir.

`farolFor()` recebe o percentual, não o mês, justamente para servir aos dois
caminhos sem decidir de qual fonte ler.

## 5 · As regras que não estão óbvias na tela

Todas em `rules/`, prontas para copiar. As três que mais custam se forem
deduzidas errado:

**A obrigatoriedade de evidência não é retroativa.** `needsEvidence()` retorna
`false` para apuração salva antes da ativação do switch. Ligar a flag no meio do
ciclo **não** transforma o histórico em pendência (cenário 5 do card). É a única
regra dos dois cards que um port apressado quebra sem perceber.

**O farol lê a faixa da meta, não o planejado.** `monthFarol()` compara com
`minPercent`/`maxPercent`. Nos prints, 85% e 90% são ambos vermelhos porque o
mínimo é 100% · qualquer regra baseada em "% do planejado" erra esse caso.

**A soma dos pesos pode passar de 100.** Quando há meta encerrada, o peso dela é
liberado e a nova soma ultrapassa. No fechamento, cada meta contribui com
`closingShare()` = peso próprio ÷ soma total. Não normalizar aqui distorce o
resultado de todo mundo.

E uma de permissão: **reativar só vale enquanto nenhuma meta foi criada no plano
depois do encerramento** (`canReactivate()`). O card exige o mesmo bloqueio no
backend.

---

### Histórico por mês

A coluna Histórico abre o log de eventos daquele mês (encerramento, reativação,
criação, apuração), com autor e data · é onde o DoD do card 86ak6ehbg fica
consultável. Sem essa tela, autor e data eram gravados e nunca vistos. Mostra os
eventos do mês **mais** os da meta inteira, porque encerramento e reativação
mudam o que pode ser lançado em qualquer linha.

No protótipo o log vive na meta. Na implementação real vem de endpoint próprio.

## 6 · Permissão por perfil

Implementado em `rules/permissions.ts`. Os dois cards dizem que cada bloqueio
vale **também no backend**, então as funções são a definição: a tela as consulta
para esconder o controle, e o store as consulta para rejeitar a operação.

| Ação | Admin | Gestor | Colaborador |
| --- | --- | --- | --- |
| Alterar as regras do plano (as duas flags) | ✓ | ✗ | ✗ |
| Encerrar e reativar meta | ✓ | ✓ | ✗ |
| Lançar apuração | ✓ | ✓ | ✓ |

`superadmin` age como Admin, e a tradução dos quatro papéis do produto para os
três dos cards acontece só em `goalsRoleOf()`.

O gestor **executa** o encerramento sem poder mexer na flag · é a distinção que
o card faz de propósito (cenário 2 contra cenário 8).

Três camadas para a mesma regra, de propósito: a aba "Configurações" não aparece
para quem não pode, a rota redireciona (deep link e digitar na barra passam pelo
mesmo teste), e o store rejeita. Num MFE, o papel vem do `USER_INFO_RESPONSE` do
front-bridge e substitui o `useProfile`.

**Decisão de leitura:** o DoD diz "o gestor não tem acesso à configuração", e eu
implementei literalmente · a aba some. Existe um argumento de UX para mostrar em
modo leitura, porque o gestor precisa saber qual regra está valendo para
trabalhar dentro dela. É decisão de produto.

## 7 · Uma meta só, dois ângulos

`PlanGoal` é a meta (`goals_advanced`). O Plano e o Acompanhamento são duas
telas dela, não dois modelos · `TrackedGoal` é derivado, acrescentando dono e
plano, e nunca armazenado.

Isso importa porque a regra "meta encerrada não recebe apuração nos meses
posteriores ao de referência" é **impossível de escrever** com dois modelos
separados: a apuração não saberia do encerramento. `saveAppraisal` rejeita, e o
Acompanhamento marca a meta, senão o botão Apurar parece quebrado.

O ciclo completo do card 86ak6ehbg fica assim, e é exercitável na tela:

1. Encerrar libera o peso (`freeWeight`)
2. Criar meta consome o peso livre · a soma do plano passa de 100, e isso é o
   esperado
3. Criar marca a meta nova com `createdAfterClosure`
4. Isso torna o encerramento definitivo · `canReactivate` passa a ser falso

O passo 3 marca a **meta nova**, não um contador do plano, porque é ela a prova
de que o peso já foi reaproveitado.

## 8 · O que o protótipo NÃO resolve

Nada disto foi tentado · não é regressão, é escopo.
- **Log de rastreabilidade.** Autor e data são gravados no objeto, mas não há
  tela para consultá-los.
- **Persistência.** Store em memória · recarregar zera.
- **Falha de upload** (cenário 7 do card 2). Não há upload real; o anexo é
  simulado para exercitar a regra.
- **Abas Pessoas do plano e Ciclos.** Faltam referências visuais.

---

## 9 · Armadilha de ambiente

**O protótipo depende de recursos do `@smartleader/ui` que não estão publicados.**
Descoberto ao construir isto: o pacote da `origin/main` (0.22.1) **não tem**
`triggerLabel` no `DropdownMenu`, a variante `primary-outline` do `Button`, nem
`ariaLabel` no `Select`. Eles vivem nos ~26 commits da branch local
`local/yalc-nutshell-integration`, que nunca foi pushada.

Consequência prática: trocar o pacote pela versão publicada **quebra o type
check** deste módulo. Quem for portar precisa saber que a linha de base do DS
não é a que está no registry.
