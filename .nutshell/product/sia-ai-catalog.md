---
title: SIA · catálogo de ações de IA e custo em créditos
updated: 2026-09-30
author: Allan Mineiro (estudo Inspector Gadget)
tags: [product, sia, credits, catalog, ia]
related: [./sia-pricing-research.md, ../modules/sia-credits-billing.md]
---

# SIA · catálogo de ações de IA e custo em créditos

Tudo que a SIA faz hoje no produto e o que é possível fazer com IA, com o preço de cada ação em créditos. É a fonte para o modal "Como funcionam os créditos" e para os exemplos de cada plano. Regra: créditos = (tokens de entrada + 5x tokens de saída e raciocínio) / 10 mil, arredondado para cima, mínimo 1. Leitura de relatório já gerado (cache) não consome crédito.

> **Decisão Allan (2026-10-01):** em recursos, todos os planos pagos são iguais · a diferença é só
> créditos e usuários habilitados. A coluna "Plano mínimo" abaixo é a proposta original do estudo;
> no produto vale **Básico** (chat, editor IA, ajuda de feedback) ou **qualquer plano pago** (todo o resto).

## Disponível hoje

| Ação do usuário | Módulo | Créditos | Plano mínimo |
|---|---|---|---|
| Pergunta no chat da SIA | Chat | 1 | Grátis |
| Anexar documento ou imagem no chat | Chat | +1 a +3 (por tamanho) | Profissional |
| Melhorar, corrigir, traduzir, mudar tom, encurtar ou alongar texto | Editor IA (feedback, metas, 1:1, comunicados) | 1 | Grátis |
| Ajuda para escrever feedback no formulário | Feedback | 1 | Grátis |
| Gerar descrição de vaga | Recrutamento | 1 | Essencial |
| Ditado por voz (até 5 min) | Qualquer campo com voz | 1 | Essencial |
| Pauta sugerida da próxima 1:1 | 1:1 | 1 | Essencial |
| Análise da condução de uma 1:1 | 1:1 | 1 | Essencial |
| Resumo e temas de cada 1:1 concluída | 1:1 | 0 (automático, incluso) | Essencial |
| Gerar PDI por instrução livre | PDI | 2 | Essencial |
| Ler currículo em PDF | Recrutamento | 2 | Essencial |
| Relatório individual da avaliação | Avaliação | 4 | Essencial |
| Teste DISC ou Estilo de Liderança completo | Testes | 6 | Essencial |
| Feedback guiado (Feedback Builder, SCI + Feedforward) | Feedback | 6 | Essencial |
| Reconhecimento guiado (Recognition Builder) | Feedback | 3 | Essencial |
| Análise de 1:1 do período (indicadores, mapa de temas) | 1:1 | 2 (times grandes até 8) | Profissional |
| Resumo da 1:1 em áudio | 1:1 | 1 | Profissional |
| Apresentação narrada das 1:1 | 1:1 | 5 | Profissional |
| Rascunho de curso a partir dos temas das 1:1 (LNT) | 1:1 → Treinamento | 3 | Profissional |
| Sugestões de PDI a partir da avaliação | PDI | 6 | Profissional |
| Relatório consolidado da avaliação | Avaliação | 8 (até 20 avaliados) · 12 (acima) | Profissional |
| Análise de pesquisa de clima, Pulse ou NR-1 | Pesquisas | 5 | Profissional |
| Post ou comunicado com a SmartPost | Início | 4 | Profissional |
| Sessão de coaching GROW (SmartCoach, ~10 turnos) | Desenvolvimento | 12 | Profissional |
| PDI co-construído com o PDI Builder (5 a 8 turnos) | PDI | 40 | Profissional |
| Assistente personalizado do cliente (por pergunta) | Chat | 1 | Profissional (1) · Business (5) |
| Gerar curso completo com imagens e quiz | Treinamento | 70 | Business |

## Possível com IA (roadmap, base já existe no produto)

Marcar como "Em breve" sem data (padrão `RoadmapSection`). Créditos estimados pelo mesmo cálculo.

| Ação | Módulo | Créditos (estim.) | Base existente |
|---|---|---|---|
| Botão "Analisar com SIA" por dimensão, pergunta e cenário | Pesquisas | 5 | backend `/v2/survey` pronto, botão comentado no app |
| Resumir comentários abertos (temas, sentimento) | Pesquisas | 3 | aba Comentários |
| Sugerir plano de ação por dimensão crítica | Pesquisas | 3 | ActionPlanTab |
| Gerar perguntas da pesquisa por objetivo | Pesquisas | 2 | skill Pulse |
| SIA cria as competências da avaliação por cargo | Avaliação | 3 | opção comentada na criação em massa |
| Pré-calibração 9-box (time de ~30) | Matriz | 10 | MatrixCalibration |
| Ata e pauta da sessão de calibração | Matriz | 4 | histórico de calibração |
| Transformar objetivo em meta SMART | Metas | 1 | GoalForm |
| Gerar KRs mensuráveis a partir do objetivo | OKR | 1 | KrCreateModal |
| Sugerir FCA (fato, causa, ação) para meta fora da curva | Metas | 2 | GoalFcaController |
| Sugerir sucessores com prontidão | Sucessão | 6 | JobroleDetail |
| Triagem de currículo com score de aderência | Recrutamento | 2 por candidato | parse-pdf já extrai texto |
| Roteiro de entrevista por etapa e competência | Recrutamento | 2 | texto já promete no Workflow |
| Analisar turnover (drivers por área, líder, motivo) | Turnover | 6 | agregação por motivo |
| Resumo dos feedbacks recebidos no período | Feedback | 3 | perfil do colaborador |
| Gerar perguntas de quiz a partir do conteúdo | Treinamento | 2 | QuizForm |
| Sugerir trilha por gap da avaliação | Treinamento | 3 | trilhas + avaliação |
| Relatório mensal do gestor (1:1, metas, feedback, clima) | Analytics | 10 | dados já cruzados pela SIA |
| Classificar categoria e prioridade de relato | SafeTalk | 1 | categorias e prioridades |

## O que cabe em cada plano (para o modal de exemplos)

Mostrar como "com X créditos por mês você pode, por exemplo:" e sempre deixar claro que é um OU outro, ou uma mistura.

| Plano | Créditos | Exemplo de mês típico |
|---|---|---|
| Grátis | 20 | 20 perguntas no chat ou melhorias de texto |
| Essencial | 80 | 40 melhorias de texto + 5 relatórios individuais + 10 pautas de 1:1 + 2 PDIs |
| Profissional | 350 | 100 ações de texto e chat + 10 relatórios individuais + 5 consolidados + 3 análises de clima + 2 PDIs com o PDI Builder |
| Business | 900 | 250 ações de texto e chat + 30 individuais + 15 consolidados + 10 análises de clima + 5 PDI Builder + 1 curso completo |
| Enterprise | 2.500+ | ciclo de avaliação inteiro de empresa grande (100 consolidados) + uso diário da SIA pela liderança |

Equivalências rápidas por plano (uma ação só):

| Ação | Essencial (80) | Profissional (350) | Business (900) |
|---|---|---|---|
| Melhorias de texto | 80 | 350 | 900 |
| Relatórios individuais | 20 | 87 | 225 |
| Relatórios consolidados | · | 43 | 112 |
| Análises de clima | · | 70 | 180 |
| PDIs com o PDI Builder | · | 8 | 22 |
