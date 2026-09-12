---
title: Login · proposta visual
updated: 2026-09-12
author: claude
tags: [modules, auth, login, proposal]
related: [../product/tone-of-voice.md, ../conventions/component-checklist.md]
---

# Login · proposta visual

Proposta de redesign da tela de login no Nutshell. Layout split com painel de formulário + aside com foto e depoimento · marca Smartleader, tokens `--sl-*`, `Input`/`Button` do `@smartleader/ui`.

## Como ver

- Rota: `/login` (fullscreen · fora do AppShell/Sia)
- Atalho: ícone `LogIn` na `DevFloatingBar`

## Escopo desta proposta

- Layout split (form + aside)
- Campos do login atual: Login | E-mail | Documento, senha, lembrar-me, esqueci senha
- Seletor de idioma PT / EN / ES (via `LanguageProvider`)
- OAuth Microsoft + Google lado a lado
- CTA "Acessar", signup + termos
- Submit/OAuth mock · navegam para `/home`
- Sem backend / sessão real

## Arquivos

- `src/modules/shared/auth/LoginPage.tsx`
- `src/modules/shared/auth/components/*`
- Asset aside: `public/images/login/aside-art.jpg`
