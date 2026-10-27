---
title: Feedback · Emblemas restritos a administradores
updated: 2026-10-16
author: claude
tags: [module, feedback, badges]
---

# Feedback · Emblemas restritos a administradores

Proposta sobre a réplica do drawer "Emblemas" do Smartleader atual (Feedback > Emblemas > Novo emblema):
um switch **"Restrito a administradores"** no modal Adicionar/Editar emblema. Ligado, o emblema só
aparece e só pode ser concedido por Administrador.

## Onde está

Encaixa na casca do módulo (`feedback-shell.md`), sem cabeçalho nem rota próprios:

- `badges/` · `BadgesSheet` (no lugar da `ReservedSheet` de Emblemas), `BadgeFormModal`, `BadgeArt`, mock em `data/badges.ts` e a regra em `rules/restriction.ts`.
- `offered/` · tela de **Feedbacks > Oferecidos** (`OfferedFeedbacksView`, entrada `fb-oferecidos` do `LEAF_SCREENS`), réplica da produção: linha do tempo com ícone do tipo, card com avatar, bloco com borda na cor do tipo (centralizado quando há emblema), Impacto do evento, Visível para, Comentar, filtro por tipo e o modal "Novo feedback" (`GiveFeedbackModal`).

## Regra

`canUseBadge(badge, profile)` em `badges/rules/restriction.ts`: emblema com `adminOnly` só passa para `admin`/`superadmin`.
Usada no seletor de emblema do "Oferecer feedback" (filtra a lista) e revalidada no envio, como o backend faria.

## Decisões

- Switch só nos emblemas da empresa. A aba "Emblemas Smartleader" é somente leitura.
- Card restrito leva `Tag` "Restrito" (warning, cadeado); no seletor do admin, cadeado no canto.
- Modal Adicionar/Editar segue o layout da produção (imagem + upload à esquerda, Nome/Descrição à direita, Pontos com "Pontuações personalizadas", rodapé Cancelar/Salvar cheio). O switch é a única adição, na célula ao lado do botão "Escolher emblema" (pedido do Raphael em 16/10, com marcação na imagem).
- Emblema novo usa a imagem enviada (`imageUrl`); os de exemplo usam ícone Lucide sobre círculo colorido.
- Dados em store de módulo (`useSyncExternalStore`) pra sobreviver à troca de perfil sem reload. Recarregar a página volta ao seed.
- Modais abertos sobre o `Sheet` usam `baseZIndex={200}` (overlay do Sheet é 100).
- Campos de texto usam o `Textarea` do DS (revisão do Bruno no #105, 23/10). Toggle sem nome acessível registrado em `.sml-ui-pending/`.
- Ícones vêm do `Icon` do DS; o `lucide-react` só fica no `BadgeArt`, como arte de exemplo.
- Seletor de emblema do "Novo feedback" é o `RadioGroup` do DS em `iconCard` (setas e leitor de tela nativos), com a opção "Sem emblema" primeiro. O `type="card"` ignora o slot `badge` (a tag "Restrito" sumia): registrado em `.sml-ui-pending/2026-10-27-radiogroup-card-badge.md`.
- Pessoas vêm do `EMPLOYEES` de `signatures/data/feedbacks.ts` (sem foto, avatar com iniciais) e o tipo usa o `FeedbackKind` (`favorable`/`improvement`).
- Drawer de Emblemas usa `Sheet size="2xl"` (1060px) com grade fixa de 5 por linha. Na revisão do sml-ui#97 o Bruno fixou `xl` = 720px (igual ao Modal) e `2xl` = 1060px; abaixo de 1060px o `2xl` deixa 32px do conteúdo atrás visível. Conferido a 1440, 1200 e 1024px. Depende da release do sml-ui#97.
