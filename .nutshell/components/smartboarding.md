---
title: Smartboarding · arquitetura técnica
updated: 2026-05-16
author: Allan Mineiro
tags: [components, onboarding, smartboarding, context, hooks, items-catalog, processes]
related: [modules/smartboarding.md, conventions/contexts.md, conventions/react-hooks.md]
---

# Smartboarding · arquitetura técnica

Player fullscreen + configurador admin com catálogo de items e processos por role. Doc de produto · [`modules/smartboarding.md`](../modules/smartboarding.md).

## Estrutura em 2 níveis

A partir da Fase 2.5 (2026-05-16), o módulo admin (`src/modules/admin/smartboarding/`) tem 2 abas via `ModuleHeader` com `tabs` prop ·

### Processos · `src/modules/admin/smartboarding/processes/`
Cada `OnboardingProcess` é um fluxo nomeado · `assignedRoles: string[]` mapeia o processo a cargos/grupos · `itemIds: string[]` define sequência. Player resolve via `useProfile().role` · match exato primeiro, fallback pro processo `['*']` universal · `enabled=false` é ignorado pelo player.

### Itens · `src/modules/admin/smartboarding/items/`
Catálogo agrupado em 2 grupos canônicos (`admissao-digital` · `onboarding`). Cada `OnboardingItem` tem `kind` (welcome, document-upload, checklist, training, media-acknowledge, terms-acknowledge, likert-assessment, etc) · 13 items oficiais (`isOfficial: true`) vêm pré-cadastrados a partir de `CANONICAL_STEPS` e não são deletáveis · admin edita title/body/mediaUrl/config e pode restaurar default. Custom items (`isOfficial: false`) têm CRUD completo.

### Config específica por kind
Documento · `documentType` (CPF/RG/comprovante/...). Checklist · array de `{ id, label, description }`. Training · array de `{ id, title, description, durationMin }`. Outros kinds aceitam shape arbitrário via `Record<string, unknown>`.

### Migrador transparente
Primeiro load pós-deploy · `loadOrInitSmartboarding(CANONICAL_STEPS)` em `utils/storage.ts` lê o legacy `sl-onboarding-overrides-v1` (se existir), converte os 13 canônicos em items oficiais (aplicando overrides) + custom steps em items custom, e cria processo "Padrão" com `assignedRoles: ['*']` e itemIds na ordem legacy · usuário não percebe a migração.

## Reuso do `@smartleader/ui`

`ModuleHeader` (com `tabs`) · `ContentContainer` · `Modal` (ItemEditorModal, ProcessEditorModal, ProcessItemPicker, ResetConfirmModal) · `Button` · `Icon variant="duo"` (mapping por kind em `data.ts` · `ICON_BY_KIND`).

## Storage keys

- `sl-smartboarding-v1` (state novo) · CustomEvent `sl-smartboarding-changed`
- `sl-onboarding-overrides-v1` (legacy) · ainda lido pelo migrador · CustomEvent `sl-onboarding-overrides-changed` (mantido pra compat durante transição)
- `sl-onboarding-v1:<profile>` · progress do player (inalterado)

---

# Player do colaborador · arquitetura (mantida da Fase 1)

## Estrutura de arquivos

