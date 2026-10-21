---
title: Desempenho · Indicações da Avaliação Formal (mapa da produção)
updated: 2026-10-13
author: claude
tags: [module, desempenho, avaliacoes, indicacoes, producao, ng-app]
related: [./performance-indications.md, ./desempenho.md]
---

# Indicações da Avaliação Formal · mapa fiel da produção (ng-app + api-smartleader)

Fonte: clone depth 1 de `Smartleader/ng-app` (front Nuxt 2 + Ant Design Vue 1.x + Bootstrap 3 legado) e `Smartleader/api-smartleader` (Laravel), lidos em 13/10/2026.
Textos entre aspas são literais (chaves `$t()` em PT-BR). Onde o texto não passa por `$t()` está indicado.

## Arquivos

| Superfície | Arquivo |
|---|---|
| Aba "Indicações" (admin, criar/editar) | `ng-app/components/development/evaluation/evaluationTabs/IndicationsTab.vue` |
| Serialização no salvar | `ng-app/components/development/evaluation/EvaluationModal.vue` (linhas ~486-628) |
| Carga na edição | `ng-app/components/development/evaluation/index.vue` (linhas ~509-541) |
| Coluna "Indicações" da lista admin | `ng-app/components/development/evaluation/index.vue` (slot `indication`, linhas 79-92) |
| Lista "Minhas avaliações" (colaborador/líder) | `ng-app/components/development/evaluation/formal/FormalEvaluationView.vue` |
| Card mobile da lista | `ng-app/components/development/evaluation/formal/FormalCard/index.vue` + `components/ChooseEvaluator/index.vue` |
| Escolha "Indicar / Validar" (líder) | `ng-app/components/development/evaluation/formal/modal/PreIndicationsModal.vue` |
| Modal de indicar avaliadores | `ng-app/components/development/evaluation/formal/IndicationsModal.vue` |
| Drawer "Validação das Indicações" (admin e líder, mesmo componente) | `ng-app/components/development/evaluation/ValidateIndicationModal.vue` |
| Rotas API | `api-smartleader/routes/api_modules/evaluation.php` (linhas 92, 123-132, 15) |
| Controller indicações | `api-smartleader/app/Http/Controllers/Evaluation/Indications/IndicationsController.php` |
| Lista de pessoas indicáveis | `EvaluationController@getEnvolvedPeople` (linha ~7583) |
| Lista "Minhas avaliações" (flags de indicação) | `EvaluationController` linhas ~7040-7450 (endpoint `GET evaluation/formal`) |
| Modelos | `app/Models/EvaluationIndication.php`, `app/Models/EvaluationIndicationItem.php` (tabela nova `evaluation_indication_items`, migration 2026-10-06) |
| Relatórios | `app/Jobs/Evaluation/Recommendation/RecommendationReport.php`, `NoRecommendationReport.php`, `database/seeders/EvaluationIndicationsReportSeeder.php` |
| Grupo do avaliador aceito | `app/Models/User.php::getRelationshipType` |

---

## Modelo de dados (resumo)

- **`evaluations`** (campos da indicação): `can_choose_evaluator` (bool), `indication_period_start_date`, `indication_period_end_date`, `validation_period_start_date`, `validation_period_end_date` (YYYY-MM-DD), `min_evaluators`, `max_evaluators`, `who_choose_evaluator` (0 líderes e admins, 1 só admins), `employee_can_indicate`, `leader_can_indicate`, `who_can_indicate` (1 avaliados, 2 avaliadores, 3 ambos), `indication_hiring_time_compare` (`'<='` ou `'>='`), `indication_hiring_time_value` (int), `indication_hiring_time_type` (`day|month|year`), `indication_max_indication_times` (int).
- **`evaluation_indications`** (1 linha por pessoa que indicou, por avaliação): `id, evaluation_id, evaluated_id` (quem indicou = o avaliado), `status` (0 ao criar), `notification` (HTML da mensagem de rejeição, **uma por pessoa que indicou, não por indicado**), `indications` (coluna JSON legada, congelada).
- **`evaluation_indication_items`** (1 linha por indicado): `evaluation_indication_id, evaluation_id, indicated_id, status` (null pendente, 0 aceito, 1 rejeitado), `unallowed` (0/1), `rejected_by` (string com o nome de quem rejeitou), `resolved_at`, `resolved_by` (user id), `entry_data` (snapshot JSON do objeto pessoa enviado pelo front).
- **Entry exposto pela API** (`toEntryArray`): snapshot `entry_data` + `{id: indicated_id, status, unallowed, rejected_by, resolved_at: 'Y-m-d H:i:s'|null, resolved_by: {id, name}|null}`. Snapshot típico: `{id, name, department, jobrole, picture, total_indications, employment_time, unallowed, status}`.

---

## 1. Aba "Indicações" no modal de criação/edição (admin)

Contexto: 3ª aba do drawer de criação/edição (`EvaluationModal`), menu `Geral | Avaliadores e Avaliados | Indicações | Workflow | Configurações`. Sempre visível (sem condição).

### 1.1 Layout (de cima para baixo)

