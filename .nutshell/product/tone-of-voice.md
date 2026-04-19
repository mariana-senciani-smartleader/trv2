---
title: Tone of voice · sem em dash
updated: 2026-04-18
author: allan
tags: [product, copy, tone-of-voice]
related: [../conventions/copy.md]
---

# Tone of voice

## Regra central · sem em dash

**Textos em português NÃO usam "—" (em dash).** Essa é uma preferência explícita e forte: em dash parece editorial demais e não combina com a voz do produto Smartleader.

### Alternativas aceitas

- `·` (middle dot) para separadores inline: "Pulse · Sentimentos"
- `:` (dois pontos) para categoria/valor: "Tipo: Pulse"
- `,` (vírgula) para enumerações
- `.` (ponto) para separar em frases curtas
- `-` (hífen) só para compostos lexicais

### Escopo

Vale pra tudo que for autorado:

- Copy de UI (labels, placeholders, botões, títulos, subtítulos)
- Labels dentro de SVG
- Descriptions e FAQs
- Commit messages
- Comentários de código
- Documentação em `.nutshell/`
- PR descriptions e releases

### Exceção

Ao editar texto pré-existente **autorado pelo usuário** (Allan), **não alterar** os em dashes dele, a não ser que ele peça explicitamente.

A regra é sobre o que **Claude e a equipe** produzem.

## Princípios gerais de voz (em evolução)

- Direto, pragmático, sem inflação
- Usa português neutro, não busca regionalismos
- Quando explica, dá exemplo
- Textos de UI são sempre em português
- Nomes de variáveis e funções no código são em inglês

## Regras específicas de produto

Regras de conteúdo por módulo vivem em arquivos próprios em `product/`:

- [Pesquisas · 7 tipos canônicos](pesquisas-types.md)
