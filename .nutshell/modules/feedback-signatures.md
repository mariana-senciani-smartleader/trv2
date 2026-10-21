---
title: Feedback · relatório de feedbacks pendentes de assinatura
updated: 2026-10-20
author: claude
tags: [module, feedback, reports, admin]
related: [feedback-shell.md, pesquisas.md, ../conventions/port-handoff.md]
---

# Feedback · Feedbacks pendentes de assinatura (card 86ak7u735)

Assunto `src/modules/shared/feedback/signatures/` do módulo único de Feedback
(casca em [feedback-shell.md](feedback-shell.md)). Rota
`/feedback/reports/pending-signatures`, só admin. Handoff completo em
`signatures/PORT.md`.

## Relatório

Abre **dentro** da aba Relatórios, no lugar da lista, com "← Voltar" · mesmo
comportamento do relatório e-NPS das Pesquisas.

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
- Regras em `signatures/rules/pending-signatures.ts`: pendente = visível e sem
  `signature_id`. A validação do admin e a configuração de assinatura do legado
  (`getListUnsignedFeedbacks`) ficaram fora por decisão do Victor (19/10/2026).
- O export `.xlsx` usa `src/lib/xlsx.ts`, que subiu de `surveys/lib/` quando este
  segundo relatório passou a precisar dele. São 34 colunas: 13 dados de quem assina,
  os mesmos 13 do gestor direto (`PROFILE_EXPORT_FIELDS` em `rules/`), Status do
  colaborador (Ativo/Inativo · o inativo continua no relatório) e 7 do feedback.
