---
date: 2026-10-06
target: packages/components/src/MultiSelect/MultiSelect.tsx
summary: MultiSelect · modo de contagem ("1 selecionado" / "N selecionados") no lugar dos chips
---

## Por quê

No relatório "Resultados com comentários" (Pesquisas, card 86ajjk90g) o filtro de
perguntas tem opções longas ("Você recomendaria a empresa como um bom lugar para
trabalhar?"). O `MultiSelect` desenha **um chip por item com o `label` inteiro** e,
no `chipOverflow="inline"`, o primeiro chip entra sempre, mesmo maior que o campo
(`if (o + t > a && s > 0) break`) · o chip estoura o gatilho.

O Victor definiu o comportamento: dentro do campo, uma badge só, com a contagem ·
"1 selecionado", "2 selecionados".

Hoje o Nutshell compõe isso localmente
(`src/modules/shared/surveys/components/QuestionFilter.tsx`): `Popover` + `Checkbox`
+ `Tag color="brand"`, com um gatilho que copia a cara do campo do DS (borda, raio,
40px, anel brand). É a cópia que este pedido elimina.

## Status

**Não aplicado** no `../sml-ui`.

## Proposta

```diff
-  chipOverflow?: "wrap" | "inline";
+  chipOverflow?: "wrap" | "inline" | "count";
+  /** Texto da badge no modo `count` · default `(n) => n === 1 ? "1 selecionado" : `${n} selecionados``. */
+  countLabel?: (count: number) => string;
```

No modo `count`: com seleção, o gatilho mostra **uma** badge (mesmo visual do chip)
com `countLabel(n)` e o X limpa tudo; sem seleção, o placeholder. O painel não muda
(checkboxes, `selectAll`, busca).

## Quando publicar

`NpsCommentsReport` volta a usar
`<MultiSelect chipOverflow="count" selectAll … />` e `QuestionFilter.tsx` +
`QuestionFilter.module.css` são apagados.
