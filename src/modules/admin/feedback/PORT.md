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
| `data/` | store mock (33 pessoas, 43 feedbacks, configuração da empresa) | **descarta** |
| `components/`, `index.tsx`, `paths.ts` | React e rotas | **reescreve** |

São **30% das linhas fora do mock copiáveis** (`rules/` + `types.ts`, 387 de 1.291),
**44%** se o export continuar no cliente. Contado com `wc -l` em 15/10/2026,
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

Tabela (pedidos do Victor em 15/10 e 19/10/2026): **Colaborador** (nome + "cargo |
área"), **Feedback relacionado** (badge com ícone · Melhoria = foguete `rocket-01`,
Favorável = joinha `thumbs-up`, Especial = presente `gift-01`), **Remetente** e
**Gestor direto** (nome + "cargo | área", sem avatar), **Data de envio** (+ "há N
dias") e **Status da assinatura**. Badges no tipo `badge-color` (canto quadrado).
As colunas de pessoa quebram linha só depois do "|" (cada pedaço é `nowrap`) e as
colunas depois do Colaborador usam `dense` do DS: sem isso, as seis colunas
passavam 296px da largura do card a 1440px. A ajuda do Status usa o `Tooltip` do DS, porque o
`helper` da coluna no pacote só tem `title` nativo e não abre nada
(`.sml-ui-pending/2026-10-15-table-helper-tooltip.md`).

A lista segue a ordem do legado (`ng-app` · `components/feedback/reports/Reports.vue`):
Feedbacks por emblema, Feedbacks por colaborador, **Feedbacks pendentes de
assinatura** (novo) e Logs de Auditoria. Só o novo tem tela; os outros são
botões visuais.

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
| `OfferedFeedback.adminValidated` | `feedbacks.admin_was_validated` |
| `OfferedFeedback.signedAt` (nulo = pendente) | `feedbacks_offered.signature_id` (nulo = pendente) |
| `FeedbackSetup.adminValidatesFeedbacks` | `setup.flag_admin_can_validate_feedbacks` |
| `FeedbackSetup.signatureEnabled` | "Permitir assinatura nos Feedbacks" · `feedback/settings/TabPermissions.vue` |
| Remetente (nome, cargo, área) | `feedbacks.created_by` → `user` |
| Gestor direto (nome, cargo, área) | gestor imediato de `feedbacks_offered.user_id` na hierarquia |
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

- **Pendente** = visível **e** sem assinatura **e**, quando o admin valida
  feedbacks, já validado (`isPendingSignature`). Feedback esperando validação
  ainda não chegou ao colaborador, então não tem o que cobrar.
- **Status da assinatura** tem dois valores: "Aguardando assinatura" e "Sem
  assinatura cadastrada" (`signatureStatusOf`). O segundo é bloqueio: sem
  assinatura no perfil o colaborador não consegue assinar nada, então a cobrança
  é cadastrar primeiro.
- O relatório **só existe com a assinatura ligada** na empresa
  (`isPendingSignatureReportAvailable`): sai da lista e a URL direta mostra o aviso.
- **O export é o recorte da tela, todas as páginas**, na mesma ordem: busca, Filtro
  Smart, status e ordenação passam pelas mesmas funções. O arquivo traz em colunas
  próprias o que a tabela junta numa célula ou não mostra: 14 colunas (colaborador,
  cargo, área, unidade, tipo, remetente com cargo e área, gestor direto com cargo e
  área, data, dias, status).
- **Filtro Smart**: Área, Unidade, Cargo e Gestor direto de quem precisa assinar. Dentro
  de uma dimensão vale qualquer valor marcado (OU); entre dimensões, todas (E)
  (`matchesSegments`). Só aparecem valores que têm pendência. O rascunho só vira
  filtro no "Aplicar".
- A **busca** é só pelo nome do colaborador. Gestor direto se filtra pelo Filtro Smart.
- Ordem padrão: **pendente há mais tempo primeiro**. Desempate sempre pelo nome,
  pra tela e arquivo não divergirem.
- Destinatário fora da base (desligado) não entra: não tem a quem cobrar.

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
- Filtro Smart com Área, Unidade, Cargo e Gestor direto só · o do legado tem também nível
  de cargo, regional, diretoria, célula.
- Configurações e Emblemas no cabeçalho são visuais.

## 8 · Armadilha de ambiente

Nenhuma além do `@smartleader/ui` publicado (0.27.x).