Form `data-vv-scope="evaluation-indications"`, padding padrão, rótulos Bootstrap 3. Componentes Ant: `a-checkbox`, `a-date-picker` (size large, `format`/`valueFormat` `DD/MM/YYYY`), `a-radio-group`/`a-radio`, `a-input-number`, `a-input-group compact` + `a-select`. Os radios de validação usam `p-radio` (pretty-checkbox), não Ant.

1. Parágrafo: "Através das indicações é possível que os colaboradores indiquem quem irão avaliá-los."
2. Parágrafo: "Para utilizar essa função, basta habilitar a opção abaixo e configurar o período de indicação e o período de validações, e por final escolher a quantidade máxima de indicações que podem ser realizadas pelos colaboradores."
3. Checkbox (Ant) + label bold: **"Habilitar modo de indicações"** · `form.use_indications`, default `false`. **Único controle que liga/desliga o resto.**
4. Título com ícone calendário (`far fa-calendar-alt`): **"Período de Indicações"**. Linha com 2 colunas (col-md-4 cada):
   - label small "Data de Início" · date picker placeholder "Data de Início" · `indications_start_date`.
   - label small "Data de Término" · placeholder "Data de Término" · `indications_finish_date`.
5. `<br/>` e título com ícone calendário: **"Período de Validações"**, mesmos 2 campos: "Data de Início" (`validation_start_date`) e "Data de Término" (`validation_finish_date`).
6. Label **"Validação das Indicações será realizada pelo(s):"** · 2 radios inline (p-radio, cor success): "Líderes e Administradores" (valor 0, default) e "Apenas Administradores" (1). `form.validation_in_charge`.
7. Label **"Quem pode realizar indicações:"** · 2 checkboxes (Ant) inline: "Colaboradores" (`employee_can_indicate`, default 1) e "Líderes" (`leader_can_indicate`, default 1).
8. Label **"Quem pode indicar avaliadores:"** · `a-radio-group` horizontal (gap 30): "Avaliados" (1), "Avaliadores" (2), "Ambos" (3, default). Abaixo, `small` cinza `#888`: "**Atenção:** Esta regra se aplica apenas para pessoas inseridas automaticamente pelo automatizador de avaliadores e avaliados."
9. Linha com 2 inputs numéricos (col-md-4 cada, `precision 0`, step 1):
   - label small "Número de indicações obrigatórias" · `min_indications`, default `0`.
   - label small "Número de indicações opcionais" · `max_indications`, default `null`.
10. Label **"Regras de elegibilidade de indicados:"** · grupo compacto (size large): select 120px ("Menos de" = `'>='`, "Mais de" = `'<='`, default `'<='`) + input number (`min 0`, default 0) + select 80px ("dias" `day` default, "meses" `month`, "anos" `year`). Campos `indication_hiring_time_compare/_value/_type`.
11. (margin-top 40) label small **"Número máximo de vezes que um mesmo avaliador pode ser aceito como indicado:"** · input number `min 1`, `max 100`, default `10` · `indication_max_indication_times`.

### 1.2 Habilitação

- Com "Habilitar modo de indicações" desligado ficam `disabled`: os 4 date pickers, os radios de validação, os checkboxes de quem indica, o radio-group "Quem pode indicar avaliadores", os 2 números de indicações e o "Número máximo de vezes".
- **Não ficam desabilitados** (editáveis mesmo com o modo desligado): os 3 controles de "Regras de elegibilidade de indicados".
- Watchers: desmarcar "Líderes" com "Colaboradores" já desmarcado religa "Colaboradores" (e vice-versa). Nunca os dois desmarcados.

### 1.3 Validações (vee-validate, só rodam no "Salvar" do modal)

Ordem do salvar: valida a aba Geral; se falhar, volta para Geral. Depois valida `evaluation-indications`; se falhar, troca para a aba "Indicações" e foca o primeiro `.has-error`.

| Campo | Regra |
|---|---|
| Período de Indicações · Início | `required` se modo ligado |
| Período de Indicações · Término | `required` se modo ligado, `date_format dd/MM/yyyy`, `after` início de indicação |
| Período de Validações · Início | `required` se modo ligado, `date_format`. **Não há regra relacionando com o período de indicações** (pode começar antes ou durante) |
| Período de Validações · Término | `required`, `date_format`, `after` início de validação |
| Obrigatórias | se modo ligado: `required`; `min_value 1` quando opcionais vazio/0. `:min` do input = 1 se opcionais vazio, senão 0 |
| Opcionais | se modo ligado: `required` quando obrigatórias = 0; `min_value 1` quando obrigatórias = 0. `:min` = 1 se obrigatórias vazio, senão 0 |
| Elegibilidade, máximo de vezes | sem vee-validate (só min/max do input) |

Mensagem de erro: div `.error` vermelha abaixo do campo com o texto padrão do vee-validate (`data-vv-as` é o rótulo das datas; nos números é `" "`). Date picker em erro ganha `border: 1px solid #ed5565`.

### 1.4 Payload enviado (EvaluationModal)

