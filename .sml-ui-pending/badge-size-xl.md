---
title: Badge · tamanho/densidade acima do `lg`
status: pending
origin: nutshell · Perfil do colaborador (Layout 2 do indicador de completude)
created: 2026-09-09
---

# `Badge` para em `lg`, e `lg` é pequeno pra uso como chip de navegação

## O caso

No Layout 2 do indicador de completude, as 5 etapas do perfil viram chips
clicáveis lado a lado. O `Badge` em `size="lg"` fica com 30px de altura
(`padding: var(--sl-spacing-xs) var(--sl-spacing-md)`), o que é pouco pra uma
peça que é **alvo de clique**, e não um rótulo de status.

Contorno local: `style={{ padding: ... }}` no próprio `Badge` (ele estende
`HTMLAttributes`, então é contrato público · não é CSS mirando a classe do
pacote). Funciona, mas cada consumidor vai chutar um valor diferente.

## Proposta

Uma das duas:

1. **`size="xl"`** · padding `--sl-spacing-md` / `--sl-spacing-xl`, altura ~38px,
   font-size `--sl-text-sm`. Cobre o uso como chip clicável.
2. **`density?: "default" | "comfortable"`** · ortogonal ao `size`, pra não
   inflar a escala de tamanhos.

## Também vale registrar

`badge-modern` é cinza fixo (bg, borda e texto) em **qualquer** `color` · a cor
só pinta o dot. Quem precisa de "quadrado com borda colorida" tem que usar
`badge-color`, cujo nome sugere fundo sólido. Vale renomear ou documentar melhor
a diferença, porque a escolha não é óbvia pela API.
