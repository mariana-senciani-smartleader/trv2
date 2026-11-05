---
date: 2026-10-02
target: packages/components/src/legacy/progress-circle (ProgressCircle) → Tier 1
summary: promover o ProgressCircle a Tier 1 com cor por faixa, pra matar os anéis locais do Nutshell
---

## Situação

O perfil do colaborador e a tela de Equipe precisaram de dois anéis de
progresso e ambos nasceram locais no Nutshell, porque o `ProgressCircle`
hoje é **legacy** (`dist/legacy/progress-circle`), não está no NutBook e não
cobre o que as telas pediam:

| Local, no Nutshell | Onde | O que faz que o `ProgressCircle` não faz |
|---|---|---|
| `ProgressRing` | `modules/shared/profile/components/completion` | anel cheio com percentual no centro, tamanho e espessura livres |
| `GaugeMeter` | `modules/shared/team/components` | meio arco com **cor por faixa** (erro / alerta / sucesso) no traço **e** no número |

A API atual é `{ progress, label, size: xxs..lg, shape: circle|halfCircle }`.

## Diff

```diff
  export interface ProgressCircleProps {
    progress?: number;
    label?: boolean;
    size?: ProgressCircleSize;
    shape?: ProgressCircleShape;
+   /** Cor do traço. `auto` aplica o semáforo por faixa de valor. */
+   tone?: 'brand' | 'auto' | 'success' | 'warning' | 'error';
+   /** Espessura do traço · default por `size`. */
+   stroke?: number;
+   /** Conteúdo no centro (sobrepõe o `label`). */
+   children?: ReactNode;
  }
```

Mais: sair de `legacy/` pra Tier 1, com CSS Modules + tokens `--sl-*`,
dark-safe, e entrada no NutBook.

## Motivo

**A cor tem que viver no traço e no número.** Com 0% não sobra arco pra
pintar, e 0% é o estado mais comum da tela de Equipe (a maioria dos
colaboradores está zerada) · se a cor ficasse só no traço, o card perderia o
sinal exatamente quando ele mais importa. Faixas usadas: < 34% erro, < 67%
alerta, daí pra cima sucesso.

**O número mora dentro do vão do arco.** A largura útil ali é
`2·√(r² − dy²)`. Com raio 26 e `text-xs`, "86,40%" (47px) encostava nos dois
lados do traço · o `GaugeMeter` usa raio 30 justamente por isso. Vale o
`ProgressCircle` conferir se os `size` atuais comportam rótulo com duas casas
decimais e sinal de porcentagem.

Enquanto isso não existe, os dois anéis seguem locais no Nutshell. A troca é
direta quando a prop entrar.
