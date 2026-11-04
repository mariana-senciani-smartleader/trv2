---
date: 2026-10-01
target: packages/components/src (componentes exportados)
summary: sem displayName, o bundle minificado faz o seletor de componente do Nutshell mostrar "Rf" em vez de ModuleHeader
---

## O que acontece

O Nutshell tem um seletor de componente (dev-only) que aponta um elemento da tela
e copia `componente + arquivo:linha`. O nome vem do fiber do React
(`type.displayName || type.name`).

Como o `@smartleader/ui` é consumido **construído e minificado**, os componentes
que não definem `displayName` chegam com o identificador mangled. Na revisão do
PR #90 do Nutshell, apontar o `ModuleHeader` devolveu:

```
Componente: Rf ← AdminInicio
```

O `arquivo:linha` está certo (vem da pilha do `jsxDEV`, não do nome), mas o nome
manda quem lê procurar um componente que não existe.

## O que resolve

`displayName` explícito nos componentes exportados. O bundle atual já tem 66
ocorrências, então o padrão existe · falta cobrir o resto.

```diff
  export function ModuleHeader(props: ModuleHeaderProps) { ... }
+ ModuleHeader.displayName = 'ModuleHeader';
```

Vale pros componentes embrulhados em `forwardRef`/`memo` também, que perdem o
nome com ainda mais facilidade.

## Enquanto não vem

O Nutshell filtra nome que parece minificado (até duas letras, ou começando em
minúscula) e mostra o componente de aplicação mais próximo · verdadeiro, porém
menos preciso que o nome real. Ver `looksMinified` em
`src/components/devmode/componentSource.ts`.
