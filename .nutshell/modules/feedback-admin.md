---
title: Feedback (admin) · Relatórios e assinaturas pendentes
updated: 2026-10-15
author: claude
tags: [module, feedback, reports, admin]
related: [desempenho.md, pesquisas.md, ../conventions/port-handoff.md]
---

# Feedback (admin)

Módulo `src/modules/admin/feedback/`, rota `/feedback/*`, só para o admin
(`FeedbackRoute` em `App.tsx`). Handoff completo em `src/modules/admin/feedback/PORT.md`.

## Estrutura da tela

Mesma casca do Desempenho: `ModuleHeader` ("Módulo de Feedbacks") com os grupos do
menu como abas (Resultados, Feedbacks) e Configurações/Emblemas no `tabsTrailing`
(valem pro módulo inteiro). Abaixo, `SubHeader variant="tabs"` com as folhas do
grupo. Grupo e folha saem da URL via `activeSubNavId` (`paths.ts`).

Só Resultados > Relatórios tem tela. As outras folhas mostram o aviso de não migrado.

## Relatórios

Lista no padrão do legado (`Reports.vue`): título "Relatórios" com divisor e linhas
com ícone `target-04` duo, texto md semibold. O relatório abre **dentro** da aba,
no lugar da lista, com "← Voltar" (`/feedback/reports/:reportId`) · mesmo
comportamento do relatório e-NPS das Pesquisas.

### Feedbacks pendentes de assinatura (card 86ak7u735)

- `Table` do DS: `TableCardHeader` (título, contagem, resumo, "Baixar relatório")
  e uma faixa própria de filtros embaixo (busca, Filtro Smart, status) com os chips
  do Filtro Smart. Os filtros não cabem ao lado do título: lá eles espremiam o
  título em duas linhas.
- Colunas: Colaborador (nome + "cargo | área"), Feedback relacionado (badge
  `badge-color` com ícone: Melhoria `rocket-01`, Favorável `thumbs-up`, Especial
  `gift-01`, com a data de envio e o "há N dias" embaixo · ordena pela data),
  Remetente e Gestor direto (nome + "cargo | área") e Status da assinatura. Cabe a
  1200px (card de 979px) porque a data não tem coluna própria, só o nome é `nowrap`
  (o "cargo | área" quebra) e as colunas depois do Colaborador são `dense`. Badge de canto quadrado é o
  `type="badge-color"` (mesmas cores suaves da `pill-color`, raio sm).
- Filtro Smart (Área, Unidade, Cargo, Nível de cargo, Diretoria, Regional, Célula,
  Turno, Gestor direto) = `SmartFilter` + `SmartFilterSection` do pacote dentro do `Popover` do DS
  (portal, posição, clique fora e Esc são dele · `maxWidth={340}`), contador num `Badge`
  em `iconTrailing` do botão, como no Turnover (review do Bruno, PR #101).
- O `helper` de coluna do `Table` só põe `title` nativo (não abre nada): a ajuda do
  Status é o `HelpIcon` do DS no `header` · pendência no `.sml-ui-pending/`.
- A lista de relatórios é o `ReportList` compartilhado (`src/components/reports/`),
  usado também pelas Pesquisas · `size="md"` aqui, `sm` lá; relatório sem tela vira
  linha "Em breve" sem ação.
- Regras em `rules/pending-signatures.ts`: pendente = visível e sem
  `signature_id`. A validação do admin e a configuração de assinatura do legado
  (`getListUnsignedFeedbacks`) ficaram fora por decisão do Victor (19/10/2026).
- O export `.xlsx` usa `src/lib/xlsx.ts`, que subiu de `surveys/lib/` quando este
  segundo relatório passou a precisar dele. São 34 colunas: 13 dados de quem assina,
  os mesmos 13 do gestor direto (`PROFILE_EXPORT_FIELDS` em `rules/`), Status do
  colaborador (Ativo/Inativo · o inativo continua no relatório) e 7 do feedback.

## Relação com `feat/metas-feedback`

A branch `feat/metas-feedback` (não mergeada) cria outro módulo de Feedback em
`src/modules/shared/feedback/` (metas, Overview do gestor, relatório de metas),
com cabeçalho e abas diferentes do legado. Quando as duas chegarem à main, os dois
módulos precisam virar um só, e a rota `/feedback/*` no `App.tsx` vai conflitar.