```
can_choose_evaluator          = use_indications
indication_period_start_date  = DD/MM/YYYY → YYYY-MM-DD | null
indication_period_end_date    = idem
validation_period_start_date  = idem
validation_period_end_date    = idem
min_evaluators                = min_indications || 0
max_evaluators                = max_indications ? max_indications + min_evaluators : 0
who_choose_evaluator          = validation_in_charge
employee_can_indicate, leader_can_indicate, who_can_indicate
indication_hiring_time_value / _type / _compare
indication_max_indication_times
goal_averange                 = form.goal_averange (campo inexistente na aba, sempre undefined)
```

Atenção: **opcionais vazio ⇒ `max_evaluators = 0`**, mesmo com obrigatórias > 0. O lado do colaborador trata isso (usa `max(min, max)`).

### 1.5 Carga na edição (index.vue)

`use_indications = can_choose_evaluator`; datas convertidas para DD/MM/YYYY; `min_indications = min_evaluators`; `max_indications = max_evaluators ? max_evaluators - min_evaluators : null`; `validation_in_charge = who_choose_evaluator ? 1 : 0`; elegibilidade com fallbacks `0`, `'day'`, `'<='`, `10`.

`reset()` (ao abrir "nova") **não reseta `validation_in_charge`** (fica o valor da última avaliação editada).

### 1.6 Coluna "Indicações" na lista admin (Ciclo avaliativo)

- Coluna "Indicações" (150px, ordenável por `indications`).
- Se `can_choose_evaluator` e id inteiro: link com ícone `far fa-bullseye-pointer` + pill azul (bg `#EFF8FF`, borda `#B2DDFF`, texto `#175CD3`, 12px) com `evaluation_indications.length` (nº de **pessoas que indicaram**, não de indicados nem pendentes). Tooltip "Ver indicações". Clique abre o drawer de validação (seção 3).
- Senão: travessão `-` cinza `#A4A7AE`.

---

## 2. Fluxo de indicar avaliadores (colaborador e líder)

### 2.1 Onde aparece · lista "Minhas avaliações" (`FormalEvaluationView.vue`)

Toolbar: input "Digite sua busca" (Enter) · select "Minhas avaliações" / "Todas avaliações" (`scope`) · select "Ativas" / "Arquivadas". Endpoint: `GET evaluation/formal?scope=mine|all`.

Colunas desktop (sml-vuetable): "Avaliações" · "Liberação" · "Finalização" · "Status" · "Estatísticas" · **"Indicação"** (100px, só em Ativas) · "Acompanhar" · "Iniciar" · ("Resultados").

- **Liberação / Finalização**: se `can_choose_evaluator`, o bloco "Período de Indicação" (small bold) aparece em cima da data de início/fim de indicação (`DD MMM YYYY`), e abaixo "Período de Avaliação".

**Célula "Indicação"** (em ordem de precedência):

1. Gate geral: `can_choose_evaluator && enableValidationBtn(row)`. Senão "---".
   - `enableValidationBtn`: líder (`$auth.user.isLeader`) → hoje dentro do período de indicação **ou** de validação; não líder → dentro do período de indicação.
   - Comparação por dia (YYYYMMDD, inclusivo). Datas nulas ⇒ fora do período.
2. **Ícone + badge (validação do líder)** se `validation_indications > 0 && who_choose_evaluator == 0 && dentro do período de validação`: link `far fa-bullseye-pointer fa-lg` + `span.badge.badge-warning` com `validation_indications | lpad` (ex. "03"). Clique ⇒ `preIndication(row)` (ver 2.2).
3. Senão, **botão "Indicar Avaliadores"** (`btn btn-warning btn-xs`) se `indication_enabled && ((isLeader && leader_can_indicate && dentro do período de indicação) || (!isLeader && employee_can_indicate))`. Clique ⇒ abre `IndicationsModal`.
4. Senão "---".

Campos usados por linha (vêm do backend): `can_choose_evaluator, min_evaluators, max_evaluators, indications_start_date, indications_finish_date, validation_start_date, validation_finish_date` (note: nomes diferentes dos do admin), `who_choose_evaluator, employee_can_indicate, leader_can_indicate, who_can_indicate, only_indicate, only_evaluated, indication_enabled, validation_indications, statistics{total,value,difference}`.

Regras do backend para esses campos:
- **`validation_indications`** = quantidade de linhas `evaluation_indications` desta avaliação cujo avaliado tem `employee.leader_id` = o usuário logado (liderados diretos que já indicaram, **em qualquer estado**, não só pendentes).
- **`indication_enabled`**: `false` se `was_just_indicated` (o usuário só é avaliador nesta avaliação por ter sido indicado, sem nenhum par regular). Senão, conforme `who_can_indicate`: 3 ⇒ true; 1 ⇒ só se o usuário é avaliado nesta avaliação; 2 ⇒ só se é avaliador.
- Com `scope=all`, entram também avaliações em que o usuário só é avaliado e está no período de indicação ou validação (`only_indicate = true`), e (se líder) avaliações dos liderados diretos (`only_indicate = true`). `only_indicate` esconde "Iniciar".

**Mobile** (`FormalCard`): bloco "Indicação" com ícone e "{início} até {fim}" (`DD MMM YYYY`). No rodapé: ícone + badge warning (mesma regra do item 2) ou ícone + "Indicações" (regra do item 3, **sem** checar `indication_enabled`).

