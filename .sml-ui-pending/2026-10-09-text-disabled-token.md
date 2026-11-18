---
date: 2026-10-09
target: packages/tokens (ui-tokens) · legacy-tokens.css
summary: --sl-text-disabled não existe no legacy-tokens.css, e item disabled do DropdownMenu herda a cor de texto principal
---

## Problema

O Nutshell carrega `@smartleader/ui-tokens/legacy-tokens.css` (em `src/main.tsx`) mais o próprio
`src/styles/tokens.css`. `--sl-text-disabled` só está definido no `tokens.css` do pacote
(`--sl-text-disabled: var(--sl-gray-400)`, linhas 33 e 349 no 0.27.1), não no `legacy-tokens.css`.

Resultado: componentes do DS que usam `--sl-text-disabled` ficam sem a cor. No `DropdownMenu`, o item
`disabled` herda a cor de texto principal (`#181d27`), mais escura que a do item habilitado
(`--sl-text-secondary`, `#414651`). O "desabilitado" parece mais ativo que o ativo.

Achado no menu Exportar da Lista de Metas (`feat/goals-bulk-import-v2`), 09/10/2026. Vale também para o
menu Gerenciar das duas versões do PR #83.

## Proposta

Adicionar ao `legacy-tokens.css` o mesmo par do `tokens.css`:

```diff
+  --sl-text-disabled: var(--sl-gray-400);
```

(e o equivalente no bloco de tema escuro, como no `tokens.css`). Conferir se há outros tokens de texto
presentes no `tokens.css` e ausentes no legacy.

Enquanto isso, o Exportar da v2 não usa `disabled` nos itens inertes (ver `ExportMenu.tsx`), pra todos
os itens terem a mesma cor.