```
src/contexts/
├── OnboardingContext.ts          # createContext + types do context value
├── OnboardingProvider.tsx         # state, persistência localStorage, profile observer
src/hooks/
└── useOnboarding.ts               # consumer hook
src/modules/shared/onboarding/
├── index.tsx                      # dispatcher por role
├── SmartBoarding.tsx               # shell fullscreen + modal Esc
├── SmartBoarding.module.css        # gradient bg, exit modal
├── types.ts                       # OnboardingStepId, OnboardingStepKind (open union),
│                                  # OnboardingStepDef, OnboardingFlow, OnboardingProgress
├── registry.ts                    # CANONICAL_STEPS [] · monta defs inline com Component
├── player/
│   ├── OnboardingPlayer.tsx       # header com backdrop blur, brand mark, progress, close
│   ├── OnboardingPlayer.module.css
│   ├── StepFrame.tsx              # eyebrow-badge, title (Fraunces + accent), reveal, footer
│   ├── StepFrame.module.css
│   └── HeadingWithAccent.tsx      # parser `*palavra*` → gradient text · funciona com typing parcial
├── flow/
│   ├── buildFlow.ts               # (canonical, overrides) => OnboardingFlow
│   └── defaults.ts                # DEFAULT_OVERRIDES vazio
├── hooks/
│   ├── useReducedMotion.ts        # matchMedia('prefers-reduced-motion')
│   ├── useTypewriter.ts           # setTimeout · derived output em reduced
│   ├── useRevealOnMount.ts        # rAF + class toggle
│   ├── useCamera.ts               # getUserMedia + canvas snapshot
│   ├── useSignaturePad.ts         # pointer events em canvas
│   └── useLikertAssessment.ts     # answers state + scoring helpers + reverseScore
├── steps/                         # 13 steps · cada um default-export do componente
│   ├── _assessment.module.css     # estilos compartilhados Likert/scenario
│   ├── welcome.tsx
│   ├── your-photo.tsx + .module.css
│   ├── mission-vision-values.tsx + .module.css
│   ├── meet-the-ceo.tsx + .module.css
│   ├── meet-the-team.tsx + .module.css
│   ├── documents.tsx + .module.css
│   ├── digital-signature.tsx + .module.css
│   ├── terms-of-acceptance.tsx + .module.css
│   ├── personality-snapshot.tsx
│   ├── communication-style.tsx
│   ├── psychosocial-pulse.tsx
│   ├── access-instructions.tsx + .module.css
│   └── wrap-up.tsx + .module.css
└── utils/
    └── storage.ts                 # localStorage load/save/clear · key `sl-onboarding-v1:<profile>`
```

## Provider order em main.tsx

```
NavigationProvider
  └ OnboardingProvider          ← novo · depende de profile
      └ SiaBridge
          └ App
```

Profile change observer (`useEffect` com ref-compare one-shot) fecha onboarding sem perder progresso salvo na chave anterior.

## Escape hatch em App.tsx

```tsx
if (onboardingActive) {
  return (<><SmartBoarding /><DevFloatingBar /></>);
}
```

Sem AppShell, sem Sia, sem ProfileSwitchModal, sem AccountTransitionOverlay. DevFloatingBar fica disponível pra trocar profile (fecha onboarding).

## Design system local (refinos visuais v2 · 2026-05-14)

Iterado pela Apex Squad pra elevar o nível visual:

- **Tipografia display** · `Fraunces` (Google Fonts variable, serif editorial) usado só no title do StepFrame. Inter continua pro body/UI. Carga via `<link>` em `index.html` com preconnect.
- **Title com accent** · convenção `*palavra*` em `defaultContent.title` vira gradient text (`--sl-brand-600 → --sl-brand-800` light · `--sl-brand-300 → --sl-brand-500` dark) via `<HeadingWithAccent>`. Funciona com typing parcial · accent liga/desliga no caractere certo.
- **Eyebrow badge** · "Passo N de 13" agora é pill com `background-color` translucido brand-100 + borda brand-300 + uppercase semibold · slot pra ícone opcional.
- **Title ancorado** · `display: grid; grid-template-rows: auto 1fr; align-items: start` no `.stage` impede que o título suba conforme content cresce.
- **Alinhamento esquerdo** · stage `margin: 0` (não auto), `max-width: 820px` (era 720).
- **Background gradients · 4 cantos** · radials maiores em brand-100/200/300 vindo de cada canto + `mix-blend-mode: screen` no dark.
- **Header elevado** · 64px de altura, backdrop blur 12px, brand dot com gradient + glow shadow, progress bar 6px com glow, label tabular-nums, close 1.5px border + hover scale.
- **Typing só no título** · body + content + footer entram em fade-in com stagger 80ms (0/80/160ms `animation-delay`) quando título termina.

## Step engine

