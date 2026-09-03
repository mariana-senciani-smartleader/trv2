---
date: 2026-09-01
target: packages/tokens/src/themes/light.css (e dark.css) · token --sl-text-disabled
summary: item disabled do DropdownMenu fica quase-preto porque --sl-text-disabled não existe
---

## Problema

O `DropdownMenu` pinta o item desabilitado com:

```css
._item:disabled { color: var(--sl-text-disabled); cursor: not-allowed; }
```

Mas `--sl-text-disabled` **não está definido** em nenhum tema (medido no app:
`getComputedStyle(:root).getPropertyValue('--sl-text-disabled')` retorna vazio).
Sem valor, `color: var(--sl-text-disabled)` é declaração inválida e o item herda
a cor do container (quase-preto, `#181d27`). Resultado: **item desabilitado fica
MAIS escuro que o habilitado** (`--sl-text-secondary` `#414651`), o oposto do
esperado.

Afeta qualquer consumidor que use `disabled` em item de `DropdownMenu` · o
disabled não tem aparência de disabled.

## Diff

Definir o token no set de temas (mesmo par usado no resto do texto inativo):

```diff
 :root {
   --sl-text-secondary: #414651;
   --sl-text-tertiary: #535862;
+  --sl-text-disabled: #98a2b3;   /* = --sl-text-placeholder */
 }
```

E o equivalente claro/escuro no dark theme. Alternativa: trocar a referência no
CSS do DropdownMenu de `--sl-text-disabled` pra um token que exista
(`--sl-text-placeholder` ou `--sl-fg-disabled`, se este for adicionado).

Ver também `--sl-fg-disabled` e `--sl-fg-disabled_subtle`, igualmente vazios ·
provável que a família `*-disabled` inteira não tenha sido portada pros temas.

## Motivo

O menu "Gerenciar" do módulo de Metas (Nutshell) desabilita os itens vizinhos
pra destacar "Inserir metas em massa". Enquanto o token não existe, o Nutshell
tinge o próprio conteúdo (label + ícone) com `--sl-text-placeholder` via
`.mutedItem` em `ManageMenu.module.css` · sem override do CSS do pacote. Remover
esse tingimento quando o token entrar e o `:disabled` do DS passar a funcionar.
