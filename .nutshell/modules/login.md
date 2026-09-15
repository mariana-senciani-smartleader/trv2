---
title: Login · proposta visual
updated: 2026-09-15
author: claude
tags: [modules, auth, login, proposal]
related: [../product/tone-of-voice.md, ../conventions/component-checklist.md]
---

# Login · proposta visual

Proposta de redesign da tela de login no Nutshell. Layout split com painel de formulário + aside com arte branded Smartleader · tokens `--sl-*`, `Input`/`Button` do `@smartleader/ui`.

## Como ver

- Rota: `/login` (fullscreen · fora do AppShell/Sia)
- Atalho: ícone `LogIn` na `DevFloatingBar`

## Escopo desta proposta

- Layout split (form + aside)
- Esquerda: arte branded Smartleader com mulher de camiseta preta, xícara laranja e indicadores PDCA
- Direita: inputs, copy, idioma, OAuth, footer
- Campos: Login | E-mail | Documento, senha, lembrar-me, esqueci senha
- Seletor de idioma PT / EN / ES (via `LanguageProvider`)
- OAuth Microsoft + Google lado a lado
- CTA "Acessar", signup + termos
- Submit/OAuth mock · navegam para `/home`
- Sem backend / sessão real

## Contrato da arte do aside

Arquivo: `public/images/login/hero-woman-orange-cup.jpg`

| Item | Valor |
|---|---|
| Canvas | 1448 × 1086 px |
| Proporção | 4 : 3 (largura : altura) |
| Zona segura | Área superior esquerda livre para slogan e área direita inferior para cards |
| Formato | JPG otimizado · aproximadamente 167 KB |

A arte preenche o canvas inteiro com `object-fit: cover`; o painel da imagem ocupa o lado esquerdo e o formulário compacto fica à direita em telas grandes. O texto do slogan e os quatro cards PDCA são HTML, não texto rasterizado.

## Arquivos

- `src/modules/shared/auth/LoginPage.tsx`
- `src/modules/shared/auth/components/*`
- Asset aside: `public/images/login/hero-woman-orange-cup.jpg`
