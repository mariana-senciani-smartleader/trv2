---
title: Design tokens · light mode
updated: 2026-04-18
author: allan
tags: [design-system, tokens, colors, typography, spacing]
related: [dark-mode.md, typography.md, ../architecture/002-css-modules.md]
---

# Design tokens · light mode (`:root`)

Todos os tokens vivem em `src/styles/tokens.css`. O bloco `:root` é a base (light). Dark mode sobrescreve via `[data-theme="dark"]` (ver [dark-mode.md](dark-mode.md)).

Prefixo obrigatório: `--sl-` (evita conflito com libs externas).

## Colors

```css
/* Background */
--sl-bg-primary: #ffffff;
--sl-bg-secondary: #fafafa;

/* Text */
--sl-text-primary: #181d27;
--sl-text-secondary: #414651;
--sl-text-tertiary: #535862;
--sl-text-quaternary: #717680;
--sl-text-placeholder: #98a2b3;

/* Border */
--sl-border-primary: #d5d7da;
--sl-border-secondary: #e9eaeb;

/* Gray Scale (Light) */
--sl-gray-25: #fdfdfd → --sl-gray-950: #0a0d12

/* Brand (Blue): --sl-brand-25 (#f5faff) → --sl-brand-950 (#2c1c5f) */
/* Error (Red): --sl-error-25 → --sl-error-700 */
/* Warning (Orange): --sl-warning-25 → --sl-warning-700 */
/* Success (Green): --sl-success-25 → --sl-success-700 */
/* Orange: --sl-orange-500: #ef6820 */
```

## Typography

```css
--sl-font-family-display: 'Inter', sans-serif;
--sl-font-family-body: 'Inter', sans-serif;
--sl-font-regular: 400;  --sl-font-medium: 500;
--sl-font-semibold: 600;  --sl-font-bold: 700;
/* Display: 2xl (72px) → xs (24px) */
/* Text: xl (20px) → xs (12px) */
```

Mais detalhes em [typography.md](typography.md).

## Spacing

```css
--sl-spacing-xs: 4px → --sl-spacing-10xl: 128px
--sl-spacing-3-5xl: 28px  (único degrau intermediário · entre 3xl 24px e 4xl 32px)
```

## Border Radius

```css
--sl-radius-xs: 4px → --sl-radius-full: 9999px
```

## Layout

```css
--sl-container-max-width: 1440px;
--sl-sidebar-width: 95px;
--sl-topmenu-height: 66px;
--sl-subheader-height: 48px;
--sl-paragraph-max-width: 720px;
```

## Regras

- **NUNCA** hardcode cores, spacing, font-sizes ou radius em componentes. Usar sempre `var(--sl-*)`.
- **Exceção justificada**: cores fixas sobre fundos que não mudam com tema (ex: SIA button usa `color: #fafafa` fixo porque fica sobre fundo escuro em ambos os temas). Sempre comentar o porquê.
- Customização futura (light mode only): tokens `--sl-topmenu-bg`, `--sl-topmenu-border-bottom` serão configuráveis por cliente. Dark mode sempre fixo.
