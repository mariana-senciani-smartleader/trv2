# ContentContainer · prop `padding` configurável

**Status**: pending · aplicar no `sml-ui` na primeira oportunidade.
**Caso de uso ativo**: `src/modules/admin/recrutamento/views/NovaVagaView.tsx` (wizard Nova Vaga).

## Problema

`ContentContainer` aplica `padding: var(--sl-spacing-3xl)` (48px) fixo. Em layouts onde o conteúdo precisa de margem lateral menor (ex.: o Figma de Recrutamento V2 node `14:6948` pede 24px do conteúdo às bordas), estamos compensando com margens negativas nos filhos · ou seja, cada filho do CC aplica `margin: 0 -24px` (ou `-48px` quando precisa encostar na borda como o breadcrumb sticky). É frágil e propaga conhecimento implícito (saber que o CC tem 48px de padding pra fazer a conta `-24px` corretamente).

## Proposta

Adicionar prop opcional `padding` ao `ContentContainer`:

```tsx
export interface ContentContainerProps {
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}
```

Mapping:

| valor | em px | token |
|---|---|---|
| `none` | 0 | — |
| `sm` | 8 | `--sl-spacing-sm` |
| `md` | 16 | `--sl-spacing-md` |
| `lg` | 24 | `--sl-spacing-lg` |
| `xl` (default) | 48 | `--sl-spacing-3xl` (mantém comportamento atual) |

Implementação: aplicar `padding: var(--sl-spacing-${prop})` via CSS Module + classnames condicionais.

## Onde está o hack atualmente

`src/modules/admin/recrutamento/views/NovaVagaView.module.css`:
- `.breadcrumbBar` usa `margin: -48px -48px 0` pra "anular" o padding lateral + topo do CC.
- `.headerSection` usa `margin: ... -24px ...` pra ficar a 24px da borda do CC.

`src/modules/admin/recrutamento/components/NovaVaga/WizardStepper/WizardStepper.module.css`:
- `.sticky` usa `margin: 0 -24px ...` (idem).

Quando essa prop existir, vamos limpar as margens negativas e passar `padding="lg"` no `<ContentContainer>` do `NovaVagaView`.
