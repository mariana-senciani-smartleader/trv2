---
title: Editor + preview · layout de duas colunas
updated: 2026-09-02
author: claude
tags: [patterns, layout, grid, sticky, preview]
related: [../conventions/css.md, ../design-system/responsive.md, ../modules/birthday-alerts.md]
---

# Editor + preview · duas colunas

Padrão de "configura à esquerda, vê o resultado à direita". Dois usos hoje:

- `src/modules/admin/recrutamento/steps/FormularioAplicacaoStep.module.css` · config (accordions) + preview do formulário de aplicação
- `src/modules/admin/setup/birthday-alert/views/BirthdayAlertsEmailView.module.css` · editor de e-mail + cartão de preview

## Receita

```css
.twoColumn {
  display: grid;
  /* 50/50 · ou `<fixa>px minmax(0, 1fr)` quando um dos lados tem largura ideal */
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--sl-spacing-2xl);
  align-items: start;   /* obrigatório · sticky não funciona em grid item stretchado */
}
```

`minmax(0, 1fr)` (e não `1fr`, cujo mínimo é `auto`) é a defesa contra conteúdo largo estourar o
grid: URL comprida, `<pre>`, tabela. Numa divisão 50/50 é o que garante que as metades continuem
iguais quando um dos lados tem conteúdo que não quebra.

## Qual coluna fica sticky

**A que tem altura menor e mais estável.** A outra rola com a página.

| Tela | Colunas | Sticky | Por quê |
|---|---|---|---|
| Formulário de aplicação | `360px 1fr` | **config** | a config é uma lista longa de accordions · ganha `max-height: calc(100vh - 120px)` + `overflow-y: auto` |
| E-mail do alerta | 50/50 | **editor** | o `SiaTextEditor` tem altura fixa (18rem) e é o cartão de e-mail que cresce |

Só coloque `max-height`/`overflow` na coluna sticky se ela realmente não couber no viewport.
Um scroller interno cria uma segunda barra de rolagem e, no caso do editor da SIA, briga com
o grip `resize: vertical` nativo dele.

## Breakpoint

Empilha (`grid-template-columns: minmax(0, 1fr)`) e tira o sticky (`position: static`).
Escolha o ponto pela largura mínima real das duas colunas e **comente o motivo no arquivo**
(regra 4 de [`../design-system/responsive.md`](../design-system/responsive.md)):

- 1024px no formulário de aplicação
- 1200px no e-mail · com 50/50 é aí que cada metade chega a ~520px, onde a toolbar do editor
  começa a quebrar e o header do cartão de e-mail (padding de 48px) fica sem respiro

## Envelope

Um card só ao redor do grid. Duas formas, dependendo de já haver um seletor de seção:

- **Sem seletor** · `<ContentContainer padding="none"><InternalContainer>` e o grid dentro
  (formulário de aplicação).
- **Com seletor de seção** · `<SubHeader variant="tabs">` e o grid como `children`: o painel dele
  já é o card (superfície, borda, radius, padding 24px, shadow), então **não** aninhe num
  `ContentContainer` · daria card dentro de card (e-mail do alerta).

Em qualquer das duas, não faça a coluna de preview sangrar até a borda com fundo próprio: os dois
containers têm `border-radius` sem `overflow: hidden`, então o filho esquadreja o canto do card ·
e consertar isso exigiria mexer no CSS do pacote (invariante 12).
