---
title: Dark mode · regras obrigatórias em novos componentes
updated: 2026-04-18
author: allan
tags: [conventions, dark-mode, components]
related: [../design-system/dark-mode.md, css.md, component-checklist.md]
---

# Dark mode · regras obrigatórias

Ver [../design-system/dark-mode.md](../design-system/dark-mode.md) pra arquitetura, filosofia e hierarquia de layers.

## Regras pra qualquer componente novo

1. Todo novo componente DEVE funcionar em light e dark.
2. Usar APENAS tokens para cores.
3. Se precisar de override dark-specific, usar `[data-theme="dark"] .className` no CSS Module.
4. Testar visualmente em ambos os temas antes de considerar pronto.
5. Elementos com cor fixa (ex: ícones sobre fundo sempre escuro): hardcode **justificado com comentário**.

## Cores permitidas · light

- Backgrounds: `--sl-bg-primary`, `--sl-bg-secondary`, `--sl-gray-*`
- Textos: `--sl-text-primary`, `--sl-text-secondary`, `--sl-text-tertiary`, `--sl-text-quaternary`, `--sl-text-placeholder`
- Borders: `--sl-border-primary`, `--sl-border-secondary`

## Cores permitidas · dark

Mesmos tokens acima. O bloco `[data-theme="dark"]` em `tokens.css` sobrescreve os valores.

- Nunca `#ffffff` puro em texto (usar off-white `--sl-text-primary` #e4e5e7)
- Cores de destaque desaturadas (brand blue #6ba3eb, error red #e5534b, cobre #c4886a pra Smartapps)
