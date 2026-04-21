---
title: NewsPop
updated: 2026-04-20
author: Allan Mineiro
tags: [components, shell, news, popover, animation]
related: [top-menu.md, ../patterns/animations.md, ../architecture/005-dev-mode.md]
---

# NewsPop · pop de novidades ancorado no megafone

Card de novidades que aparece uma vez por sessão, ancorado no botão Avisos (megafone) do TopMenu. Três variantes escolhidas aleatoriamente no mount: `image`, `gif`, `video`.

## Onde vive

- Componente: `src/components/news/NewsPop.tsx` + `NewsPop.module.css`
- Contexto: `src/contexts/NewsPopContext.tsx` · `NewsPopProvider` + `dismiss()` + `variant` randomizada
- Hook: `src/hooks/useNewsPop.ts`
- Ponto de integração: `src/components/layout/TopMenu.tsx` · dentro de `.newsAnchor` envolvendo o botão Avisos

## One-shot por sessão

Mesmo padrão do `DevModeContext`:

```ts
const STORAGE_KEY = 'sl-newspop-seen';
shouldShow()  // lê sessionStorage no init
dismiss()     // seta sessionStorage + fecha
```

Fecha ao clicar em X, "Entendi" ou tecla Escape. Persiste até o usuário abrir nova aba/janela.

## Timing de abertura

Não abre junto com o app · espera o [WhiteboardWelcomeModal](../architecture/005-dev-mode.md) fechar pra isolar visualmente a animação de entrada.

- Se o welcome modal foi dismissado nessa sessão · **2000ms** de delay após o dismiss
- Se o welcome nunca apareceu (fora do dev mode ou já dismissado antes) · **1500ms** de delay a partir do mount

Lógica em `NewsPopContext.tsx` · ref `welcomeEverShownRef` memoriza se o welcome chegou a aparecer; effect reagenda ao detectar `showWelcome` virando false.

## Variantes

| Variante | Media | CTAs | Observação |
|---|---|---|---|
| `image` | Mockup ilustrado (browser CSS + iPhone SVG) | Entendi · Conferir novidades | Badge "Novo" |
| `gif` | Sketch de app (sidebar + rows + pills) | Entendi · Conferir novidades | Badge "Novo" |
| `video` | Thumb 16:9 com play button | Conferir novidades · checkbox "Não mostrar novamente" | Hero SIA com gradient roxo, sem badge |

A variante `image` usa assets SVG exportados do Figma DS (node `3013:2740` em `L-Inicio`):
- `/public/assets/news/iphone-mockup.svg` · frame do iPhone com bezels e notch
- `/public/assets/news/browser-controls.svg` · 3 traffic lights macOS com inner shadow

O iPhone SVG tem viewBox 268.09 × 369.48 · o frame real está em (28.64, 28.64) tamanho 96.24 × 197.63. Pra renderizar ao tamanho real, o img ocupa 268 × 369 com offset `(-28, -28)` dentro de um container 96 × 198 com `overflow: hidden`. Drop shadow via `box-shadow` no container (o filter do SVG é clipado pelo overflow).

As demais variantes (gif, video) usam CSS puro.

## Animação · "Tilt, speak, release"

Coreografia sequenciada em 4 atos · CSS puro com delays absolutos a partir do mount do pop:

**Ato 1 · pegar o megafone** (0-520ms)
- `.iconMegaphoneAct` aplicada no SVG · rotate 0 → -15° (pegar) → hold -13/-14° (falando) → 0 (release)
- `transform-origin: 15% 85%` · pivô no grip (bottom-left do SVG) · a boca flare fica na direita
- Orientação do SVG: driver/grip à esquerda (x=0-6), mouth/flare à direita (x=16-22)

**Ato 2 · ondas de voz** (150-650ms, stagger)
- `.voiceWaves` wrapper posicionado à direita do botão (`left: 100%; margin-left: -2px`)
- 3 spans `.voiceWave1/2/3` · arcos quarter-circle via `clip-path: inset(0 0 0 55%)`, curvas abrindo para a esquerda (em direção à boca), tamanhos 10/14/18px
- Animação `voiceWave` · translateX(-4px) scale(0.6) → translateX(10px) scale(1.1) com fade
- Delays 150/230/310ms · todas com 340ms

**Ato 3 · ring erupt** (480-1200ms)
- `.pingRing` dentro do botão · círculo brand escala 0.6 → 2.6 com fade
- Delay 480ms · começa quando o megafone está voltando ao rest

**Ato 4 · pop entra** (600-1020ms)
- `.pop` com `transform-origin: top right`, escala 0.35 → overshoot 1.02 → settle
- `.caret` (740ms) aparece após o pop settle, completa o vínculo visual com o botão

Saída (`closing` state + setTimeout 240ms):
- Caret fade out 140ms
- Pop escala pra 0.5 + translate na direção do botão, 240ms

Total ~1020ms · feeling cinematográfico que comunica a origem (alguém pegou o megafone e anunciou).

`prefers-reduced-motion` zera todas as durações.

## Posicionamento do caret

Centralizado sob o botão via cálculo:
- Botão 24px · center a 12px da borda direita do anchor
- Pop `right: -8px` · estende 8px além do anchor
- Caret `right: 13px` no pop · coloca o centro do caret (7px do próprio centro) exatamente sob o center do botão

Se o tamanho do botão ou do caret mudar, recalcular: `caret.right = 13 - delta`.

## Acessibilidade

- `role="dialog"` · non-modal (`aria-modal="false"`) porque não bloqueia o app
- `aria-labelledby` aponta pro título do pop
- Botão Avisos ganha `aria-haspopup="dialog"` e `aria-expanded={isOpen}` quando o pop está aberto
- Escape fecha
- Foco não é trapped · user pode continuar navegando o shell enquanto lê

## Adicionar a quarta variante

1. Estender union em `NewsPopContext.tsx` · `NewsPopVariant`
2. Adicionar entrada em `VARIANTS` (o random pega automático)
3. Adicionar bloco em `COPY` dentro de `NewsPop.tsx`
4. Novo `function XMockup()` e estilos em `.module.css`
5. Renderizar condicional no JSX

## Gotchas

- `.iconButton` exige `overflow: visible` + `position: relative` pra ping ring escapar e se ancorar no center
- Video variant usa `flex order` pra reordenar `content` antes de `media`; os demais seguem ordem natural
- Padrão radial de fundo da variante video vive em `.variant_video::before` · não mexer sem testar dark mode
- **Não colocar `overflow: hidden` no `.pop`** · o `.caret` fica em `top: -7px` e seria cortado (= invisível). O clipping de cantos arredondados para o mockup (que tem bg próprio) fica na `.media` via `border-top-left-radius` / `border-top-right-radius`, que também tem seu `overflow: hidden`. Variante video não precisa do radius porque `.media` fica reordenada pro meio.
