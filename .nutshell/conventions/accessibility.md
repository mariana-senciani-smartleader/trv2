---
title: Accessibility (a11y)
updated: 2026-04-18
author: allan
tags: [conventions, accessibility, a11y]
related: [component-checklist.md, forms.md]
---

# Accessibility (a11y)

## Regras obrigatórias

1. Botões DEVEM ter `aria-label` quando o conteúdo é apenas ícone.
2. Inputs DEVEM ter `placeholder` descritivo + `label` visível ou `aria-label`.
3. Modais e dropdowns: gerenciar `aria-expanded`, `aria-haspopup`, `role`.
4. Cores devem ter contraste suficiente (mínimo WCAG AA 4.5:1 para texto).
5. Elementos interativos devem ser focáveis via teclado (Tab order natural).
6. Imagens devem ter `alt` descritivo (ou `alt=""` se decorativa).

## Patterns específicos

- **Segmented control**: `role="tablist"` no container + `role="tab"` + `aria-selected` em cada opção. Ver [../patterns/segmented-control.md](../patterns/segmented-control.md).
- **Modal**: fecha com Escape, trap de foco dentro do container.
- **Dropdown**: fecha ao clicar fora e ao pressionar Escape.
