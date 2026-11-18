# Paleta categórica de gráfico no DS

**De onde veio:** revisão de DS do PR #114 (Dashboard de Desempenho), 17/11/2026,
item "3º finalizado tão escuro quanto o atual, no claro".

## O problema

O `@smartleader/ui` não tem tokens de série de gráfico. Quem precisa de mais de
duas séries monta a paleta com a escala de UI (`brand-*`, `gray-*`), e essa
escala não foi feita para isso: ela foi feita para texto, borda e fundo, onde o
que importa é o contraste contra o fundo, não entre si.

Duas consequências medidas no Histórico entre ciclos:

1. **Metade da escala não vira com o tema.** `brand-300`, `400` e `500` resolvem
   o MESMO hex no claro e no escuro (`brand-300` é `#84caff` nos dois). Usados
   como série, no escuro ficavam mais luminosos que o próprio `brand-600` do
   ciclo atual (`#4b93e6`) · o finalizado gritava mais alto que a referência.
2. **Os que viram não bastam para três séries.** Varri os tokens que passam a
   regra "o passado tem de ser menos proeminente que o atual nos dois temas"
   (no claro, mais claro; no escuro, mais escuro). Sobram seis. **Nenhum trio
   entre eles separa as quatro séries por luminância nos dois temas.** O melhor
   disponível (`gray-200`, `brand-200`, `gray-400`) deixa o par passado × passado
   em 0,025 de diferença de luminância no escuro.

## O que falta

Uma escala categórica própria, pensada para séries lado a lado:

- N tons (6 a 8 cobrem o que a gente desenha hoje) com **separação de luminância
  garantida entre vizinhos nos dois temas**, não só contra o fundo;
- ordem estável, para que a série 1 seja sempre a série 1;
- distinção que não dependa só de matiz · pensando em deficiência de visão de
  cores e em impressão em cinza;
- de preferência, um tom "de destaque" separado, para o caso comum de "um item é
  o foco e os outros são contexto" (é exatamente o Histórico: o ciclo atual
  contra os finalizados).

## Quem está esperando

- **Desempenho · Histórico entre ciclos**
  (`performance/components/dashboard/CycleHistoryCard.tsx`), com a tabela de
  luminâncias medida no comentário do arquivo. O teto de 3 ciclos é hoje uma
  decisão de produto, mas a paleta é parte do porquê de ele não poder subir.
- Qualquer gráfico de mais de duas séries que vier depois.

## Enquanto não cai

A regra que vale: medir a luminância dos dois temas antes de escolher, e lembrar
que "diferente" não é o mesmo que "menos proeminente" · num fundo branco o mais
escuro grita, num fundo escuro o mais claro grita, e o mesmo token troca de lado.