### 2.2 Clique no badge · `preIndication` (líder)

- Não líder ⇒ abre `IndicationsModal` direto.
- Líder:
  - `!leader_can_indicate || !indication_enabled` ⇒ abre o drawer de validação direto.
  - fora dos dois períodos ⇒ toast warning "Ops! Não estamos dentro do período de indicaçao e validação desta avaliação..." (sic, sem acento).
  - fora do período de indicação ⇒ drawer de validação.
  - fora do período de validação ⇒ modal de indicação.
  - dentro dos dois ⇒ **`PreIndicationsModal`**.

### 2.3 `PreIndicationsModal` · "Escolha uma opção abaixo"

- `a-modal` centrado, sem footer, largura 1040px (100vw em xxs/xs/sm), classe `smart-modal`.
- Topo: `SmlBoxedTitle` com fundo `#AEC3FF`: "Escolha uma opção abaixo".
- Duas colunas iguais (gap 20), cada uma um card-link (borda 2px `#DDE5EE`, raio 12, padding 52/26; hover borda `#C1C1F3` e círculo `#6464E1`):
  - Esquerda (só se `indication_enabled`): círculo 94px com ícone `assets/icons/development/indicate.svg` + título h4 20px "Indicar". Emite `showIndication` e fecha.
  - Direita: círculo com `validate.svg` + h4 "Validar" + badge (pill azul `#EFF8FF`/`#175CD3`) `validation_indications | lpad`. Emite `showValidation` (seta `validation_period_start_date/end_date` a partir de `validation_start_date/finish_date`) e abre o drawer de validação.

### 2.4 `IndicationsModal` (modal de indicar)

Bootstrap modal `modal-lg` (84% de largura em ≥992px), `data-backdrop="static"`, altura do corpo 85vh. **Indica sempre para o próprio usuário logado** (o líder que escolhe "Indicar" está indicando os avaliadores dele mesmo, não de liderados).

**Layout:**
- Fundo do modal: imagem `/img/usuarios.png` (55% de largura, canto esquerdo). Coluna esquerda col-md-7 vazia (só a imagem); coluna direita col-md-5 com o conteúdo. Abaixo de 992px a imagem some.
- h3 bold 2.5em: "Indicações".
- p cinza `#bbb` 1.2em: "Utilize as opções abaixo para indicar quem você gostaria que o avaliasse."
- Área de mensagem (min-height 40, transição fadeInRight): se há indicado rejeitado ainda não "entendido" (`status == 1 && unallowed === 0`), `alert alert-danger` 0.9em: "{rejected_by} não aceitou algumas indicações.<br/>Clique no balão para verificar o motivo, e selecione outro avaliador." Com mais de um rejeitador: "não aceitaram". `rejected_by` = nomes distintos unidos por " e ". **Esses dois textos não passam por `$t()`.**
- Área rolável (altura 292px, padding-bottom 50):
  - h4 vermelho (`color-danger`, 800, borda inferior) "Indicações Obrigatórias" (se `min_evaluators > 0`), seguido de `min_evaluators` círculos.
  - h4 "Indicações Opcionais" (se `max_evaluators > 0`), seguido de `max_evaluators - min_evaluators` círculos.
- Footer (padding 15/40), 2 colunas: "FECHAR" (`btn-default`, uppercase, fecha) · "ENVIAR" (`btn-primary`, uppercase; "Enviando..." durante o envio).

**Círculos** (63px, raio total):
- Preenchidos com as indicações **válidas** (todas menos `status 1 && unallowed 1`), na ordem do array: primeiro as obrigatórias, depois as opcionais.
- Avatar 58px (`sml-lazy-avatar`, iniciais se sem foto). Borda 3px por estado: pendente `#f8ac59` (laranja), aceito `#26ce49` (verde), rejeitado `#ed5565` (vermelho).
- Selo no canto sup. direito (22px, fundo branco): `fa-check-circle` verde se aceito; `fa-exclamation-circle` vermelho se rejeitado e `unallowed == 0`.
- Tooltip HTML: "**{nome}**<br/>{cargo}, {área}<br/>{Aprovado|Rejeitado|Aguardando}" (status sem `$t()`).
- Vazio: placeholder com borda 2px `#bbb` e "+" verde `#26ce49` (hover `#5fff82`), tooltip "Indicar um novo avaliador.".
- Clique: aceito ⇒ nada; rejeitado ⇒ abre painel lateral em modo "Mensagem"; pendente ou "+" ⇒ abre painel lateral em modo "Avaliadores".

**Painel lateral** (`#leader-message`, Bootstrap modal "left", 30% de largura, sem backdrop, desliza da esquerda sobre a área da imagem; em <992px ocupa a tela):

