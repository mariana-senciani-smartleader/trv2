---
date: 2026-10-27
target: packages/components/src/Badge/{types.ts,Badge.tsx}
summary: o X do Badge tem aria-label="Remove" fixo em inglês · sem prop pra trocar
origin: nutshell · módulo OKR (PR #22), revisão de DS do Bruno · chips de recorte da Overview
---

## O caso

A revisão pediu que as pílulas locais do módulo OKR virassem `Badge`/`Tag`. Duas
delas (`.scopeChip`, em `src/modules/shared/okrs/styles/overview.module.css`) batem
com `Badge type="pill-color" color="brand" size="sm" icon="x-close"` em tudo ·
raio, fundo, borda, cor, padding e o botão de fechar. A conversão parou num ponto
só: o rótulo acessível do X.

O `Badge` escreve o rótulo direto no JSX, sem prop:

```tsx
{showClose && (
  <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Remove">
```

São dois problemas somados. O rótulo é **em inglês** num DS cujo produto é todo em
português, e é **genérico** num lugar onde a página pode ter vários chips abertos ao
mesmo tempo. Hoje os dois usos do Nutshell dizem o que cada X faz:

- `Remover o filtro do setor Vendas` / `Remover o filtro de OKRs de Organização`
- `Remover o filtro do dia 14 de agosto`

Num leitor de tela, uma lista de recortes ativos vira "Remove, Remove, Remove" ·
a pessoa ouve quantos filtros existem e nenhum nome. Converter agora seria trocar
uma frase específica em português por uma palavra genérica em inglês, então os
chips ficaram locais, com a justificativa escrita no CSS.

Vale pra qualquer consumidor, não só pro OKR: todo chip removível que não diga o
que remove cai no mesmo buraco.

## Diff

```diff
 export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
   /** Callback do X close · obrigatório pra icon = "x-close" renderizar o botão. */
   onClose?: () => void;
+  /** Rótulo acessível do X close. Default: "Remover". Vale a pena passar um rótulo
+   *  que diga O QUE sai (ex. "Remover o filtro do setor Vendas") quando a tela pode
+   *  ter vários chips removíveis ao mesmo tempo · senão o leitor de tela anuncia
+   *  "Remover" repetido, sem nomear nenhum. */
+  closeLabel?: string;
   children?: ReactNode;
 }
```

```diff
       onClose,
+      closeLabel = "Remover",
       children,
```

```diff
-        <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Remove">
+        <button type="button" className={styles.closeBtn} onClick={onClose} aria-label={closeLabel}>
```

O default muda de `"Remove"` pra `"Remover"`. É mudança de comportamento pra quem
não passar a prop, mas na direção certa: o DS atende um produto em português, e
hoje todo X do `Badge` anuncia em inglês.

## Contorno no Nutshell (remover quando isto entrar)

`.scopeChip` e `.scopeChipClear` em
`src/modules/shared/okrs/styles/overview.module.css`, usados em
`tabs/OkrsOverviewTab.tsx` (filtro de setor) e `components/BurnUpChart.tsx`
(dia recortado no zoom). Quando o `closeLabel` sair numa release, as duas classes
morrem e os dois usos viram `Badge`.
