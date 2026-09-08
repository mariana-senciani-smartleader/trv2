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

## Guardrail · `check:colors`

`npm run check:colors` (em `predev` e `prebuild`) falha quando entra **cor fixa
nova** no CSS: `#rrggbb`, `rgb(` ou `hsl(`.

**Teto por arquivo, não allowlist binária.** Cada arquivo herdado tem um número ·
quantas cores fixas ele tinha em 07/09/2026. Passar do número falha; arquivo fora
da lista tem teto zero. Assim a dívida existente não trava ninguém e também não
cresce, e o teto **só anda pra baixo**: quem limpar um arquivo baixa o número, ou
apaga a linha se zerou.

A medição que motivou: **618 cores fixas em 30 arquivos**, metade delas num só
(`smartapps/styles/smartappDetail.module.css`, 295). No mesmo dia, `font-family`
hardcoded fora da allowlist: **zero**. A diferença entre os dois números é que a
fonte tinha guardrail desde sempre e a cor não tinha nada.

Por que isso importa além da estética: **cor fixa ignora o tema**. O dark mode
troca o valor do token, não o literal escrito no arquivo · cada hardcode é um
pedaço de tela que fica igual nos dois modos.

Dois pontos cegos, escritos de propósito:

- **`rgba(`** não é verificado · são 520 usos, quase todos sombra e overlay com
  alpha, onde os tokens não cobrem. Incluir seria pedir uma migração que não existe.
- **Cor inline em TSX** (`style={{ color: '#fff' }}`) também não · são 636
  ocorrências em 41 arquivos, mas a maioria é `fill` de SVG ilustrativo e dado de
  mock com cor de marca. Separar exige trabalho ainda não feito.
