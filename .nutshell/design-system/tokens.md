---
title: Design tokens · light mode
updated: 2026-04-18
author: allan
tags: [design-system, tokens, colors, typography, spacing]
related: [dark-mode.md, typography.md, ../architecture/002-css-modules.md]
---

# Design tokens · light mode (`:root`)

Todos os tokens vivem em `src/styles/tokens.css`. O bloco `:root` é a base (light). Dark mode sobrescreve via `[data-theme="dark"]` (ver [dark-mode.md](dark-mode.md)).

Prefixo obrigatório: `--sl-` (evita conflito com libs externas).

## Colors

```css
/* Background */
--sl-bg-primary: #ffffff;
--sl-bg-secondary: #fafafa;

/* Text */
--sl-text-primary: #181d27;
--sl-text-secondary: #414651;
--sl-text-tertiary: #535862;
--sl-text-quaternary: #717680;
--sl-text-placeholder: #98a2b3;

/* Border */
--sl-border-primary: #d5d7da;
--sl-border-secondary: #e9eaeb;

/* Gray Scale (Light) */
--sl-gray-25: #fdfdfd → --sl-gray-950: #0a0d12

/* Brand (Blue): --sl-brand-25 (#f5faff) → --sl-brand-950 (#2c1c5f) */
/* Error (Red): --sl-error-25 → --sl-error-700 */
/* Warning (Orange): --sl-warning-25 → --sl-warning-700 */
/* Success (Green): --sl-success-25 → --sl-success-700 */
/* Orange: --sl-orange-500: #ef6820 */
```

## Typography

```css
--sl-font-family-display: 'Inter', sans-serif;
--sl-font-family-body: 'Inter', sans-serif;
--sl-font-regular: 400;  --sl-font-medium: 500;
--sl-font-semibold: 600;  --sl-font-bold: 700;
/* Display: 2xl (72px) → xs (24px) */
/* Text: xl (20px) → xs (12px) */
```

Mais detalhes em [typography.md](typography.md).

## Spacing

```css
--sl-spacing-xs: 4px → --sl-spacing-10xl: 128px
--sl-spacing-3-5xl: 28px  (único degrau intermediário · entre 3xl 24px e 4xl 32px)
```

## Border Radius

```css
--sl-radius-xs: 4px → --sl-radius-full: 9999px
```

## Layout

```css
--sl-container-max-width: 1440px;
--sl-sidebar-width: 95px;
--sl-topmenu-height: 66px;
--sl-subheader-height: 48px;
--sl-paragraph-max-width: 720px;
```

## Valor pedido vira token · e isso é dito

Quando o pedido traz um número cru que a escala de token cobre (padding, gap,
margin, raio, tamanho de fonte, cor), **aplica-se o token mais próximo** e
avisa-se no mesmo momento. O contrário é o que produziu os 618 hardcodes de cor:
ninguém escolheu fugir do sistema, o valor cru só entrou porque era o que estava
escrito no pedido.

Formato do aviso · uma linha, com o número pedido, o aplicado e a saída:

> Foi aplicado padding de 8px por ser token do DS (`--sl-spacing-md`). Se
> precisar de 9px mesmo, confirme.

**Valor fora da escala só entra com confirmação explícita** · "confirme" não é
"já apliquei e depois vemos". Confirmado, ele vira exceção registrada, do mesmo
jeito que as exceções de fonte e de cor.

### As escadas

| Escala | Valores |
| --- | --- |
| `--sl-spacing-*` | 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128 |
| `--sl-radius-*` | 4, 6, 8, 10, 12, 16, 20, `full` (9999) |
| `--sl-text-*` (tamanho) | 12, 14, 16, 18, 20 |
| cor | a paleta inteira deste arquivo · o mais próximo se decide por distância perceptual, não por hex parecido |

**Dívida que chega por merge entra no teto com o número que tem.** Em 17/09/2026
o merge com a `main` trouxe a tela de login nova, com 25 cores fixas em dois
arquivos · eles entraram no `CEILING` com esse número, não foram corrigidos. A
catraca continua valendo (não podem piorar) e o conserto fica pra quem mexer na
tela. Corrigir código recém-aprovado de outra frente dentro de um PR de
infraestrutura é o tipo de coisa que transforma revisão de 10 minutos em uma
hora.

**Empate resolve pro menor**, dizendo que houve empate: 10px de padding fica em
8px, não em 12px, e o aviso cita os dois. Apertar é menos arriscado que afastar ·
espaço a mais quebra alinhamento de grade, espaço a menos raramente quebra algo.

