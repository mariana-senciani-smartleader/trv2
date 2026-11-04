---
title: Feedback · casca do módulo e onde cada assunto encaixa
updated: 2026-10-20
author: claude
tags: [module, feedback, shell, routing]
related: [feedback-signatures.md, desempenho.md, ../conventions/routing.md, ../conventions/port-handoff.md]
---

# Feedback · casca do módulo

Um módulo só, `src/modules/shared/feedback/`, rota `/feedback/*` pra **todos os
perfis**. Cada assunto (assinaturas pendentes, emblemas, metas) é uma pasta dentro
dele e encaixa a tela na casca, sem cabeçalho nem rota próprios. Decidido em
20/10/2026 (Victor, com Raphael e Guilherme) porque três branches criavam três
`FeedbackModule` disputando a mesma rota.

```
src/modules/shared/feedback/
  index.tsx        casca: cabeçalho, abas, LEAF_SCREENS, gavetas do cabeçalho
  paths.ts         seções do menu do perfil, caminhos de folha e de relatório
  rules/access.ts  quem vê Configurações e Emblemas (admin)
  components/      ReservedSheet (gaveta sem tela)
  reports/         catalog.ts (lista por perfil) + ReportsPanel (REPORT_SCREENS)
  signatures/      relatório de pendentes de assinatura (feedback-signatures.md)
```

## Cabeçalho e abas

- `ModuleHeader` "Módulo de Feedbacks", igual ao Smartleader atual.
- As abas do cabeçalho são os itens do menu de Feedback **do perfil**, na ordem do
  menu (`useNavigationItems` → `feedbackSections`): admin = Resultados, Feedbacks ·
  líder = Feedbacks, Resultados, Assinaturas · colaborador = Feedbacks, Assinaturas.
  Mudou o menu, mudou a tela.
- Grupo do menu (com folhas) vira aba com `SubHeader variant="tabs"` (abas de
  pasta). Folha solta (Assinaturas) abre direto num `ContentContainer`.
- `/feedback` sem folha, ou com folha que não está no menu do perfil, cai na
  primeira folha do menu dele.
- Configurações e Emblemas ficam no `tabsTrailing` (valem pro módulo inteiro) e só
  o admin vê (`canManageFeedbackModule`). Hoje cada um abre uma `ReservedSheet`
  vazia.

## Como encaixar um assunto

| O que | Onde | Como |
| --- | --- | --- |
| Tela de uma folha (Overview, Oferecidos, Recebidos...) | `LEAF_SCREENS` em `index.tsx` | `'fb-overview': () => <OverviewView />` · sem entrada = aviso de não migrado |
| Relatório novo | `FEEDBACK_REPORTS` em `reports/catalog.ts` | id (vira `/feedback/reports/<id>`), título, ícone e `profiles` |
| Tela do relatório | `REPORT_SCREENS` em `reports/ReportsPanel.tsx` | `goals: () => <GoalsReport />` · sem tela = linha "Em breve" |
| Gaveta Configurações ou Emblemas | `index.tsx` | troca a `ReservedSheet` pela gaveta real, com o mesmo `open`/`onClose` |
| Regra do assunto | `<assunto>/rules/` | TS puro (invariante 17) |
| Handoff | `<assunto>/PORT.md` | um por assunto |

A lista de relatórios é o `ReportList` compartilhado (`src/components/reports/`). O
Filtro Smart de relatório é o `SegmentFilterPopover` de `signatures/components/`
(`Popover` do DS, já revisado pelo Bruno no PR #101) · hoje é tipado pras dimensões
do relatório de assinaturas; o próximo relatório que precisar dele generaliza e
sobe pra `components/` do módulo.

## Branches que encaixam aqui (20/10/2026)

- `feat/feedback-admin-badges` (Raphael): encaixada em 21/10. `BadgesSheet` no lugar
  da `ReservedSheet` de Emblemas (peças em `badges/`) e Oferecidos em `LEAF_SCREENS`
  (`offered/`, com o `GiveFeedbackModal`). Ver `feedback-badges.md`.
- `feat/metas-feedback` (Guilherme): metas de feedback. Overview e Oferecidos
  entram em `LEAF_SCREENS`, o relatório de metas em `catalog.ts` +
  `REPORT_SCREENS` (admin vê o consolidado, líder a própria equipe), o
  `SettingsSheet` no lugar da `ReservedSheet` de Configurações. No legado, Logs de
  Auditoria só aparece com as metas ligadas.
- As duas trazem um modal de "Oferecer feedback" (`NewFeedbackModal` e
  `GiveFeedbackModal`) e uma tela de Oferecidos · fica uma de cada, a combinar
  entre os dois.
- A de metas tem base de 07/10: integrar a main antes e conferir a árvore depois
  (merge em branch velha já apagou arquivos sem marcar conflito).
