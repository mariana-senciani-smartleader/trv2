---
title: MultiSelect · painel vira pra cima e cobre o header fixo
status: pending
origin: nutshell · editor de curso (Treinamento), campo Categorias
created: 2026-11-30
---

# O painel do `MultiSelect` sobe por cima do header quando falta espaço abaixo

Vale também pro `Select` · os dois usam o mesmo painel (`_panel_…`,
`position: fixed; z-index: 1000`).

## Reprodução

1. Abrir o editor de curso (`/studio/course/:id`), etapa "Sobre o curso".
2. Deixar a viewport com altura curta (~620px) · o campo "Categorias" fica na
   metade de baixo.
3. Abrir o `MultiSelect` de Categorias (6 opções).
4. O painel abre **pra cima**, começa dentro da barra do topo e passa por cima
   do header fixo do editor (Rascunho/Publicado · Pré-visualizar · Publicar).

Medido no momento do bug:

```js
window.innerHeight            // 622
trigger.getBoundingClientRect()  // top 331, bottom 357
// espaço abaixo do campo até o fim da viewport:
622 - 357                     // 265px
// painel pedido:
panel.style.maxHeight         // "310px"  (altura real usada: 273px, 6 itens)
// 265 < 273  →  floating-ui vira pra cima:
panel.style                   // position: fixed; z-index: 1000; bottom: 304px
panel.getBoundingClientRect() // top 45, bottom 318  (top 45 = dentro do TopMenu)
```

O painel não cabe abaixo por **8px**. Em vez de encolher pra caber, o DS vira o
painel pra cima; virado, ele cobre o header fixo (que tem `z-index` menor).

## Por que dói

Lê como bug de layout: um bloco branco com as opções aparece flutuando sobre o
header, escondendo os botões do topo e o próprio campo. Quem vê não associa a
"faltou 8px abaixo". Acontece em qualquer tela baixa, e o editor de curso tem
header fixo justamente na faixa que o painel invade.

## Proposta

No painel compartilhado de `Select`/`MultiSelect`, priorizar **encolher pra
caber** antes de virar. Com `@floating-ui/react` (já é dependência):

```ts
middleware: [
  offset(6),
  flip({ padding: HEADER_SAFE_PADDING }),   // só vira se nem encolhendo couber
  size({
    padding: HEADER_SAFE_PADDING,           // nunca encostar no topo/header
    apply({ availableHeight, elements }) {
      Object.assign(elements.floating.style, {
        maxHeight: `${Math.max(MIN_PANEL_H, availableHeight)}px`,
      });
    },
  }),
]
```

Assim, com 265px abaixo e 273px de conteúdo, o painel fica **abaixo** do campo
com 265px e scroll interno · não vira nem cobre o header. Quando virar for
inevitável (campo colado no rodapé), o `padding` do `flip`/`size` garante a
folga do topo pra não invadir a barra fixa.

Alternativa mínima, se mexer no middleware for grande demais agora: expor uma
prop `menuPlacement?: "auto" | "bottom" | "top"` (default `auto`) pra quem está
num layout com header fixo poder travar `bottom`. Menos robusto que o `size`,
mas desbloqueia o consumidor.
