---
title: AppShell
updated: 2026-04-18
author: allan
tags: [components, layout, shell]
related: [top-menu.md, side-menu.md, content-container.md, ../design-system/responsive.md]
---

# AppShell · layout principal

## Comportamento

- `.main` background: `var(--sl-gray-100)` (cinza, destaca o conteúdo)
- `.content` tem `padding: 32px` em todos os lados (respiro do sidemenu)
- Filhos do AppShell controlam seu próprio layout. Não são wrappados em `ContentContainer`.
- Layout fluido. Sem `min-width` fixo, sem scroll lateral.

## Estrutura

```
<AppShell>
  <TopMenu />
  <SideMenu />
  <main>
    <SubHeader />
    <section className=".content">
      {children}
    </section>
  </main>
</AppShell>
```

## Regras

- `.content` é a área onde módulos vivem. Cada módulo decide se usa `ContentContainer` (card branco) ou layout próprio.
- Nunca aplicar `min-width` no `.content`. A tela encolhe com a viewport.
- Children com `max-width: 1440px; margin: 0 auto` centralizam quando há espaço.
