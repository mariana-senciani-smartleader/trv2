---
title: ADR 002 · CSS Modules + tokens próprios
updated: 2026-04-18
author: allan
tags: [architecture, adr, css]
related: [001-stack.md, ../conventions/css.md, ../design-system/tokens.md]
---

# ADR 002 · CSS Modules e tokens próprios (sem Tailwind)

## Decisão

Estilo via **CSS Modules** com **CSS Custom Properties** como camada de tokens. Sem framework de CSS atomic.

## Contexto

O DS 4.0 do Figma é a fonte de verdade visual. Tailwind adicionaria uma camada de abstração extra (classes utilitárias) que não mapeiam limpo pra tokens de um DS custom. CSS Modules dão escopo automático sem esforço, e tokens em variáveis CSS permitem temas (dark mode) sem JS extra.

## Regras críticas

### Module isolation
- Cada componente/módulo DEVE ter seu próprio CSS Module (`[name].module.css`)
- NUNCA usar classes globais dentro de módulos
- Estilos compartilhados vão em `src/styles/` ou `src/components/shared/`
- Usar CSS custom properties de `tokens.css` para TODOS os valores visuais
- Se um estilo é usado por 2+ módulos, mover para shared. Senão, manter local

### Naming convention
- CSS Module classes: `camelCase` (ex: `.navItem`, `.menuIcon`)
- CSS custom properties: `--sl-{category}-{name}` (ex: `--sl-bg-primary`)
- Prefixo `--sl-` evita conflitos com libs externas

### Dark mode em novos componentes
- Todo novo componente DEVE funcionar em light e dark
- Usar APENAS tokens (`var(--sl-*)`) para cores. NUNCA hardcode hex
- Exceção: elementos que precisam manter cor fixa independente do tema (ex: SIA button usa `color: #fafafa` fixo porque fica sobre fundo escuro em ambos os temas)
- Se um componente precisa de estilo dark-specific, usar `[data-theme="dark"] .className` no CSS Module
- Testar visualmente ambos os temas antes de considerar pronto

Detalhes operacionais em [../conventions/css.md](../conventions/css.md) e [../conventions/dark-mode.md](../conventions/dark-mode.md).

## Consequências

- Zero conflitos de estilo entre componentes (hash automático)
- Tokens servem light, dark e futuro dev mode numa só fonte
- Custo: mais boilerplate comparado a Tailwind inline; compensa pela alinhamento com Figma DS
