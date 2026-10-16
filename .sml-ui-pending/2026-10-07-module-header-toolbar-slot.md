---
date: 2026-10-07
target: packages/components/src/ModuleHeader/ModuleHeader.tsx
summary: Slot `toolbar` no ModuleHeader · cartão de filtros com conteúdo livre à esquerda e ações à direita
---

## Por quê

A lista de pesquisas (Pesquisas > "Módulo Pesquisa", card 86ajbnkmd) tem, no cartão
que morde a borda do hero, a busca **seguida** dos filtros "Tipo de pesquisa",
"Status" e "Período" à esquerda, e "Ordenação de pesquisas" + "Nova pesquisa" à
direita. O `ModuleHeader` só oferece a linha de busca:

- a busca é o `<input>` interno do componente, com largura fixa de 343px quando há
  `actions`;
- `actions` fica colado à direita (`justify-content: space-between`), então qualquer
  filtro passado ali vai junto com os botões pro lado direito.

Sem o slot, o Nutshell copia a casca do cartão (`.tabsCard`/`.tabsCardInner`) em
`src/modules/shared/surveys/views/SurveyListView.module.css`, com os mesmos tokens e a
mesma subida de 24px sobre o hero, e monta `Input` + `Select` + `Popover` dentro dela.
Funciona, mas é cópia: ajuste no cartão do `ModuleHeader` não chega nessa tela.

## Status

**Não aplicado** no `../sml-ui`. O Nutshell compõe localmente (ver acima).

## Diff

```diff
 export interface ModuleHeaderProps {
   ...
+  /**
+   * Cartão de filtros sobre a borda do hero, no lugar da linha de busca.
+   *
+   * `start` recebe os campos (busca, selects, período) na ordem e na largura que a
+   * tela pede; `end` recebe as ações, alinhadas à direita. Ignorado quando
+   * `onSearchChange` é passado (a linha de busca antiga continua igual).
+   */
+  toolbar?: { start: ReactNode; end?: ReactNode };
 }
```

```diff
+      {toolbar && !hasSearch && (
+        <div className={styles.tabsCard}>
+          <div className={styles.tabsCardInner}>
+            <div className={styles.toolbarRow}>
+              <div className={styles.toolbarStart}>{toolbar.start}</div>
+              {toolbar.end && <div className={styles.actions}>{toolbar.end}</div>}
+            </div>
+          </div>
+        </div>
+      )}
```

```css
.toolbarRow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sl-spacing-md);
}

.toolbarStart {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sl-spacing-md);
  flex: 1 1 auto;
  min-width: 0;
}
```

Com isso publicado, `SurveyListView` passa a usar
`<ModuleHeader toolbar={{ start: …, end: … }} />` e o espelho sai do CSS.
