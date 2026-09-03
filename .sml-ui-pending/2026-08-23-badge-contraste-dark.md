---
date: 2026-08-23
target: packages/tokens/src/themes/dark.css (rampas semânticas) + packages/components/src/Badge
summary: Badge `pill-color` reprova contraste no tema escuro · texto 700 sobre fundo 100
---

## Problema

O `Badge` com `type="pill-color"` (default) monta fundo com o tom **100** e texto
com o tom **700** da rampa semântica. Isso pressupõe "100 claro, 700 escuro", o
que só vale no tema claro. No tema escuro os dois tons são escuros, e o texto
quase desaparece.

Medido no app, tema escuro, `Badge color="error" size="sm"` (12px):

| camada | token | valor | |
|---|---|---|---|
| texto | `--sl-error-700` | `#b42318` | |
| fundo | `--sl-error-100` | `#3d1e22` | |
| **contraste** | | **2.27:1** | reprova · mínimo WCAG AA 4.5:1 pra 12px |

Trocar o texto pro tom 500 (`#e5534b`) sobe pra **4.03:1** · continua reprovando
em 12px. Ou seja, não é escolha de cor do consumidor: a rampa escura não tem par
válido pro padrão que o componente usa.

Vale para as outras cores semânticas com a mesma estrutura (`warning`, `success`).

## Direção sugerida

Duas opções, decisão de design:

1. **Inverter o mapeamento no tema escuro** · fundo no tom 100 (escuro, ok) e
   texto num tom claro da rampa (300 ou acima). No escuro, `--sl-error-300`
   precisa ser um vermelho claro.
2. **Ajustar a rampa escura** para que 700 seja o extremo CLARO no tema escuro,
   mantendo o mapeamento atual do componente. Mexe em mais lugares.

Não estou propondo diff porque a escolha muda a aparência de todos os badges do
produto · é chamada da designer.

## Contexto de descoberta

Auditoria de contraste do modal "Inserir metas em massa" (módulo de Metas,
Nutshell). O modal **usa** `Badge color="error"` na coluna "Motivo" da tabela de
resultado, seguindo o design aprovado da carga de indicações · então o problema
está visível no tema escuro até ser corrigido no pacote. Nada foi restilizado
localmente (invariante 12).

## Achados vizinhos, MESMA auditoria, fora deste arquivo

Nenhum tem diff proposto: os três são escolha de token/paleta, e mudar qualquer
um mexe na aparência de todo o produto · é chamada da designer.

1. **`Button variant="primary"`, tema escuro** · branco (`#ffffff`) sobre
   `--sl-brand-600` (`#4b93e6`) = **3.17:1**, reprova pra rótulo de 14px
   semibold. Afeta todo botão primário do produto no escuro.

2. **`Table`, rótulo de cabeçalho (`.thLabel`)** · reprova nos DOIS temas, e
   passa raspando no claro:

   | tema | contraste | |
   |---|---|---|
   | claro | **4.37:1** | reprova · falta pouco pro 4.5 |
   | escuro | **3.04:1** | reprova com folga |

   Texto de 12px, então o mínimo é 4.5:1. Um tom mais escuro no claro e mais
   claro no escuro resolve · hoje o header fica mais apagado que o conteúdo da
   própria linha, o que também é estranho de hierarquia.