Modo **"Mensagem"** (rejeitado):
- Título azul `rgb(130,184,209)` 2.1em com bolinha (`/img/bola-azul.png`): "Mensagem".
- h4 1.5em com ícone `fal fa-exclamation-circle fa-2x`: "Mensagem do " + `<br/>` + `{rejected_by}`.
- Corpo (max-height 305, rolável): `v-html` da `notification` da linha-pai (a mesma mensagem para todas as rejeições daquela pessoa; vazia se o validador não clicou em "Notificar").
- Botão centralizado `btn-success-o` 150x50 uppercase com `fal fa-thumbs-up`: "Entendi". Efeito: marca **todos** os itens `status 1` como `unallowed = 1` (somem dos círculos, liberando vagas, e o alerta vermelho some) e troca o painel para o modo "Avaliadores".

Modo **"Avaliadores"**:
- Título "Avaliadores".
- Busca Bootstrap `input-group`: input placeholder "Digite sua busca" (Enter busca) + botão primário com lupa; "x" cinza para limpar quando há texto. Desabilitados durante loading.
- Lista rolável (posicionada absolute top 190 / bottom 80), linha por pessoa:
  - checkbox `p-check` (pretty-checkbox, ícone check, cor success). Marcado se a pessoa está em `indications`. **Desabilitado** se já aceita (`status 0`) ou `unallowed`.
  - avatar (anel vermelho `#ed5565` 2px se `unallowed`), nome bold (ellipsis), small cinza `#999` "{jobrole}, {department}".
  - Tooltip se `unallowed`: "Você já indicou essa pessoa, mas a indicação não foi aceita."
  - `employment_time` vem da API mas não é exibido.
- Infinite scroll (`v-observe-visibility` no sentinela): carrega próxima página enquanto `current_page != last_page`. Loading: skeleton de 5 linhas 38px.
- Vazio (não carregando e sem itens): imagem `img/lupe_not_found.png` 64px + "**Ops! Nenhum colaborador encontrado.**"
- Rodapé fixo: botão bloco `btn-success` "Pronto" (só fecha o painel).

**Seleção:**
- Marcar: se `validIndications.length >= max(min_evaluators, max_evaluators)` ⇒ toast erro "Esta avaliação permite no máximo {max} indicações." e desfaz o check. Senão adiciona um clone do objeto pessoa com `status: null`.
- Desmarcar: remove (exceto itens rejeitados+unallowed, que ficam no payload).

**Enviar:**
- Habilitado quando `validIndications.length >= min_evaluators` e não enviando. (Com `min = 0`, habilita mesmo sem indicações.)
- Se `who_choose_evaluator == 0` e o usuário tem líder (`evaluated.employee.leader_id`) e atingiu o mínimo ⇒ dispara (fire-and-forget, antes de salvar) `POST evaluation/indications/notification/validate {evaluated_user_id, employee_leader_id}`. O líder recebe e-mail/push: assunto "Validar Indicações - Smartleader", título "Validações", push ":evaluated acabou de finalizar as suas indicações. Acesse o Smartleader para realizar as validações.", e-mail "Acesse o Smartleader para realizar as validações.". **Dispara a cada envio**, inclusive reenvios.
- Primeira vez (`id` nulo): `POST evaluation/indications {evaluation_id, indications: [...]}` ⇒ `{message, id}`. Depois: `PUT evaluation/indications {id, indications: [...]}`.
- `indications` = array completo (inclui rejeitados unallowed) de objetos pessoa (`{id, name, department, jobrole, picture, total_indications, employment_time, unallowed, status, rejected_by?, resolved_at?, resolved_by?}`). Backend faz *replace* dos itens (`syncIndicationItems`): cria novos, atualiza existentes com o `status/unallowed/rejected_by` enviados, **apaga os que não vieram**. Preserva carimbos de resolução se o front não mandou.
- Sucesso: SweetAlert success "Indicação Salva!" / "Sua indicação foi salva com sucesso." e fecha o modal.
- Erro: sem tratamento (botão fica preso em "Enviando...").

**Carga ao abrir:** `GET evaluation/{id}/indications` ⇒ sem registro: `{id: null, evaluated: User+employee, indications: []}`; com registro: `{id, evaluation_id, evaluated_id, status, notification, evaluated:{...employee}, indications:[entry...]}`. Em paralelo `GET evaluation/{id}/envolved-people?page=&search=`.

### 2.5 Quem aparece na lista "Avaliadores" (`getEnvolvedPeople`)

Paginado Laravel (`per_page` default 20; o front não manda), ordenado por nome. Resposta `{current_page, last_page, data:[{id, name, department, jobrole, picture, total_indications, employment_time, unallowed}]}`.

1. **Universo**: todos os usuários ativos do cliente com employee, cargo e área (não só participantes da avaliação).
2. **Excluídos**: quem já é avaliador do usuário logado nesta avaliação (qualquer grupo, incluindo a si mesmo se houver autoavaliação). O próprio usuário **não** é excluído explicitamente.
3. **Tempo de casa**: só se `indication_hiring_time_value > 0`. Limite = hoje − value type. "Mais de" (`<=`) ⇒ `admission_date <= limite` (tem mais de N de casa). "Menos de" (`>=`) ⇒ `admission_date >= limite`.
4. **Limite de vezes aceito**: se `indication_max_indication_times` > 0, some quem já tem `total_indications >= max` (contagem de pares `is_indication = 1` nesta avaliação), **exceto** quem o próprio usuário já indicou. Implementação devolve `null` no lugar do item (a página pode vir com menos de 20; o front ignora nulos).
5. **`unallowed = 1`** para quem o usuário já indicou e foi rejeitado (`status 1`), mesmo antes de clicar em "Entendi".
6. Busca: `CONCAT(name, ' ', lastname)` ou `social_name` LIKE.