### Onde a regra NÃO vale

Número que não é do vocabulário do DS não tem token mais próximo, e forçar um
seria pior que o valor cru:

- **Coordenada de posicionamento medida** · as abas de dev em `bottom: 28px` e
  `83px` saem do centro do ícone do item do menu, não de uma escala de espaço.
- **Geometria de componente** · `width: 26px` de uma aba, `1px` de borda.
- **Unidade relativa** · `%`, `vw`, `vh`, `translateX(-100%)`.
- **Tempo e z-index** · duração de transição, camada de empilhamento.

A pergunta que separa: *"esse número descreve espaço, cor, raio ou texto do
sistema, ou descreve a geometria desta peça?"* O primeiro tem token. O segundo
tem motivo, e o motivo vai no comentário.

## Sombra · a escala vem do pacote, não deste arquivo

`--sl-shadow-xs/sm/md/lg/xl/2xl/3xl/focus/none` são definidos em
`@smartleader/ui-tokens` (`legacy-tokens.css` para o claro, `tokens.css` para o
escuro, ambos importados no `src/main.tsx`), e **não** em `src/styles/tokens.css`.

Vale o aviso porque é fácil concluir o contrário: `grep` em
`node_modules/@smartleader/ui` encontra os tokens sendo **usados**
(`box-shadow: var(--sl-shadow-sm)`) e nunca definidos · a definição mora no
pacote vizinho. Em 01/12/2026 essa leitura levou a redefinir a escala inteira no
Nutshell; o valor computado no navegador denunciou (`--sl-shadow-sm` resolvia
para um valor que ninguém tinha escrito aqui), e a duplicata foi removida.
**Sombra se confere no computed style, não no grep**: token redefinido não dá
erro, só perde na cascata em silêncio.

## Regras

- **NUNCA** hardcode cores, spacing, font-sizes ou radius em componentes. Usar sempre `var(--sl-*)`.
- **Exceção justificada**: cores fixas sobre fundos que não mudam com tema (ex: SIA button usa `color: #fafafa` fixo porque fica sobre fundo escuro em ambos os temas). Sempre comentar o porquê.
- **Superfície externa simulada**: o preview de e-mail (`EmailShell`, `EmailPreview`, `BirthdayEmailPreview`) e o celular do push (`NotificationPhonePreview`) usam a cor do destino (cliente de e-mail, iOS), que não muda com o tema do app · estão no `CEILING` do `check-colors` com o número que têm (PR #42, e PR #82 para o corpo do e-mail de aniversário). O que falta no DS para isso virar token é um escopo de tema claro (`[data-theme="light"]`), registrado em `.sml-ui-pending/2026-10-05-light-theme-scope.md`.
- Customização futura (light mode only): tokens `--sl-topmenu-bg`, `--sl-topmenu-border-bottom` serão configuráveis por cliente. Dark mode sempre fixo.

## Guardrail · `check:colors`

`npm run check:colors` (em `predev` e `prebuild`) falha quando entra **cor fixa
nova** no CSS: `#rrggbb`, `rgb(` ou `hsl(`.

**Teto por arquivo, não allowlist binária.** Cada arquivo herdado tem um número ·
quantas cores fixas ele tinha em 07/09/2026. Passar do número falha; arquivo fora
da lista tem teto zero. Assim a dívida existente não trava ninguém e também não
cresce, e o teto **só anda pra baixo**: quem limpar um arquivo baixa o número, ou
apaga a linha se zerou.

A medição que motivou: **618 cores fixas em 30 arquivos**, metade delas num só
(`smartapps/styles/smartappDetail.module.css`, 295). No mesmo dia, `font-family`
hardcoded fora da allowlist: **zero**. A diferença entre os dois números é que a
fonte tinha guardrail desde sempre e a cor não tinha nada.

Por que isso importa além da estética: **cor fixa ignora o tema**. O dark mode
troca o valor do token, não o literal escrito no arquivo · cada hardcode é um
pedaço de tela que fica igual nos dois modos.

Dois pontos cegos, escritos de propósito:

- **`rgba(`** não é verificado · são 520 usos, quase todos sombra e overlay com
  alpha, onde os tokens não cobrem. Incluir seria pedir uma migração que não existe.
- **Cor inline em TSX** (`style={{ color: '#fff' }}`) também não · são 636
  ocorrências em 41 arquivos, mas a maioria é `fill` de SVG ilustrativo e dado de
  mock com cor de marca. Separar exige trabalho ainda não feito.
