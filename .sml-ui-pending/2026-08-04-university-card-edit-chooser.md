---
date: 2026-08-04
target: packages/components/src/UniversityCard/UniversityCard.tsx
summary: CTA Editar página inicial abre menu Pelo editor | Pelo onboarding
status: applied-in-sml-ui-source
---

## Status

Já aplicado no fonte do `sml-ui` (`UniversityCard.tsx` + `.module.css`).

Nutshell ainda consome `@smartleader/ui@^0.20.0` publicado (sem yalc). Enquanto o pacote
não sincroniza, o hub usa um **popover** ancorado no card
(`components/studio/hub/university-card.tsx`) com as mesmas duas opções.

## O que o pacote ganhou

- Botão **Editar página inicial** abre menu: **Pelo editor** / **Pelo onboarding**
- Kebab: remove "Reconfigurar composição" quando já há conteúdo (fica no CTA)
- Classes `.editWrap` / `.editMenu`

## Após publish / yalc

1. `npm run sml-ui:push` (ou bump + install)
2. Em `university-card.tsx`, voltar `onEdit={onEdit}` direto e remover o popover chooser
