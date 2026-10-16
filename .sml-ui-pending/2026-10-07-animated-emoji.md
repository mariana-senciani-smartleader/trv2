---
date: 2026-10-07
target: packages/components/src/AnimatedEmoji/ (novo)
summary: Componente `AnimatedEmoji` · os emojis animados das escalas de pesquisa (Sentimentos, Psicossocial, Satisfação), hoje GIFs soltos no Nutshell
---

## Por quê

As escalas com emoji do módulo Pesquisa (card 86ajbnkmd, prévia da pesquisa) usam
emojis animados. No Smartleader atual eles são GIFs em
`ng-app/static/img/research/emojis/<emoji_path>.gif`, com 256px e 1,4 a 1,6 MB cada,
e o nome vem do `emoji_path` de cada opção da escala (`ResearchScaleSeeder` da
api-smartleader).

O DS não tem emoji animado (o `ModuleLaunchOverlay` só anima emoji de texto do sistema
por CSS, decorativo). Sem componente, o Nutshell guarda os 5 GIFs reduzidos em
`public/assets/surveys/emojis/` (100px, 4 a 320 KB) e desenha com `<picture>` em
`src/modules/shared/surveys/components/respondent/SurveyEmoji.tsx`.

Eles vão aparecer em mais lugares (resultados por opção, card de pesquisa da home,
escolha de emoji no construtor da escala), então o lugar deles é o pacote.

## Status

**Não aplicado** no `../sml-ui`. O Nutshell compõe localmente (ver acima).

## Proposta

```tsx
export type AnimatedEmojiName =
  | 'loudly-crying'
  | 'worried'
  | 'expressionless'
  | 'smiling-with-smiling-eyes'
  | 'happy'; // + os outros `emoji_path` que o construtor oferece

export interface AnimatedEmojiProps {
  name: AnimatedEmojiName;
  /** Lado em px. Default 50 (o tamanho do modal de resposta). */
  size?: number;
  /** Texto pro leitor de tela · vazio = decorativo (o rótulo está ao lado). */
  alt?: string;
}
```

- Assets no pacote em 2x do maior tamanho usado, com quadro parado em PNG servido em
  `prefers-reduced-motion: reduce` (GIF não pausa por CSS).
- Considerar WebP animado ou Lottie no lugar do GIF: o GIF de 100px ainda pesa ~300 KB.
- Com isso publicado, `SurveyEmoji` sai e os arquivos de `public/assets/surveys/emojis/`
  podem ser removidos (conferir antes se outra branch referencia).
