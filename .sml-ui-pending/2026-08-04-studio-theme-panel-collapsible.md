---
date: 2026-08-04
target: packages/components/src/StudioThemePanel/StudioThemePanel.tsx
summary: prop collapsible=false pra render flat sem CollapsibleSection aninhado
---

## Motivo

No Studio setup do Nutshell, `StudioThemePanel` dentro de uma seção já
titulada ("Identidade") cria collapse aninhado (Identidade → Tema) com
indentação quebrada. O Nutshell passou a usar um `StudioThemePicker` local
flat · o pacote deveria expor o mesmo via prop.

Mesma necessidade em `StudioFeatureFlagsPanel` e opcionalmente
`CollapsibleSection` (`collapsible?: boolean`, default `true`).

## Diff sugerido

```tsx
// StudioThemePanelProps
collapsible?: boolean // default true

// StudioThemePanel.tsx
if (collapsible === false) {
  return <div className={[styles.root, className].filter(Boolean).join(" ")}>{/* body */}</div>
}
return <CollapsibleSection ...>{/* body */}</CollapsibleSection>
```

Quando aplicado no sml-ui + yalc push, o Nutshell pode voltar a consumir
`StudioThemePanel` / `StudioFeatureFlagsPanel` com `collapsible={false}` e
remover o picker local.