---

## 3. Drawer "Validação das Indicações" (admin e líder)

Mesmo componente para os dois. Admin abre pela coluna "Indicações" da lista admin. Líder abre pelo badge da lista "Minhas avaliações" (via `preIndication` ou "Validar").

### 3.1 O que cada um vê

- **Admin** (`isAdmin`): todas as pessoas que indicaram na avaliação. Pode validar independentemente de `who_choose_evaluator`.
- **Líder**: só os **liderados diretos** (`employee.leader_id` = líder). O acesso existe só se `who_choose_evaluator == 0` (gate no front; o backend não checa). Com "Apenas Administradores" o líder nunca vê o badge.
- Relatórios: "Relatório sem indicações" também filtra por liderados diretos quando não admin.

### 3.2 Layout (de cima para baixo)

Bootstrap modal "right" com `modal-100p` (tela cheia), `data-backdrop="static"`.

1. **Header**: título "Validação das Indicações" (cor `#555`, 600) + "x" (`far fa-times`) à direita.
2. **Spinner** central (`a-spin` com ícone loading 48px) enquanto `loading || saving` (em cima do conteúdo, não substitui).
3. **Toolbar** (flex, mesma margem 40/100 dos cards):
   - `sml-search` (ícone lupa, placeholder "Pesquisar pelo nome do avaliado", max 340px em md+). Busca no Enter (não ao digitar); "x" limpa. **Não volta para a página 1.**
   - label `#8193ab` "Situação de aprovação:" + `a-select` large 160px: "Todas" (null, default), "Não validadas" (1), "Validadas" (0). Trocar volta para a página 1.
   - `a-dropdown` com botão large "Ações ▾" (margin-left auto):
     - "Relatório de indicação" (ícone `far fa-arrow-to-bottom`). Para admin, ao lado: separador "|" + botão link com `fal fa-sliders` que abre `ReportColumnsAccessControlModal` (`report-identifier="evaluation_indications"`, preferências em localStorage `report-column-config-evaluation_indications`).
     - "Relatório sem indicações".
4. **Vazio**: h4 18px centralizado "Nenhuma indicação encontrada".
5. **Alerta fora do período** (se a avaliação tem as duas datas de validação e hoje está fora): `alert` warning (margem 20/100) com `fal fa-calendar-alt fa-2x`: "O período para validar as indicações é de **{DD MMM YYYY}** até **{DD MMM YYYY}**."
   - Sem datas de validação ⇒ considerado **dentro** do período.
   - Pelo caminho do líder via `preIndication` (sem PreIndications), os campos `validation_period_*` não são setados ⇒ sempre "dentro do período" (gate já foi feito na lista).
6. **Um card por pessoa que indicou** (borda `#ddd`, raio 10, sombra, margem 40/100; mobile empilha):
   - **Coluna esquerda** (180px, centralizada): avatar 82px, nome bold (ellipsis), small "{cargo}, {área}" (`evaluated.jobrole` ou `employee.job_role.name`; idem área).
   - Botões (só dentro do período e se houver itens), `btn-xs`:
     - "Aceitar todos" (`btn-primary`) e "Rejeitar todos" (`btn-danger`): visíveis se existe item pendente cujo indicado ainda não atingiu o limite.
     - "Notificar" (`btn-default`, `fal fa-envelope`, fade): visível se há algum item rejeitado.
   - **Coluna direita**: faixa horizontal rolável com drag (`v-dragscroll`, cursor grab, gap 45). Um bloco 180px por indicado:
     - avatar 48px, nome bold, small "{jobrole}, {department}".
     - Tooltip no bloco: "Este indicado já é um avaliador" se `already_is_evaluator`.
     - **Pendente** (`status == null`):
       - dentro do período e abaixo do limite: ✓ (`far fa-check-circle` verde, aceitar).
       - limite atingido (`total_indications_aproved >= max_allowed_indications`): `far fa-exclamation-circle` vermelho com tooltip "O número máximo de indicações para este avaliador foi atingido" (não clicável).
       - dentro do período: ✗ (`far fa-times-circle` vermelho, rejeitar).
       - fora do período: `fa-exclamation-triangle` + "Período não iniciado" ou "Expirado".
     - **Resolvido**:
       - "Aceito" (verde, `fa-check-circle`) ou "Rejeitado" (vermelho, `fa-times-circle`).
       - Carimbo 12px `#8193ab`: "Validado em {data hora} por {nome}" (ou "-" se sem carimbo; o nome cai para "-" se ausente).
       - Dentro do período: botão `btn-default btn-xs` com `fal fa-undo` "Desfazer". Vira **"Remover"** quando o item está rejeitado + `unallowed` (o indicador já clicou em "Entendi") e o total de itens válidos na página ≥ `evaluation.max_evaluators`.
