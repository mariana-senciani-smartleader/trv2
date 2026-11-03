---
date: 2026-10-19
target: packages/components/src/Badge/Badge.module.css
summary: Badge espremido perde o padding e o texto encosta na borda
origin: nutshell · validação das indicações, selo "Avaliação cruzada" (card 86ajjhzty)
---

## O caso

Numa célula de tabela de 160px (123px de conteúdo), o `Badge` `size="sm"` com
`icon="icon-leading"` e o texto "Avaliação cruzada" encolheu de 135px para 123px.
Os filhos (ícone 12px + texto 105px + gap 4px) não encolhem, então quem some é o
padding de 6px de cada lado: o texto passa por cima do respiro e encosta na borda.

Medido no Chrome: `width: max-content` = 134,6px, `width: min-content` = 122,6px.
Como item flex (dentro do trigger do `Tooltip` ou de qualquer wrapper flex do
consumidor), o `min-width: auto` resolve para o tamanho do conteúdo sem o padding
e o `flex-shrink: 1` padrão deixa o badge encolher até lá. O `Badge` nunca
trunca o texto (`white-space: nowrap`, sem ellipsis), então encolher só estraga o
desenho.

## Diff

```diff
 .badge {
   justify-content: center;
   align-items: center;
   gap: var(--sl-spacing-xs);
   ...
   white-space: nowrap;
   display: inline-flex;
+  /* Não encolhe: o texto não trunca, então espremer só come o padding. */
+  flex-shrink: 0;
 }
```

## Contorno no Nutshell (remover quando isto entrar)

`src/modules/admin/performance/indications/components/WarningFlag.tsx` embrulha o
selo num `<span className={styles.slot}>` com `flex-shrink: 0`.
