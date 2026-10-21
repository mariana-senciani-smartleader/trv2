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

- `src/modules/shared/feedback/` · rota `/feedback/*` (todos os perfis), registrada em `App.tsx`.
- Só **Feedbacks > Oferecidos** tem tela, réplica da produção (21/10): "Módulo de Feedbacks", abas Resultados/Feedbacks + Configurações/Emblemas (admin), abas de pasta saídas do menu do perfil, linha do tempo com ícone do tipo, card com avatar, bloco com borda na cor do tipo (centralizado quando há emblema), Impacto do evento, Visível para e Comentar. As outras folhas mostram um estado vazio.
- Admin: botões **Configurações** (sem ação) e **Emblemas** no `tabsTrailing` do `ModuleHeader`; Emblemas abre o `Sheet`.

## Regra

`canUseBadge(badge, profile)` em `data/badges.ts`: emblema com `adminOnly` só passa para `admin`/`superadmin`.
Usada no seletor de emblema do "Oferecer feedback" (filtra a lista) e revalidada no envio, como o backend faria.

## Decisões

- Switch só nos emblemas da empresa. A aba "Emblemas Smartleader" é somente leitura.
- Card restrito leva `Tag` "Restrito" (warning, cadeado); no seletor do admin, cadeado no canto.
- Modal Adicionar/Editar segue o layout da produção (imagem + upload à esquerda, Nome/Descrição à direita, Pontos com "Pontuações personalizadas", rodapé Cancelar/Salvar cheio). O switch é a única adição, na célula ao lado do botão "Escolher emblema" (pedido do Raphael em 16/10, com marcação na imagem).
- Emblema novo usa a imagem enviada (`imageUrl`); os de exemplo usam ícone Lucide sobre círculo colorido.
- Dados em store de módulo (`useSyncExternalStore`) pra sobreviver à troca de perfil sem reload. Recarregar a página volta ao seed.
- Modais abertos sobre o `Sheet` usam `baseZIndex={200}` (overlay do Sheet é 100).
- Descrição e mensagem usam `<textarea>` local: o `Textarea` do DS não sai na raiz do pacote. Toggle sem nome acessível registrado em `.sml-ui-pending/`.
- Drawer de Emblemas usa `Sheet size="xl"` (1060px) com grade fixa de 5 por linha (21/10). O `xl` não está no DS publicado: vem da branch `feat/sheet-size-xl` do sml-ui (worktree `~/Projetos/sml-ui-wt-sheet-xl`, commit 3253a9a sobre origin/main) consumida via yalc. Antes de abrir PR do Nutshell, o sml-ui precisa publicar o `xl` e a worktree voltar ao pacote publicado (`npm run setup:clean`).
