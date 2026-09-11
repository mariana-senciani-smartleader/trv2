---
title: UnderlineTabs · variante light com traço de marca
status: pending
origin: nutshell · módulo Perfil do colaborador
created: 2026-09-09
---

# Falta uma aba underline em light mode

## O que existe hoje

Três padrões de aba no pacote, nenhum serve pra uma página clara com traço da
cor de marca:

| Componente | Visual | Paleta |
|---|---|---|
| `Tabs` | pill dentro de um track arredondado | `--sl-*` (light ok) |
| `UnderlineTabs` | underline | `hsl(var(--uc-*))` · navy da Universidade Corporativa |
| `SubHeader` | aba "pasta" que morde o painel | `--sl-*` |
| `StudioRightPanel` (interno) | underline full width (`flex: 1`) | `hsl(var(--studio-*))` |

O `UnderlineTabs` é o nome certo mas está preso na paleta navy · usar numa tela
light dá texto quase invisível.

## O que o Perfil precisou

Barra full width com borda inferior em `--sl-border-secondary`, aba ativa com
texto e `border-bottom: 2px` em `--sl-brand-600`, itens alinhados ao recuo do
conteúdo. Implementado local em
`nutshell/src/modules/shared/profile/components/ProfileTabs.tsx`.

## Proposta

Dar ao `UnderlineTabs` uma prop de tema ou trocar a paleta por tokens `--sl-*`
com override navy só onde a UC usa:

```tsx
<UnderlineTabs tabs={...} value={...} onChange={...} tone="brand" />
```

`tone: "brand" | "uc"` · default `brand` (tokens `--sl-*`), `uc` mantém o
comportamento atual pra não quebrar a Universidade Corporativa.

Vale também expor `align: "start" | "center" | "stretch"` · o Perfil usa `start`,
o legado centralizava, e o painel do Studio espalha com `flex: 1`. Os três casos
já existem no produto.
