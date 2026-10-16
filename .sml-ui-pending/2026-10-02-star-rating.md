---
date: 2026-10-02
target: packages/components/src (StarRating) → componente novo
summary: fileira de estrelas de nota, hoje local no Nutshell (card de colaborador)
---

## Situação

O card de colaborador da tela de Equipe mostra a nota geral (0 a 5) como
fileira de estrelas. O DS não tem nada parecido · o `SparkleStars` é
decorativo, não é indicador de valor. Vive em
`modules/shared/team/components/StarRating.tsx`.

## Diff

```diff
+ export interface StarRatingProps {
+   /** Nota de 0 a `max` · aceita fração. */
+   value: number;
+   /** Default 5. */
+   max?: number;
+   /** Tamanho da estrela em px · default 16. */
+   size?: number;
+ }
```

## Motivo · as duas armadilhas que ele já resolve

**1 · O corte vai em px e cai sempre em cima de uma estrela**, nunca no vão
entre duas. A implementação é um par de fileiras sobrepostas (contorno
embaixo, preenchida em cima, cortada por `overflow`). Com largura
proporcional crua, 4,3 cortava a quinta estrela em 30% e 3,6 cortava a quarta
no meio do vão de 2px · sobrava um caco solto, que lê como defeito de render
e não como nota. A conta certa é
`inteiras × (tamanho + vão) + (meia ? tamanho / 2 : 0)`, com a fração
arredondada pra meia mais próxima (< 0,25 desce; < 0,75 vira meia; o resto
sobe).

**2 · As duas fileiras precisam de `flex: none`**, nos dois níveis (a fileira
dentro do recorte e cada `svg` dentro da fileira). A fileira preenchida vive
numa caixa mais estreita que ela, e a regra do flex é **encolher** o que não
cabe, não cortar · sem isso as cinco estrelas se espremem umas sobre as
outras em vez de as que faltam ficarem escondidas. Quem corta é o
`overflow: hidden`, e ele só funciona quando nada dentro cede largura.

O wrapper também precisa de `width: max-content`, senão o recorte toma o
container inteiro como base.
