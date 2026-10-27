---
date: 2026-10-27
target: packages/components/src/RadioGroup/RadioGroupItem.tsx
summary: RadioGroup type="card" ignora o slot badge
---

## Motivo

No seletor de emblema do "Novo feedback" (`src/modules/shared/feedback/offered/components/GiveFeedbackModal.tsx`),
cada emblema restrito leva uma `Tag` "Restrito" no `badge` da opção. Com `type="card"` a tag não
aparece: o ramo do `card` em `RadioGroupItem.tsx` renderiza rótulo, descrição e o controle, mas não
o `badgeSlot`, que só existe no ramo das outras variantes. `RadioGroupItemProps` documenta o `badge`
como "slot opcional (canto direito do item)" sem restringir a variante, então a prop é aceita e
descartada em silêncio.

Workaround no Nutshell: o seletor usa `type="iconCard"`, que renderiza ícone, rótulo, descrição e o
`badge`.

## Diff sugerido

Renderizar `{badge != null && <span className={styles.badgeSlot}>{badge}</span>}` também no ramo do
`card`, antes do `control`, ou documentar no tipo que `badge` não vale para `card`.