7. **Paginação**: `a-pagination` à direita, `show-less-items`, 10 por página (`per-page=10`). Trocar página recarrega.

### 3.3 Ações e regras

**Aceitar (um):**
- Se `already_is_evaluator` ⇒ SweetAlert info "Aprovar indicação?" com html "{indicado} já é um avaliador para {avaliado.name}" (só primeiro nome) + Cancelar; confirmando, segue.
- `POST evaluation/indications/toggle-status {indication_id, indicated_ids:[id], status: 0}`. Atualização otimista: incrementa `total_indications_aproved` do mesmo indicado em todos os cards da página.

**Rejeitar (um):** mesmo endpoint com `status: 1`. **Não há campo de motivo por item.** O backend grava `rejected_by` = nome de quem rejeitou.

**Aceitar todos / Rejeitar todos:** envia os itens pendentes, não `unallowed` e abaixo do limite. `saving = true` (spinner), toast success "Indicações processadas com sucesso." e recarrega após 500 ms.

**Desfazer:** `status: null`. Backend apaga o par avaliador/avaliado (e o `evaluators_data` se ficar vazio) e zera o carimbo.

**Remover:** `{indication_id, indicated_ids:[id], action:"remove"}` apaga o item. Toast "Indicado removido com sucesso." / erro "Erro ao remover o indicado.".

**Resposta** do toggle: `{message, limit_exceeded: bool, updated:[{id, status, unallowed, rejected_by, resolved_at, resolved_by:{id,name}}]}`. Single: faz merge de `updated` no item (o carimbo aparece na hora).
- `limit_exceeded` ⇒ toast warn "Limite de indicações excedido para o avaliador." (plural "...para os avaliadores.") e recarrega. O item volta para pendente.
- Erro ⇒ reverte e toast "Erro ao atualizar o status da indicação.".
- Telemetria: `evaluation_indication_accepted` / `evaluation_indication_rejected` com `{evaluation_id, indication_id, indicated_ids, batch}`.

**Efeito de aceitar no backend:**
- Cria/reusa `evaluators_data` (indicado × avaliação) e `evaluated_data` (par).
- Grupo = relação calculada (`getRelationshipType`): 1 Auto, 2 líder→liderado, 3 liderado→líder, 4 Pares (mesma área), 5 Outros, 6 N2.
- Etapa = 1ª etapa do workflow; `is_indication = 1`, `can_evaluate = true`; `available = false` se o grupo está desligado na 1ª etapa.
- Se o par já existia (já é avaliador), ele é **sobrescrito**: muda grupo, volta para a 1ª etapa, vira `is_indication`.
- Limite: conta pares `is_indication = 1` do indicado na avaliação, mais os aprovados no mesmo lote.

**Notificar (rejeitados):**
- Modal Bootstrap "Mensagem de Notificação" (header com "x").
- Corpo: `sml-editor` (rich text) obrigatório (`required`, `requiredContent`), pré-preenchido com a `notification` anterior.
- Footer: botão Ant `type=danger` block large "Enviar" (loading).
- `POST evaluation/indications/notification/rejected {id: indication.id, notification: html}` ⇒ grava a mensagem na linha-pai e envia ao avaliado: assunto "Indicações Rejeitadas - Smartleader", título "Indicações", push "Algumas de suas indicações foram rejeitadas, acesse o Smartleader para refazê-las.", e-mail "Acesse o Smartleader para refazê-las.", default "Algumas de suas indicações foram rejeitadas.".
- Sucesso: fecha + SweetAlert success "Notificação Enviada!" / "Sua notificação foi enviada com sucesso." + recarrega. Erro: sem tratamento.
- **Rejeitar não notifica sozinho**: sem "Notificar" o indicador só vê o alerta vermelho quando abrir o modal, com o painel "Mensagem" vazio.

**Relatórios:**
- `POST sml-evaluation/download-report/{evaluationId}/{1|0} {channel: "download-{userId}-{socketID}", column_preferences?}` (fila; download via socket).
- Toast info: "Seu relatório está sendo processado" / "O download vai iniciar automaticamente quando o arquivo estiver pronto. :D".
- **1, "Relatório de indicação"**: uma linha por indicado. Colunas configuráveis: Avaliado, E-mail do avaliado, Cargo, Nível de Cargo, Área, Matrícula, Unidade, Diretoria, Regional, Célula, Turno, Líder direto do avaliado, E-mail do líder do avaliado, Quantidade de Indicações, Indicado, Data de realização, Status (Aceito / Rejeitado / Pendente), Data aceitação/recusa, Quem aceitou/recusou, e os mesmos dados organizacionais do indicado (… Líder direto do indicado, E-mail do líder do indicado).
- **0, "Relatório sem indicações"**: quem podia indicar e não indicou, conforme `who_can_indicate` (avaliados, avaliadores ou ambos). Não admin: só liderados diretos. Colunas: Nome, E-mail, Cargo, Nível de Cargo, Área, Matrícula, Unidade, Diretoria, Regional, Célula, Turno, Líder direto, E-mail do líder.

### 3.4 API da lista

`GET evaluation/{id}/all-indications?search=&per-page=10&page=&hide-resolved=`