1. `OnboardingPlayer` lê `flow.steps[currentIndex]` e renderiza `<StepComponent key={stepId} ...props />`
2. `StepFrame` (usado por cada step) cuida de:
   - Reveal animation (translateY 40→0, opacity 0→1, 0.45s cubic-bezier 0.16,1,0.3,1)
   - Typewriter no title + body (body só inicia após title `done`)
   - Footer com CTA primário "Continuar" + opcionais "Voltar" / "Pular"
   - `aria-busy` enquanto typing · `aria-live="polite"` no texto
3. Step chama `onComplete(data)` · provider marca completed + salva data + incrementa index
4. Último step chama `complete()` · marca `completedAt`, limpa progress, fecha modal

`key={stepId}` no StepComponent força remount limpo (reveal + typing fresh).

## Dados persistidos · localStorage

Chave · `sl-onboarding-v1:<currentProfile>`

```json
{
  "currentStepId": "documents",
  "completedSteps": ["welcome", "your-photo", "mission-vision-values"],
  "data": {
    "your-photo": { "dataUrl": "data:image/jpeg;base64,...", "source": "camera", "capturedAt": "..." },
    "documents": { "rg-cpf": { "name": "...", "size": 1234, ... }, ... },
    "personality-snapshot": { "answers": {...}, "scores": {...}, "completedAt": "..." }
  },
  "startedAt": "2026-05-13T10:00:00Z",
  "completedAt": null
}
```

⚠ Limite 5MB · MVP guarda só metadata dos uploads. Blobs ficam em memória durante sessão.

## Decisões técnicas (todas zero-dep)

| Decisão | Escolha | Por quê |
|---|---|---|
| Typing | `setTimeout` recursivo (não rAF) | Rate humano ~28ms/char abaixo do framerate |
| Reveal | CSS keyframes + rAF mount toggle | Padrão do projeto (animations.md) · framer-motion = +30kb |
| Scroll guiado | Programmatic scrollTo + smooth + key remount | Coordena com onComplete · sem scroll-snap |
| Camera | Nativo `getUserMedia` + canvas | API estável · evita react-webcam ~50kb · fallback `<input capture>` |
| Signature | Canvas próprio (pointer events) | ~110 linhas zero-dep · DPR scaling pra Retina |
| Upload | `<input type="file">` + preview | Sem dep · suficiente pro MVP |
| Big Five | TIPI 10 itens (Gosling 2003, domínio público) PT-BR | Validado · gratuito · escala 1-5 |
| Output radar Big Five | SVG inline 360×360 viewBox | Reusa pattern dos charts DS 4.0 · zero-dep |

## Convenções respeitadas

- **Invariante 1** · dark mode obrigatório · zero hex hardcoded · tudo `var(--sl-*)`
- **Invariante 3** · sem em-dash no copy PT · usa "·"
- **Invariante 6** · TS estrito · zero `any`/`ts-ignore`. Casts `as OnboardingStepDef['Component']` no registry pra contornar a covariância do FC quando o step prop é tipado com value-específico.
- **Invariante 9** · context split obrigatório · `OnboardingContext.ts` + `OnboardingProvider.tsx` separados (HMR)
- **Invariante 10** · sem setState-in-effect no useTypewriter · uso derived output + ref-compare durante render pra reset
- **Invariante 11** · lint passa zero warnings

`prefers-reduced-motion: reduce` desliga typing e reveal · output instantâneo. Validado pelo `useReducedMotion`.

## Padrão "step exporta só o componente"

Cada `steps/<id>.tsx` é default-export do componente. Defs (id, kind, defaultContent, canSkip) ficam centralizados em `registry.ts` · evita o warning `react-refresh/only-export-components` que aconteceria se cada arquivo exportasse 2 coisas.

## Como adicionar step novo

1. Cria `steps/<new-id>.tsx` · default-export do componente que renderiza `<StepFrame ...>` com children customizados
2. Adiciona `<new-id>` no union `OnboardingStepId` em `types.ts`
3. Adiciona entry em `CANONICAL_STEPS` no `registry.ts` na posição desejada
4. Se for opcional, marca `category: 'canonical-optional'` + `canSkip: true`
5. Se for `dataVisibility: 'rh-only'`, marca explicitamente no def (NR-1, salário, etc)
6. Atualiza este doc e [`modules/smartboarding.md`](../modules/smartboarding.md)
