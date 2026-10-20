---
title: Avatar · prop `shape` (square)
status: pending
origin: nutshell · módulo Perfil do colaborador
created: 2026-09-09
---

# `Avatar` só existe circular

## O caso

O header do Perfil do colaborador pede foto **quadrada** e grande (140px), como
no produto legado. O `Avatar` do pacote é sempre circular e o maior tamanho é
`2xl` (64px) · nenhuma das duas coisas dá pra resolver sem CSS local em cima da
classe do pacote, que a invariante 12 do Nutshell proíbe.

Contorno atual: `<img>` cru em
`nutshell/src/modules/shared/profile/components/ProfileHero.tsx`, com borda,
`border-radius` e `object-fit` locais. Perde o fallback de initials, o `ring` e
o tratamento de erro de carregamento que o `Avatar` já tem.

## Proposta

```tsx
<Avatar shape="square" size="4xl" src={...} initials="AB" alt="Ana Beltrão" />
```

- `shape?: "circle" | "square"` · default `circle`. Square usa
  `--sl-radius-md` (o quadrado puro fica duro demais na régua do DS 4.0).
- Tamanhos acima de `2xl` · `3xl` (96px) e `4xl` (140px) cobrem header de perfil
  e página de pessoa. Hoje o teto é 64px e todo consumidor que precisa de mais
  recorre a `transform: scale()` (é o que o `NodeProfileModal` da hierarquia faz
  hoje, com `scale(1.2)`).

Resolvendo isso, tanto o Perfil quanto o `NodeProfileModal` voltam pro componente
do pacote.
