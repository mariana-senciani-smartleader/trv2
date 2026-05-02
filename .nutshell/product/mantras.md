---
title: Mantras Nutshell · 7 princípios pra questionar decisões
updated: 2026-05-02
author: Allan Mineiro
tags: [product, ux, principles, mantras, decision-making]
related: [tone-of-voice.md, ../conventions/component-checklist.md]
---

# Mantras Nutshell

Sete frases que servem como filtro pra qualquer decisão de UX, fluxo, copy ou arquitetura no Nutshell. Quando alguém · pessoa ou Claude · estiver trabalhando no projeto, essas frases são o régua de sanidade. Antes de aprovar qualquer tela, fluxo ou tour, passar por elas.

## Como usar

Ao revisar uma feature, formulário, modal, dashboard, onboarding, copy de empty state, qualquer coisa: ler os 7 mantras e perguntar **"isso está violando algum?"**. Se sim, refazer. Não é decoração de parede · é checklist de decisão.

## Os 7 mantras

### 1 · Resolver problema, não ensinar produto

> Seu usuário não quer aprender a usar o seu SaaS.
> Ele quer resolver um problema. E rápido.

### 2 · O mito do onboarding perfeito

> Vejo fundadores gastando semanas criando tutoriais complexos e tours pela ferramenta. A dura realidade é que ninguém lê isso.
> O usuário simplesmente clica em pular e tenta descobrir sozinho. Se o produto não é intuitivo no primeiro uso, ele cancela.

### 3 · Reduza brutalmente o Time to Value

> O conceito mais ignorado na construção de SaaS é o tempo que leva entre o cadastro e o momento em que o cliente extrai algum valor real.
> Cada clique extra, cada campo de formulário desnecessário é um convite escancarado para o churn.

### 4 · Pare de pedir informações inúteis

> Para que você precisa do telefone, cargo e tamanho da empresa na tela inicial? Se a cobrança não depende disso agora, tire.
> Peça apenas o essencial para fazer o software rodar. Dados extras você coleta depois, com ele já pagando.

### 5 · O botão principal deve gritar

> A regra é simples. Quando o usuário cai no dashboard vazio pela primeira vez, só deve haver uma ação óbvia para ele tomar.
> Uma única rota que o leve direto ao resultado final. Qualquer outra opção competindo por atenção é puro ruído.

### 6 · Menos estética, mais fluxo

> Um design de cair o queixo não salva um fluxo travado. Troque as horas gastas escolhendo tons de cinza por testes observando pessoas
> tentando usar sua ferramenta. A frustração de um usuário travado não perdoa uma interface bonita.

### 7 · A melhor UX é a invisível

> Se o cliente entra, faz o que precisa e sai sem falar com o suporte, sua UX funciona. A distribuição atrai o cliente para dentro,
> mas é o atrito zero que faz a assinatura ser renovada todo mês. Vá limpar a sua interface agora.

## Quando aplicar (gatilhos)

- Antes de propor um tour, tooltip, onboarding multi-step → mantras 1, 2, 7
- Antes de adicionar campo a qualquer formulário → mantras 3, 4
- Antes de desenhar empty state ou primeira tela → mantra 5
- Antes de iterar visual em vez de testar com gente → mantra 6
- Antes de adicionar CTA secundário/terciário competindo → mantra 5
- Code review de qualquer fluxo de signup, setup, primeira ação → todos
