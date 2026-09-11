---
title: Input · slot trailing interativo (revelar senha/documento)
status: pending
origin: nutshell · módulo Perfil do colaborador
created: 2026-09-09
---

# Input · `iconTrailing` precisa aceitar controle clicável

## O que acontece hoje

O wrapper do ícone do `Input` (`._icon_*` no CSS do pacote) tem
`pointer-events: none`. Faz sentido pro caso decorativo (ícone de moeda, de
busca), mas **impede o padrão mais comum de trailing**: o olho de
mostrar/ocultar um valor mascarado (senha, CPF, documento).

Reproduz assim:

```tsx
<Input
  label="Documento"
  value="••••••••••••••"
  readOnly
  iconTrailing={<button onClick={reveal}><Icon name="eye" /></button>}
/>
```

O botão renderiza, mas não recebe clique nem foco de mouse.

## Onde doeu

`nutshell/src/modules/shared/profile/components/ProfileFieldGrid.tsx` (campo
"Documento" do perfil do colaborador). O contorno local foi sobrepor um botão
próprio ao input via `position: absolute`, ancorado no rodapé do campo. Funciona,
mas depende da altura do `Input` md (40px) · quebra se o DS mudar a altura, e
todo consumidor que precisar do mesmo padrão vai reinventar o hack.

## Proposta

Uma das duas:

1. **Trocar por `pointer-events: auto` quando o slot tem conteúdo interativo** ·
   ex. aplicar `pointer-events: none` só em `[data-decorative]`, ou detectar
   elemento focável.
2. **Prop dedicada** · `actionTrailing?: { icon, onClick, ariaLabel }`, que o
   `Input` renderiza como `<button>` com hit area e foco corretos.

A opção 2 é mais explícita e resolve acessibilidade (foco, `aria-label`,
tamanho mínimo de alvo) dentro do pacote, em vez de deixar pro consumidor.

## Também vale registrar

O padrão "campo em leitura" (perfil, drawer de candidato, modal de nó do org
chart) se repete bastante no Nutshell. Se o DS tiver um `readOnly` com visual
próprio (fundo `--sl-bg-secondary`, sem cursor de texto), some a necessidade de
cada módulo decidir isso sozinho.
