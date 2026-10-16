---
date: 2026-10-16
target: packages/components/src/Modal (featuredIcon) → novo Tier 1 src/FeaturedIcon
summary: extrair o featured icon do Modal como componente avulso, com size e variant brand, pra matar os 67 quadrados de ícone hand-rolled do Nutshell
---

## Situação

O padrão "glifo dentro de um quadrado arredondado" existe no DS, mas **só como
slot**: `featuredIcon` no `Modal` (e o equivalente no `Alert`). Não dá pra usar
fora desses dois componentes.

Resultado: **67 arquivos de CSS do Nutshell** redesenham o mesmo quadrado à mão.
Contagem por `border-radius: var(--sl-radius-md)` + largura entre 30 e 48px em
`*.module.css`. Alguns exemplos:

| onde | tamanho | tratamento |
|---|---|---|
| `admin/setup/components/PermissionsList` | 36px | tint `brand-50` + glifo `brand-600` |
| `admin/performance/.../dashboard/Dashboard` | 40px | `.toneBrand`, mesmo tint |
| `admin/recrutamento/.../CandidatosTable` | 32px | mesmo tint |
| `admin/recrutamento/.../FacilitadoresTable` | 40px | mesmo tint |
| `admin/recrutamento/.../WorkflowImportModal` | 32px | `bg-primary` + borda, igual ao `square` do Modal |

O caso que motivou o pedido é a lista de permissões do Setup: a linha foi
reconstruída inteira com peças do DS (`Toggle`, `Icon`, `SectionLabel`,
`Select`) e o quadrado do ícone sobrou como a **única** parte sem componente.

## O que falta pro slot virar componente

O markup e o CSS já estão prontos em `Modal/ModalHeader.tsx` e
`Modal/Modal.module.css:282-310`. Faltam três coisas:

1. **Tamanho** · hoje é fixo em 48px. Os usos reais pedem 32, 36 e 40
2. **Variant `brand`** · hoje só `default | success | warning | error`. O tint
   mais usado no Nutshell é justamente o brand, que não existe
3. **Tint no `square`** · hoje o fundo colorido só vem no `shape="circle"`; o
   `square` é sempre branco com borda. A maioria dos casos quer quadrado **com**
   tint

## Diff

```diff
+ /* packages/components/src/FeaturedIcon/types.ts */
+ export type FeaturedIconSize = "sm" | "md" | "lg";      // 32 · 40 · 48
+ export type FeaturedIconShape = "square" | "circle";
+ export type FeaturedIconVariant =
+   | "default" | "brand" | "success" | "warning" | "error";
+
+ export interface FeaturedIconProps extends HTMLAttributes<HTMLSpanElement> {
+   /** O glifo · normalmente um `<Icon />`. */
+   children: ReactNode;
+   /** Default: "md". */
+   size?: FeaturedIconSize;
+   /** Default: "square". */
+   shape?: FeaturedIconShape;
+   /** Default: "default". */
+   variant?: FeaturedIconVariant;
+   /** Fundo tingido na cor do variant · hoje implícito no circle.
+    *  Como prop, vale também no square. Default: false. */
+   tinted?: boolean;
+ }
```

```diff
  /* Modal/Modal.module.css · o Modal passa a consumir o componente */
- .featuredIcon { width: 48px; height: 48px; ... }
- .featuredIconSquare { ... }
- .featuredIconCircle { ... }
- .featuredIconDefault { color: var(--sl-text-secondary); }
- .featuredIconSuccess { color: var(--sl-success-600); }
+ /* movido pra FeaturedIcon/FeaturedIcon.module.css */
```

O `Modal` e o `Alert` passam a renderizar `<FeaturedIcon>` internamente, com
`size="lg"` pra manter os 48px de hoje · nenhuma mudança visual neles.

## Drive-by

`Modal.module.css:296` tem `box-shadow: 0 1px 2px 0 rgba(10, 13, 18, 0.05)`
hardcoded, que é o valor do `--sl-shadow-xs`. Viola a regra de sombra por token
do `CONTRIBUTING.md`. Na extração, trocar pelo token.

## Enquanto não existe

A lista de permissões do Setup carrega o quadrado em
`PermissionsList.module.css` (`.icon`, 4 linhas, só tokens). **Não é override de
componente do pacote** · é chrome próprio na ausência do componente, então não
fere a invariante 12. Deletar essas 4 linhas quando o `FeaturedIcon` sair.
