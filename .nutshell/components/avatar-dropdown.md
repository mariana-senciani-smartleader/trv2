---
title: AvatarDropdown
updated: 2026-04-18
author: allan
tags: [components, layout, dropdown, user-menu]
related: [top-menu.md, account-switch.md, ../design-system/dark-mode.md]
---

# AvatarDropdown

Dropdown do usuário aberto a partir do avatar no TopMenu.

## Sizing e posicionamento

- Width: 280px
- `position: absolute`
- `z-index: 200`

## Header

- Avatar image (`/assets/avatar-default.jpg`)
- Nome + cargo

## Itens

Agrupados em seções:

1. Meu Perfil, Estratégia, Alterar senha
2. Português (mudar idioma, tag usa tokens `--sl-bg-secondary` e `--sl-border-secondary`)
3. Preferências de notificações
4. **Modo Escuro** (Beta + toggle)
5. Sair
6. Perfil Administrativo (botão Acessar)

## Temas

Todos os elementos usam tokens. Funciona corretamente em ambos os temas (light e dark).