- `hide-resolved=1` ⇒ só quem tem algum item pendente; `0` ⇒ só quem não tem nenhum pendente; ausente ⇒ todos.
- `search`: nome/nome social do avaliado **ou** nome de área, cargo, nível, unidade, diretoria, regional, célula, turno.
- Ordenado por nome do avaliado.

Resposta (paginação Laravel):

```
{ total, current_page, last_page, data: [ {
    id, evaluation_id, evaluated_id, status, notification, max_allowed_indications,
    evaluated: { id, name, lastname, fullname, picture,
                 employee: { department:{name}, job_role:{name, job_level:{name}}, subsidiary, board, sectional, cell, workshift } },
    indications: [ { id, name, jobrole, department, picture, status, unallowed, rejected_by,
                     resolved_at, resolved_by:{id,name}, already_is_evaluator, max_allowed_indications,
                     eligibility_allowed, total_indications_aproved, ... } ]
} ] }
```

---

## 4. Ciclo de estados de um indicado

```
(indicado pelo avaliado) status null "Aguardando" (laranja)
   ├─ validador ✓ → status 0 "Aceito" (verde) → vira avaliador (is_indication, 1ª etapa)
   │                   └─ Desfazer → null (par apagado)
   └─ validador ✗ → status 1 "Rejeitado", rejected_by = nome
         ├─ [opcional] validador "Notificar" → notification (HTML) + e-mail/push ao avaliado
         ├─ avaliado vê alerta + "!" no círculo → clica → "Mensagem do {rejected_by}" → "Entendi"
         │      → unallowed = 1 (some dos círculos, libera vaga, bloqueado na lista com anel vermelho)
         │      → precisa "Enviar" para persistir o unallowed
         ├─ Desfazer → null (zera unallowed)
         └─ Remover (se unallowed e total válido ≥ max) → item apagado
```

---

## 5. Correções ao mapa anterior (`formal-evaluation-production.md` §2.4/§7 e `-evaluator.md`)

1. **Validação de datas**: o início da validação não tem relação com o período de indicação (só `required` + término depois do início).
2. **`max_evaluators` = 0 quando opcionais vazio**, mesmo com obrigatórias > 0. Não é "opcionais + obrigatórias" sempre.
3. **Rejeição não tem mensagem por indicado.** A "mensagem" é uma única `notification` por pessoa que indicou, enviada pelo botão "Notificar" do card. `rejected_by` é só o nome de quem rejeitou.
4. **Carimbo "Validado em {data} por {nome}"** abaixo de Aceito/Rejeitado (novo, ausente do mapa).
5. **Contagens**:
   - pill da lista admin = nº de pessoas que indicaram;
   - badge do líder (`validation_indications`) = nº de liderados diretos que indicaram, em qualquer estado.
   - Nenhum dos dois é "pendentes".
6. **Líder vê só liderados diretos**; admin vê todos. "Apenas Administradores" tira o acesso do líder só no front.
7. A lista de indicáveis é **o cliente inteiro**, filtrado por tempo de casa, "já é meu avaliador" e limite de vezes, não só participantes.
8. **Elegibilidade por tempo de casa** só vale com valor > 0 (default 0 = desligada).
9. Aceitar exige confirmação **só** quando o indicado já é avaliador ("Aprovar indicação?").
10. "Remover" (não só "Desfazer") existe para rejeitado+unallowed quando o total válido já atingiu o máximo.
11. Botão "Indicar Avaliadores": para o líder a condição exige explicitamente o período de indicação. Para o colaborador a condição do botão não checa o período, mas o gate da célula (`enableValidationBtn`) já exige o período de indicação para não líderes, então na prática é o mesmo.

## 6. Bugs e esquisitices (decidir se replica)

- `reset()` da aba não reseta `validation_in_charge`.
- Regras de elegibilidade editáveis com o modo desligado.
- `goal_averange` enviado como undefined a partir da aba Indicações.
- `IndicationsModal.show()` não limpa `employees`, `nextPage`, `loaded` nem a busca: reabrir (ou abrir outra avaliação) acumula/continua a lista anterior.
- Enviar com 0 indicações (min = 0) na primeira vez: o POST responde 422 (`indications min:1`), sem tratamento, e o botão fica em "Enviando...".
- A notificação ao líder é disparada antes do salvar e a cada reenvio.
- Textos do alerta de rejeição e os status do tooltip (Aprovado/Rejeitado/Aguardando) sem `$t()`.
- No drawer, a foto dos indicados é sobrescrita com `PictureUrl::generate($parent->picture)` de um campo inexistente: os avatares dos indicados tendem a sair sem foto (iniciais).
- Busca do drawer não volta para a página 1.
- O swal "já é um avaliador para" usa `indicator.name` (só o primeiro nome).
- Desfazer um aceite de quem "já era avaliador" apaga o par original (o aceite tinha sobrescrito o par regular).
- O spinner de `loading` aparece por cima do conteúdo antigo (não esconde a lista).
- `getUndoButtonText` conta itens só da página atual contra `max_evaluators` da avaliação (não por avaliado).
- "Ops! Não estamos dentro do período de indicaçao…" sem acento.
