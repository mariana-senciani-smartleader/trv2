---
date: 2026-11-04
target: packages/components/src/charts/BarChart.tsx
summary: BarChart sem yMax · série em percentual perde a referência do 100%
status: pending
---

## O que falta

O topo do eixo Y do `BarChart` é sempre derivado dos dados (arredondado para um
valor "redondo" pela régua de ticks, e com folga extra quando `showValues` está
ligado). `BarChartProps` tem `yTickCount` e `formatYTick`, mas nada que fixe
esse topo.

## Onde doeu

`src/modules/admin/performance/components/dashboard/CyclePaceCard.tsx`
(Nutshell) · "Evolução das finalizadas": a série é o percentual acumulado de
avaliações concluídas no ciclo, e a pergunta que o bloco responde é "quanto
falta para o fim". O 100% precisa estar na régua sempre, e hoje ele só aparece
quando o arredondamento cai nele por sorte. No ciclo de exemplo (máximo 56%) o
topo deu 100% e ficou certo; num ciclo em 25% o topo cai para perto de 30% e a
última barra desenha quase cheia, dizendo "chegamos lá" quando faltam três
quartos.

Por ora o card liga `showValues`, então o número aparece em cima de cada barra.
Resolve a leitura, não a primeira impressão.

## Proposta

```ts
interface BarChartProps {
  /** Topo fixo da escala Y. Sem isso, o topo vem do maior valor da série.
   *  Para série em percentual de um alvo conhecido, `yMax={100}`. */
  yMax?: number;
}
```

Valor abaixo do maior dado deve ser ignorado (ou elevado até ele), para o
gráfico nunca cortar uma barra em silêncio.

## Enquanto não entra

`showValues` ligado em qualquer série percentual, para o número estar sempre
na tela.
