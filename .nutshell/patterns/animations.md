---
title: Animation patterns
updated: 2026-10-08
author: allan
tags: [patterns, animation, transitions]
related: [modal.md, hover-popovers.md, ../components/side-menu.md]
---

# Animation patterns

## Popovers (submenus e overflow "Mais")

```css
/* Entrada */
@keyframes subMenuIn {
  from { opacity: 0; transform: translateX(-6px) scale(0.97); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}
/* Saída */
@keyframes subMenuOut {
  from { opacity: 1; transform: translateX(0) scale(1); }
  to   { opacity: 0; transform: translateX(-6px) scale(0.97); }
}
```

- Entrada: 0.18s ease-out
- Saída: 0.15s ease-in
- `transform-origin: left center`
- Estado `closing` mantém popover no DOM durante animação de saída

## Modais · entrada/saída com estado `closing`

```css
/* Overlay */
@keyframes overlayIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes overlayOut { from { opacity: 1; } to { opacity: 0; } }

/* Modal spring entrance */
@keyframes modalIn {
  0%  { opacity: 0; transform: scale(0.92) translateY(16px); }
  60% { opacity: 1; transform: scale(1.015) translateY(-2px); }
  100%{ opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes modalOut {
  0%  { opacity: 1; transform: scale(1) translateY(0); }
  100%{ opacity: 0; transform: scale(0.95) translateY(8px); }
}
```

- Entrada: 0.4s `cubic-bezier(0.16, 1, 0.3, 1)`. Spring feel.
- Saída: 0.25s `ease-in`
- Estado `closing` via `useState` + `setTimeout(onClose, 250ms)`
- Classe `.modalClosing` aplicada durante saída pra manter no DOM

## Toast · entra pela direita, sai com fade

Refs: `src/modules/collaborator/pdi/components/Toast/Toast.module.css` (PDI) e
`src/modules/admin/potential/views/MatrixListView.module.css` (Matrizes, com o `Notification` do DS).

- Entrada: `translateX(100% + margem) → 0` + fade, 260ms `cubic-bezier(0.16, 1, 0.3, 1)` (a mola dos modais)
- Saída: `translateX(0 → 40%)` + fade, 200ms `ease-in`
- Estado `closing` mantém o toast no DOM durante a saída; `key` por toast repete a entrada quando um aviso novo substitui o anterior
- `prefers-reduced-motion`: duração 0

## Transitions padrão

- Tema (dark mode): `color 0.3s ease, background-color 0.3s ease`
- Toggle switch: `0.2s ease` (background + knob transform)
- Tab hover/active: `0.15s` (color + border-color)
- Chevron rotation: `0.15s transform`

## Check de sucesso · recompensa ao concluir

Ref: `src/modules/shared/surveys/components/respondent/SuccessCheck.tsx` (+ `SurveyCompletion`),
na conclusão das pesquisas. Selo SVG de 88px que se forma, uma vez, ao montar:

| t | O que acontece | Como |
|---|---|---|
| 0ms | disco surge com pop | `scale(0.6 → 1.06 → 1)`, 420ms, spring `cubic-bezier(0.16, 1, 0.3, 1)` |
| 120ms | contorno se desenha do topo, horário | `stroke-dashoffset 1 → 0` com `pathLength={1}`, 520ms |
| 480ms | check se traça | mesmo truque, 380ms `cubic-bezier(0.65, 0, 0.35, 1)` |
| 560ms / 760ms | texto e botão sobem | `translateY(8px) → 0` + fade, 420ms |
| 840ms | selo pulsa, halo expande, 8 faíscas saem | pulso `scale 1.08` com overshoot, halo `scale 1.7` + fade, faíscas em raio (`rotate(--angle) translateY`) |

- **Estado base = estado final**; a animação só traz o começo (`fill-mode: both`). Com
  `prefers-reduced-motion`, `animation: none` e tudo aparece pronto, sem JS.
- Cores: `--sl-success-50` (disco), `-100` (halo), `-500` (contorno), `-600` (check),
  faíscas alternando `--sl-success-500` e `--sl-warning-300` (o "dourado" do prêmio).
  `success-50/100` já trocam no tema escuro.
- Passa dos 400ms do princípio abaixo de propósito: é comemoração, e o botão responde
  desde o início.
- Pra verificar no preview (que congela animação), avance a linha do tempo pela Web
  Animations API: `el.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = 700 })`.

## Marco comemorativo · emblema que pousa e pontos que sobem

Ref: `src/modules/admin/treinamento/course/learner/AchievementUnlockedModal.tsx`
(50% e 100% do curso) e `src/components/feedback/Confetti/` (a chuva, nascida na
comemoração de 100% do perfil).

| t | O que acontece | Como |
|---|---|---|
| 0ms | confete cai e dispara das duas laterais | `Confetti` · 58 partículas CSS, `fill-mode: forwards` |
| 0ms | emblema sobe de dentro do banner e pousa | `translateY(26px) scale(0.5) → 0/1`, 520ms, mola `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| 140ms | card de pontos sobe | `translateY(10px)` + fade, 420ms, atraso em `--delay` no TSX |
| 140ms | número conta de 0 até o valor | `requestAnimationFrame`, 900ms, desacelerando em `1-(1-t)³` |
| 260ms | faixa do Marketplace sobe | mesma `riseIn`, outro `--delay` |
| 360ms | anel sai do emblema, uma vez | `scale(1 → 1.8)` + fade, 1s |

- O **confete fica montado o modal inteiro**, sem timer: as partículas terminam
  em `opacity: 0` e o que sobra é um punhado de `span` com `pointer-events:
  none`. Um `setTimeout` pra desmontar só traria `setState` em efeito de volta.
- `prefers-reduced-motion`: `animation: none` nos blocos, anel escondido,
  contagem com duração zero (entra pronta no primeiro quadro) e a camada de
  confete não renderiza.
- Passa dos 400ms do princípio abaixo de propósito, como o check de sucesso ·
  é comemoração, e os botões respondem desde o primeiro quadro.

## Princípio

Animações devem comunicar estado, não decorar. Mantenha durações curtas (<400ms) e reaproveite os timings padrão acima. Pra novos patterns, documentar aqui.

Ver também [hover-popovers.md](hover-popovers.md) pra lógica de timeout ao cruzar gap entre trigger e popover.
