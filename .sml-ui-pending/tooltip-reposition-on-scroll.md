---
title: Tooltip · painel não acompanha o trigger no scroll
status: pending
origin: nutshell · selo de perfil completo (task 86agmc1xx)
created: 2026-09-09
---

# O painel do `Tooltip` descola do trigger quando a página rola

## Reprodução

1. Abrir um `Tooltip` por hover.
2. Rolar a página (sem tirar o mouse do trigger).
3. O painel fica parado na viewport enquanto o trigger sobe.

Medido no Nutshell, no selo de perfil completo:

```js
// tooltip aberto, antes de rolar
arrow.top - trigger.bottom  // 10px
window.scrollBy(0, 120)
arrow.top - trigger.bottom  // 130px
```

O vão cresce exatamente o tanto que se rolou. O painel é `position: fixed` com
`top`/`left` inline calculados **uma vez**, na abertura.

## Por que dói

Visualmente lê como bug de layout: o bico do tooltip fica flutuando no meio do
conteúdo, apontando pra lugar nenhum. Quem vê não associa a scroll.

## Proposta

Usar `autoUpdate` do `@floating-ui/react` (o pacote já depende dele · o
`Popover` e o `DropdownMenu` usam), que reposiciona em scroll, resize e mudança
de layout:

```ts
useEffect(() => {
  if (!open) return;
  return autoUpdate(referenceEl, floatingEl, update);
}, [open, referenceEl, floatingEl]);
```

Alternativa mais barata, se `autoUpdate` for pesado demais pra um tooltip:
fechar no scroll (é o contorno local hoje, em
`ProfileCompleteBadge.tsx`), mas isso é remendo · o certo é acompanhar.

## Também vale registrar

O `Tooltip` expõe `open` mas **não** expõe `onOpenChange`. Quem precisa
controlar o estado (pra fechar no scroll, por exemplo) tem que reimplementar os
handlers de hover/foco no próprio trigger. Um `onOpenChange` resolveria.
