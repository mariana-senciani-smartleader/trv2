---
date: 2026-09-03
target: packages/components/src/AppShell/AppShell.module.css (classe `.body`)
summary: O `.body` do AppShell precisa de `min-height: 0` · sem isso o `.content` (overflow-y:auto) não rola quando o módulo é mais alto que o viewport
---

## Problema

O AppShell foi feito pra rolar SÓ na área de conteúdo (`.content`, `overflow-y: auto`), com topbar e sidebar fixos. A cadeia de altura é:

```
.shell   { height: 100%; display: flex; flex-direction: column }
.body    { flex: 1; display: flex; padding-top: var(--sl-topmenu-height) }  ← FALTA min-height: 0
.main    { flex: 1; min-height: 0; display: flex; flex-direction: column }   ← já tem
.content { flex: 1; overflow-y: auto }
```

Como `.body` é um flex item sem `min-height: 0`, o valor efetivo é `min-height: auto`, que NÃO deixa o item encolher abaixo do tamanho do conteúdo (bug clássico de flexbox). Com um módulo mais alto que o viewport, o `.body` cresce até a altura do conteúdo, o `.main` estica junto, o `.content` cresce e **não rola**. A janela passa a rolar no lugar e, como topbar/sidebar são fixos e o shell é `height: 100%`, aparece uma **área branca** ao rolar.

Reproduz no módulo de Metas (`/goals/list`) importando muitas metas (ex. 137 cards): a lista não rola e some numa área branca ao tentar rolar.

## Diff sugerido

```css
.body {
  min-height: 0; /* deixa o .content (overflow-y:auto) rolar */
}
```

## Motivo do arquivo

Enquanto não aplicado no pacote, o Nutshell aplica uma ponte local temporária em
`src/styles/sml-ui-bridges.css` (`[class*='_body_1mitb_'] { min-height: 0 }`),
importada por último no `main.tsx`. É exceção documentada ao invariante #12.
Remover a ponte quando este fix entrar no sml-ui e o pacote for atualizado.
