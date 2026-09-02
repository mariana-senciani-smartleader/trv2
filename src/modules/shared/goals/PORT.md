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
| `styles/` | CSS Modules com nome estável (`sl-plan-row`) | **copia** |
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

Verificado em 02/09/2026 nos models Eloquent do `api-smartleader`. Detalhe
completo em `rules/api-contract.ts`.

### Regras do plano · colunas de `goal_plan`

| Protótipo | Coluna |
| --- | --- |
| `minGoals.enabled` / `.value` | `allow_minimum_goal_count` / `minimum_goal_count` |
| `maxGoals.enabled` / `.value` | `allow_maximum_goal_count` / `maximum_goal_count` |
| `weightsMustTotal100` | `goals_weights_must_total_100` |
| `allowOneTimeGoals` | `allow_one_time_goals` |
| `rangeRules.defaultRange` | `use_default_range` + `default_min_range` / `default_max_range` |
| `rangeRules.fieldVisibility` | `editable_fields` · a API guarda **a lista**, não um booleano |

### Apuração · `goals_counting`

| Protótipo | Coluna |
| --- | --- |
| `monthIndex` (0-11) | `target_month` (**1-12** · converter na fronteira) |
| `planned` | `target_situation` |
| `actual` | `actual_situation` |
| `attachments` | `goals_attachment` via `goals_counting_id` |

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

## 4 · As regras que não estão óbvias na tela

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

## 5 · O que o protótipo NÃO resolve

Nada disto foi tentado · não é regressão, é escopo.

- **Gate por perfil.** Só o Admin deveria alterar as flags; hoje qualquer perfil
  vê tudo. Num MFE isso vem de graça pelo `USER_INFO_RESPONSE` do front-bridge.
- **Log de rastreabilidade.** Autor e data são gravados no objeto, mas não há
  tela para consultá-los.
- **Persistência.** Store em memória · recarregar zera.
- **Falha de upload** (cenário 7 do card 2). Não há upload real; o anexo é
  simulado para exercitar a regra.
- **Abas Pessoas do plano e Ciclos.** Faltam referências visuais.

---

## 6 · Armadilha de ambiente

**O protótipo depende de recursos do `@smartleader/ui` que não estão publicados.**
Descoberto ao construir isto: o pacote da `origin/main` (0.22.1) **não tem**
`triggerLabel` no `DropdownMenu`, a variante `primary-outline` do `Button`, nem
`ariaLabel` no `Select`. Eles vivem nos ~26 commits da branch local
`local/yalc-nutshell-integration`, que nunca foi pushada.

Consequência prática: trocar o pacote pela versão publicada **quebra o type
check** deste módulo. Quem for portar precisa saber que a linha de base do DS
não é a que está no registry.
