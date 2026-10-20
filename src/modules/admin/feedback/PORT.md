# Feedback (admin) · relatório "Feedbacks pendentes de assinatura" · o que este protótipo decidiu

Documento de handoff. Existe para que quem implementar de verdade não precise
deduzir regra lendo JSX.

Card: [Relatório Exportável de Assinaturas de Feedbacks Pendentes](https://app.clickup.com/t/86ak7u735) (cliente alife).

## 1 · O que se copia e o que se reescreve

| Pasta | Natureza | No port |
| --- | --- | --- |
| `rules/` | TS puro · o que é pendente, status, filtro, ordem, colunas e nome do export | **copia** |
| `types.ts` | contratos de dados, com o nome da coluna do legado em cada campo | **copia** |
| `src/lib/xlsx.ts` (compartilhado) | gerador de `.xlsx` sem dependência | copia **se** o export ficar no cliente |
| `data/` | store mock (33 pessoas, 41 feedbacks) | **descarta** |
| `components/`, `index.tsx`, `paths.ts` | React e rotas | **reescreve** |

São **30% das linhas fora do mock copiáveis** (`rules/` + `types.ts`, 396 de 1.320),
**43%** se o export continuar no cliente. Contado com `wc -l` em 19/10/2026,
excluindo `data/`.

## 2 · Telas e rotas

| Rota | Tela |
| --- | --- |
| `/feedback/overview`, `/engagement`, `/given`, `/requested`, `/company` | cabeçalho do módulo + aba de pasta com aviso de não migrado |
| `/feedback/reports` | lista de relatórios (Resultados > Relatórios) |
| `/feedback/reports/pending-signatures` | relatório aberto **dentro** da aba, no lugar da lista, com "← Voltar" |
| `/feedback/reports/<id desconhecido>` | volta pra lista |
| `/feedback` | Resultados > Overview (primeira folha do menu) |

Grupo (Resultados, Feedbacks), aba de pasta e relatório aberto **vêm da URL**.
Busca, Filtro Smart, status, ordenação e página do relatório são **estado de componente**.

Tabela (pedidos do Victor em 15/10, 19/10 e 20/10/2026): **Colaborador** (nome +
"cargo | área"), **Feedback relacionado** (badge com ícone · Melhoria = foguete
`rocket-01`, Favorável = joinha `thumbs-up`, Especial = presente `gift-01` · e,
embaixo, a data de envio e o "há N dias"; a coluna ordena pela data), **Remetente** e
**Gestor direto** (nome + "cargo | área", sem avatar) e **Status da assinatura**.
Badges no tipo `badge-color` (canto quadrado). A tabela cabe no card a **1200px sem
rolar** (review do Bruno no PR #101): a data saiu da coluna própria e foi pra baixo
do badge, o nome fica inteiro numa linha e o "cargo | área" pode quebrar, e as
colunas depois do Colaborador usam `dense` do DS. Com seis colunas e sem quebra, a
tabela tinha 1199px para 979px de card. A ajuda do Status é o `HelpIcon` do DS no
cabeçalho, porque o `helper` da coluna no pacote só tem `title` nativo e não abre nada
(`.sml-ui-pending/2026-10-15-table-helper-tooltip.md`). O Filtro Smart é o `SmartFilter`
dentro do `Popover` do DS, com o contador de valores aplicados num `Badge` no botão.

A lista segue a ordem do legado (`ng-app` · `components/feedback/reports/Reports.vue`):
Feedbacks por emblema, Feedbacks por colaborador, **Feedbacks pendentes de
assinatura** (novo) e Logs de Auditoria. Só o novo tem tela; os outros aparecem
como "Em breve", sem ação. As linhas são o `ReportList` compartilhado
(`src/components/reports/`), o mesmo da aba Relatórios das Pesquisas.

Só o perfil admin tem o módulo (`FeedbackRoute` em `App.tsx`). Líder e colaborador
seguem no placeholder do Início.

## 3 · Mapa para a API

Verificado em 15/10/2026 lendo `api-smartleader` · `GetFeedbacksController@getListUnsignedFeedbacks`
(rota `GET feedback/unsigned/{user}`, que hoje lista as pendências de UM colaborador).

| Protótipo | Legado |
| --- | --- |
| `OfferedFeedback.id` | `feedbacks_offered.id` (`offered_id`) |
| `OfferedFeedback.recipientId` | `feedbacks_offered.user_id` · quem assina |
| `OfferedFeedback.authorId` | `feedbacks.created_by` |
| `OfferedFeedback.kind` | `feedbacks_offered.type` (`offered_type`) |
| `OfferedFeedback.sentAt` | `feedbacks.created_at` |
| `OfferedFeedback.visible` | `feedbacks.visible` |
| `OfferedFeedback.signedAt` (nulo = pendente) | `feedbacks_offered.signature_id` (nulo = pendente) |
| Remetente (nome, cargo, área) | `feedbacks.created_by` → `user` |
| Gestor direto | gestor imediato de `feedbacks_offered.user_id` na hierarquia |
| `Employee.role` / `jobLevel` / `area` / `unit` / `board` / `region` | dimensões do Filtro Smart do legado: `job_role`, `job_level`, `department`, `subsidiary`, `board`, `sectional` (`AdminPendenciesModal.vue`) |
| `Employee.email`, `document`, `registration`, `cell`, `shift`, `admissionDate` | cadastro do colaborador · **nomes das colunas a confirmar** no model `User` |
| `Employee.hasSignature` | assinatura cadastrada no perfil (`employee/profile/tabs/signatureSections`) |

Falta no backend: um endpoint **da empresa inteira** (o atual é por colaborador),
com área, unidade e gestor do destinatário e a contagem de dias. A pendência de
admin "Assinaturas de Feedback" (`pendencies/customer`, tipo `signature-1`) já
conta essas linhas, mas só devolve nome e participantes.

## 4 · Quem é o dono da conta

O servidor decide o que é pendente (§5) e devolve as linhas. A tela só filtra,
ordena e pagina. "Dias pendente" é `hoje - data de envio` em dias corridos
(`daysBetween`); se o servidor mandar o número pronto, a tela exibe o dele.

## 5 · As regras que não estão óbvias na tela

- **Pendente** = visível **e** sem assinatura (`isPendingSignature`). O legado
  também olha a validação do admin (`setup.flag_admin_can_validate_feedbacks` +
  `feedbacks.admin_was_validated`) e a configuração "Permitir assinatura nos
  Feedbacks"; as duas ficaram **fora** desta HU por decisão do Victor (19/10/2026):
  o relatório existe sempre e não filtra por validação.
- **Status da assinatura** tem dois valores: "Aguardando assinatura" e "Sem
  assinatura cadastrada" (`signatureStatusOf`). O segundo é bloqueio: sem
  assinatura no perfil o colaborador não consegue assinar nada, então a cobrança
  é cadastrar primeiro.
- **O export é o recorte da tela, todas as páginas**, na mesma ordem: busca, Filtro
  Smart, status e ordenação passam pelas mesmas funções. O arquivo traz em colunas
  próprias o que a tabela junta numa célula ou não mostra: **34 colunas**
  (decisão do Victor em 20/10/2026, sobre o padrão de relatórios do sistema que o
  Guilherme pôs no card): 13 dados de quem assina (nome, e-mail, documento,
  matrícula, unidade, cargo, nível de cargo, área, diretoria, regional, célula,
  turno, data de admissão), os mesmos 13 do gestor direto (em branco sem gestor),
  **Status do colaborador** (Ativo/Inativo) e o feedback (tipo, remetente com cargo e
  área, data de envio, dias pendente, status da assinatura). O documento (CPF) só sai no arquivo, que é só do Admin.
- **Filtro Smart**: Área, Unidade, Cargo, Nível de cargo, Diretoria, Regional, Célula,
  Turno e Gestor direto de quem precisa assinar. Dentro
  de uma dimensão vale qualquer valor marcado (OU); entre dimensões, todas (E)
  (`matchesSegments`). Só aparecem valores que têm pendência. O rascunho só vira
  filtro no "Aplicar".
- A **busca** é só pelo nome do colaborador. Gestor direto se filtra pelo Filtro Smart.
- Ordem padrão: **pendente há mais tempo primeiro**. Desempate sempre pelo nome,
  pra tela e arquivo não divergirem.
- **Colaborador inativo (desligado) continua no relatório**, com Status do colaborador
  = Inativo no arquivo (decisão do Victor em 20/10/2026). Só fica de fora o
  destinatário sem cadastro na base.

## 6 · Permissão por perfil

| Ação | Admin | Líder | Colaborador |
| --- | --- | --- | --- |
| Ver e baixar o relatório | sim | não (placeholder) | não |

Uma camada só no protótipo: a rota. O port precisa repetir no endpoint.

## 7 · O que o protótipo NÃO resolve

- **Notificar** os pendentes (a pendência "Assinaturas de Feedback" do Início
  já tem "Notificar"). O card pede só o export.
- **CSV**: o card aceita Excel ou CSV; saiu só `.xlsx`, como no relatório do e-NPS.
- Visão do **líder** (relatório só da equipe dele).
- Configurações e Emblemas no cabeçalho são visuais.

## 8 · Armadilha de ambiente

Nenhuma além do `@smartleader/ui` publicado (0.27.x).
