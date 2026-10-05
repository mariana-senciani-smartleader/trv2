---
title: Typography · escala e classes
updated: 2026-07-09
author: allan
tags: [design-system, typography]
related: [tokens.md]
---

# Typography

Fonte padrão: **Inter** (Google Fonts). A preferência do usuário troca a família via `FontFamilyContext` entre 3 opções: **Inter**, **Nunito Sans** e **Matter** (comercial, cai em `Hanken Grotesk` até a licença Web). O `FontFamilyProvider` grava `--sl-font-family-display/-body` (e, sob Matter, `--sl-font-weight-title/-heading` = Medium) no `:root`; tudo que herda o body segue a escolha.

## Tokens (em `tokens.css`)

```css
--sl-font-family-display: 'Inter', sans-serif;
--sl-font-family-body: 'Inter', sans-serif;

/* Pesos */
--sl-font-regular: 400;
--sl-font-medium: 500;
--sl-font-semibold: 600;
--sl-font-bold: 700;

/* Escala Display (display-2xl 72px até display-xs 24px) */
/* Escala Text (text-xl 20px até text-xs 12px) */
```

## Classes utilitárias (em `typography.css`)

As classes seguem o padrão `{categoria}-{tamanho}` aplicado sobre elementos semânticos. Usar quando reuso faz sentido; componentes específicos podem preferir estilos locais referenciando tokens.

## Uso recomendado

- **Títulos de módulo**: `display-sm` (30px) semibold
- **Subtítulos**: `text-md` medium, cor `text-quaternary`
- **Body**: `text-sm` regular, cor `text-secondary`
- **Caption/meta**: `text-xs` medium

## Regras

- Nunca hardcodar `font-size` em pixel direto no CSS Module. Sempre usar `var(--sl-text-*)` ou classes utilitárias.
- Nunca misturar families: use sempre `var(--sl-font-family-*)`.

## Política de consistência de fonte + exceções autorizadas

**Regra geral:** todo texto usa `var(--sl-font-family-body)` / `var(--sl-font-family-display)` (ou herda o body, que já usa o token). **Nada de família hardcoded** (`font-family: Arial`, `fontFamily: 'Helvetica'`, etc) fora da allowlist abaixo · hardcode faz o trecho ignorar a fonte escolhida pelo usuário.

**Enforcement automático** (falha dev/build/commit):
- Guardrail `scripts/check-fonts.mjs` (roda em `predev`, `prebuild`, pre-commit) · cobre CSS + inline TS/TSX. A constante `ALLOWLIST` no topo do script é a fonte de verdade em código e **precisa espelhar a tabela abaixo**.
- Regra ESLint `no-restricted-syntax` (`eslint.config.js`) · feedback em tempo real no editor pra `fontFamily` inline em style objects.

**Exceções autorizadas** (única lista onde hardcode é permitido):

| Exceção | Onde | Motivo |
|---|---|---|
| Fraunces serif | `modules/shared/onboarding/**` (`meet-the-ceo`, `_assessment`, `terms-of-acceptance`, `SmartBoarding`, `player/StepFrame`.module.css) | Serif editorial decorativo do onboarding |
| Georgia serif | Universidade `student-history-page.tsx`, `video-detail-modal.tsx` | Certificado em janela `window.open` (documento isolado, não herda o `:root`) |
| Helvetica / Courier | `onboarding/signature/SampleContractDoc.tsx`, `smartapps/panels/Receipt.tsx` | react-pdf só suporta fontes built-in do PDF |
| Mono stacks | `smartboarding/shared/ItemPreview.module.css`, `smartapps/panels/{apiPanel,endpointDetailModal,billingEntryDetailModal}.module.css` | Blocos de código / API · monoespaçado intencional |
| Google Font por empresa | Universidade `lib/landing-customizer.ts` | Customizador de landing (admin escolhe fonte por empresa) |
| Inter (template de e-mail) | `modules/admin/notification-central/EmailPreview.module.css` | Preview de e-mail · template usa fonte/cores fixas (cliente de email não herda os tokens do app) |

**Precisa de uma exceção nova?** Registre a linha aqui **e** adicione o arquivo à `ALLOWLIST` de `scripts/check-fonts.mjs` (os dois juntos). Caso contrário, use o token.
