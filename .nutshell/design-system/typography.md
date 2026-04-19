---
title: Typography · escala e classes
updated: 2026-04-18
author: allan
tags: [design-system, typography]
related: [tokens.md]
---

# Typography

Fonte padrão: **Inter** (Google Fonts). Preferência do usuário pode trocar pra Nunito Sans via `FontFamilyContext`.

## Tokens (em `tokens.css`)

```css
--sl-font-family-display: 'Inter', sans-serif;
--sl-font-family-body: 'Inter', sans-serif;

/* Pesos */
--sl-font-regular: 400;
--sl-font-medium: 500;
--sl-font-semibold: 600;
--sl-font-bold: 700;

/* Escala Display (display-2xl 72px até display-xs 24px) */
/* Escala Text (text-xl 20px até text-xs 12px) */
```

## Classes utilitárias (em `typography.css`)

As classes seguem o padrão `{categoria}-{tamanho}` aplicado sobre elementos semânticos. Usar quando reuso faz sentido; componentes específicos podem preferir estilos locais referenciando tokens.

## Uso recomendado

- **Títulos de módulo**: `display-sm` (30px) semibold
- **Subtítulos**: `text-md` medium, cor `text-quaternary`
- **Body**: `text-sm` regular, cor `text-secondary`
- **Caption/meta**: `text-xs` medium

## Regras

- Nunca hardcodar `font-size` em pixel direto no CSS Module. Sempre usar `var(--sl-text-*)` ou classes utilitárias.
- Nunca misturar families: use sempre `var(--sl-font-family-*)`.
