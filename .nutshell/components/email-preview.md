---
title: EmailPreview · shared
updated: 2026-09-02
author: claude
tags: [components, shared, email, preview, rich-text]
related: [../patterns/editor-preview.md, ../modules/birthday-alerts.md, ../conventions/css.md]
---

# EmailPreview · shared

`src/components/shared/EmailPreview/`. Cartão mock de e-mail (Figma 130-16367): header navy com
a marca, assunto, corpo e footer. Nasceu dentro do recrutamento (`WorkflowConfigModal`) e virou
shared quando o Alerta para Aniversariantes passou a usar o mesmo cartão.

## API

```ts
subject: ReactNode          // ReactNode pra permitir destaque de placeholder
body?: readonly string[]    // corpo em linhas de texto puro · uma linha = um <p>
bodyHtml?: string           // corpo em HTML (saída de editor rich text) · precede `body`
bodyFallback?: ReactNode    // mostrado quando não há corpo
```

Dois modos de corpo de propósito: `body` serve os templates estáticos do recrutamento,
`bodyHtml` serve o que sai do `SiaTextEditor`.

## Cores são literais, e isso é intencional

O cartão **não flipa no dark mode** · e-mail é sempre claro. Navy, laranja, cinzas do corpo e
do footer são literais comentados no topo do CSS, exceção prevista em
[`../conventions/css.md`](../conventions/css.md). Consequência: o chip de variável, que o
`@smartleader/ui` estiliza com tokens `--sl-brand-*` (que viram no dark), é re-declarado dentro
do cartão com os valores light congelados.

## Peças auxiliares

- `prepareEmailHtml(html)` · poda tags/atributos executáveis e embrulha placeholder solto
  (`{name}` digitado à mão) no mesmo `span[data-sia-variable]` que o chip do editor serializa.
  Devolve `{ html, isEmpty }`. Duas armadilhas resolvidas dentro dele: `RegExp` com flag `g` tem
  `lastIndex` stateful (nova instância por teste) e não se muta o DOM durante a caminhada do
  `TreeWalker` (coleta primeiro, substitui depois).
- `VariableText` · mesma coisa pro assunto, que é texto puro e não passa por
  `dangerouslySetInnerHTML`.
- `.prose` no CSS · escala transplantada do bloco `.content` do `SiaTextEditor` pra que o
  preview leia igual ao editor. **Não copie a regra `.content code`**: ela tem `font-family`
  hardcoded e o `npm run check:fonts` reprova (invariante 15).

## Gotchas

- Este é o **único `dangerouslySetInnerHTML` do repo**. É aceitável porque o HTML vem do schema
  fechado do Tiptap e passa pelo `prepareEmailHtml` · o comentário no ponto de uso registra isso.
- O reset global zera `list-style` em `ul`/`ol` (`src/styles/global.css`) · o `.prose` re-declara
  `disc`/`decimal`, senão as listas do editor chegam sem marcador.
