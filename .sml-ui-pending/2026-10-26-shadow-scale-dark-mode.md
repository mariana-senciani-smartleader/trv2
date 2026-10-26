---
title: Escala de sombra é light-only · some no dark mode
date: 2026-10-26
origin: revisão de DS do Bruno no PR #22 (OKR V2) · item "tokens inventados" e "sombras em rgba"
author: Raphael + Claude
target: packages/tokens (@smartleader/ui-tokens) · legacy-tokens.css
status: proposta · medida no Nutshell, com valores prontos
summary: os 7 tokens --sl-shadow-* têm o MESMO valor nos dois temas, numa cor (rgb 10,13,18) que é mais escura que o fundo do dark · a sombra desaparece
---

## O que foi pedido

A revisão pediu para trocar os tokens locais `--sl-shadow-card` / `--sl-shadow-card-hover`
do Nutshell pela escala do DS (`--sl-shadow-xs` … `--sl-shadow-3xl`). A troca **não pode
ser feita como está**: ela passa no guardrail e apaga a sombra no dark mode.

Este documento é a medição que sustenta isso, e a correção proposta.

## O problema

`legacy-tokens.css` (`@smartleader/ui-tokens` 0.27.1) **não tem bloco
`[data-theme="dark"]` nenhum**. Medido no app rodando, alternando o tema no `<html>`,
os sete tokens voltam byte a byte iguais nos dois temas:

| token | light **e** dark |
|---|---|
| `--sl-shadow-xs` | `0 1px 2px rgba(10, 13, 18, 0.04)` |
| `--sl-shadow-sm` | `0 1px 3px rgba(10, 13, 18, 0.08)` |
| `--sl-shadow-md` | `0 4px 6px -1px rgba(10, 13, 18, 0.08), 0 2px 4px -2px rgba(10, 13, 18, 0.06)` |
| `--sl-shadow-lg` | `0 10px 15px -3px rgba(10, 13, 18, 0.08), 0 4px 6px -4px rgba(10, 13, 18, 0.06)` |
| `--sl-shadow-xl` | `0 20px 25px -5px rgba(10, 13, 18, 0.08), 0 8px 10px -6px rgba(10, 13, 18, 0.06)` |
| `--sl-shadow-2xl` | `0 25px 50px -12px rgba(10, 13, 18, 0.20)` |
| `--sl-shadow-3xl` | `0 35px 60px -15px rgba(10, 13, 18, 0.30)` |

A cor é sempre `rgb(10, 13, 18)` · quase preto. Isso é o certo sobre branco e **inerte
sobre o fundo do dark**, que no Nutshell é `#1a1d23` (`--sl-bg-primary`) e `#22262e`
(`--sl-bg-secondary`): a sombra é mais escura que o fundo por tão pouco que, nas
opacidades da escala, o resultado composto não muda de cor.

## Medição · diferença máxima por canal entre o fundo e o fundo com a sombra por cima

| situação | fundo | com a sombra | Δ por canal |
|---|---|---|---|
| light · sobre branco @ 0.04 | `#ffffff` | `#f5f5f6` | **10** |
| light · sobre branco @ 0.08 | `#ffffff` | `#ebecec` | **20** |
| dark · sobre `--sl-bg-primary` @ 0.04 | `#1a1d23` | `#191c22` | **1** |
| dark · sobre `--sl-bg-primary` @ 0.08 | `#1a1d23` | `#191c22` | **1** |
| dark · sobre `--sl-bg-secondary` @ 0.08 | `#22262e` | `#20242c` | **2** |

Um a dois níveis de canal não é sombra fraca: é sombra ausente. E não é só o Nutshell ·
**todo componente do DS que usa a escala perde a elevação no dark**, porque o valor vem
do mesmo lugar.

## Correção proposta

Acrescentar o bloco dark no `legacy-tokens.css`, do mesmo jeito que o tema dark do
DS 4.0 já faz com cor. No dark a sombra não escurece o fundo (ele já é escuro): ela
precisa de **preto puro com opacidade maior**, que é como a elevação se lê sobre
superfície escura.

Valores que o Nutshell usa hoje e que já foram validados em tela nos dois temas (eles
são os `--sl-shadow-card` / `--sl-shadow-card-hover` locais, na faixa `xs`/`sm`):

```css
[data-theme="dark"] {
  --sl-shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.30);
  --sl-shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.40);
  --sl-shadow-md:
    0 4px 6px -1px rgba(0, 0, 0, 0.45),
    0 2px 4px -2px rgba(0, 0, 0, 0.30);
  /* lg / xl / 2xl / 3xl seguem a mesma lógica · a geometria (offset e blur) não muda,
     só a cor e a opacidade. */
}
```

⚠️ **Só a cor e a opacidade mudam.** Offset, blur e spread são a mesma escala · o que
muda entre os temas é como a luz se comporta, não a altura do objeto.

## Enquanto isso, no Nutshell

- `src/styles/tokens.css` mantém `--sl-shadow-card` e `--sl-shadow-card-hover` **com
  bloco dark próprio**. São os "tokens inventados" que a revisão apontou · eles existem
  exatamente porque a escala do DS não serve no dark. Quando este documento virar código,
  os dois saem e os consumidores passam pra escala.
- Consumidores hoje: `overview.module.css` (3 hovers de card), `tree-cards.module.css`,
  `multi-select-filter.module.css`, `reportTableModel.module.css`.
- `sia-textarea.module.css` segue com valor cru nos dois temas · é elevação de POPOVER
  (`0 8px 24px`), que na escala do DS seria `--sl-shadow-xl`, e por isso espera o mesmo
  fix.

## Relacionado

`.sml-ui-pending/2026-06-03-legacy-tokens-dark-mode.md` descreve o mesmo arquivo sem
dark, mas pelo lado das COR (`--sl-color-*`). Revalidado em 26/10/2026 contra ui 0.30.1
e ui-tokens 0.27.1: dos 60 `--sl-color-*` que o CSS do DS consome, 38 o `ui-tokens` não
emite, e 36 resolvem vazio no app. **Os dois documentos pedem a mesma coisa do mesmo
arquivo** e provavelmente devem ser resolvidos juntos.
