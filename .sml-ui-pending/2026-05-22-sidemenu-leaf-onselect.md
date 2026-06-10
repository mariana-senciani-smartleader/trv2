---
date: 2026-05-22
target: packages/components/src/SideMenu/SideMenuModern.tsx + SideMenuClassic.tsx
summary: SideMenu não dispara onSelect ao clicar em item leaf do submenu · navegação por submenu não funciona
---

## Diff conceitual

### SideMenuModern · função que renderiza os subMenuItems (variante expandida e collapsed popover)

```tsx
// ATUAL (bug)
<button
  className={styles.subMenuItem}
  onClick={() => hasChildren && onToggleGroup(item.id)}
>
  {item.label}
  ...
</button>

// CORRETO
<button
  className={`${styles.subMenuItem} ${activeId === item.id ? styles.subMenuItemActive : ''}`}
  onClick={() => hasChildren ? onToggleGroup(item.id) : onSelect(item.id)}
>
  {item.label}
  ...
</button>
```

E os botões grandchildren (item.children) também precisam de `onClick={() => onSelect(child.id)}` · hoje não têm onClick algum:

```tsx
// ATUAL · sem onClick
item.children.map((child) => (
  <button className={`${styles.subMenuItem} ${styles.subMenuItemChild}`}>
    {child.label}
    {child.badge && <span className={...}>{child.badge}</span>}
  </button>
))

// CORRETO
item.children.map((child) => (
  <button
    className={`${styles.subMenuItem} ${styles.subMenuItemChild} ${activeId === child.id ? styles.subMenuItemActive : ''}`}
    onClick={() => onSelect(child.id)}
  >
    {child.label}
    {child.badge && <span className={...}>{child.badge}</span>}
  </button>
))
```

### SideMenuClassic · mesmo problema na popover do submenu

Mesma mudança em `SubMenuPopover` (Nu no bundle):

```tsx
// ATUAL
<button
  className={`${styles.subMenuItem} ${hasChildren && expanded ? styles.subMenuItemExpanded : ''}`}
  onClick={() => hasChildren ? toggleExpand(item.id) : void 0}
>

// CORRETO
<button
  className={...}
  onClick={() => hasChildren ? toggleExpand(item.id) : onSelect(item.id)}
>
```

Grandchildren no Classic também não têm onClick · precisam ganhar.

### Propagar `onSelect` pro renderer de subMenu

A função `Fu` (SubMenuList do Modern) recebe `{ items, expandedIds, onToggleGroup }` · precisa receber também `onSelect` e `activeId`. Idem `Nu` (SubMenuPopover do Classic).

## Motivo

Submenu items leaf (ex: `equipe.subMenu[i].id = 'recrutamento'`) não conseguem ser navegados via SideMenu · clique silenciosamente não faz nada. `ModuleRouter` no Nutshell (`src/App.tsx`) consome `activeModuleId` via `useNavigation`, mas `onSelect` nunca é chamado pelo SideMenu pra esses ids. Impacta todo submenu leaf do admin nav: Colaboradores, Matrizes, Hierarquia, Turnover, Recrutamento, Reuniões, etc.

Verificado em `@smartleader/ui@0.7.0` · ver `node_modules/@smartleader/ui/dist/index.js`:
- Modern · linha 4705: `onClick: () => r && a(e.id)` (a = onToggleGroup, não onSelect)
- Modern grandchildren · linha 4721-4727: button sem onClick
- Classic · linha 4466: `onClick: () => r ? m(e.id) : void 0` (m = toggle, leaf vira noop)

## Workaround atual no Nutshell

`src/components/layout/AppShellConnector.tsx` instala um listener delegado em document que intercepta clicks em buttons com classe contendo `subMenuItem`, mapeia label → id via navigation config, e chama `navigateTo(id)`. Brittle (depende de classe hashed conter "subMenuItem"). Remover assim que o sml-ui ganhar o fix acima.

## Testes pós-fix no sml-ui

1. Admin · click em Equipe > Recrutamento · navega.
2. Modern collapsed · hover em Equipe abre popover · click em Recrutamento navega.
3. Item grandchildren (se houver no roadmap) · navega também.
4. `activeId` correto no Recrutamento depois da navegação · destaca o item.
