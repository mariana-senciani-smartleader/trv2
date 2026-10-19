---
date: 2026-10-07
target: packages/components/src/Modal/Modal.tsx
summary: Prop `bodyPadding="none"` no Modal · corpo de ponta a ponta, pra conteúdo que é uma tela inteira (prévia, embed)
---

## Por quê

A pré-visualização da pesquisa (card 86ajbnkmd) abre um `Modal size="full"` e, no
corpo, desenha a tela do colaborador. Nos tipos de tela inteira (Psicossocial, Clima,
Engajamento, Satisfação) essa tela tem que encostar nas bordas do corpo · o Victor pediu
sem respiro em volta.

O corpo do `Modal` tem `padding-top: --sl-spacing-xl`, `padding-bottom:
--sl-spacing-xl` e `--sl-spacing-3xl` dos lados (`.body` + `.bodyScrollable`), sem prop
pra desligar. O Nutshell compensa com margem negativa nos mesmos tokens, no próprio
palco (`src/modules/shared/surveys/components/SurveyPreviewModal.module.css`,
`.stage[data-presentation='player']`). Funciona, mas é conta acoplada ao padding do
pacote: se ele mudar, a prévia volta a ter respiro (ou passa a vazar).

## Status

**Não aplicado** no `../sml-ui`. O Nutshell compõe localmente (ver acima).

## Diff

```diff
 export interface ModalProps {
   ...
+  /**
+   * `none` tira o padding do corpo (os 16px em cima/embaixo e 24px dos lados), pra
+   * conteúdo que é uma tela por si só · pré-visualização, iframe, editor. Header e
+   * ações continuam com o padding de sempre. Default `default`.
+   */
+  bodyPadding?: "default" | "none";
 }
```

```css
.bodyFlush {
  padding: 0;
}
```

Com isso publicado, o palco da prévia perde a margem negativa e passa
`bodyPadding="none"` no `Modal`.
