---
date: 2026-08-04
target: packages/components/src/AppShell/AppShell.tsx
summary: Prop hideSideMenu no AppShell · SideMenu opcional pra módulos imersivos
---

## Status

Já aplicado no clone local `../sml-ui` (AppShell.tsx + AppShell.module.css).
Nutshell hoje compõe TopMenu + main sem SideMenu em `AppShellConnector` quando
`activeModuleId === 'universidade-corporativa'` (não depende do pacote publicado).

Quando o pacote publicar essa prop, o Nutshell pode trocar a composição local
por `<AppShell hideSideMenu />` e deletar `AppShellImmersive.module.css`.

## Diff

```diff
 export interface AppShellProps {
   ...
   subHeader?: SubHeaderProps;
+  hideSideMenu?: boolean;
 }

-export function AppShell({ children, topMenu, sideMenu, subHeader }: AppShellProps) {
+export function AppShell({ children, topMenu, sideMenu, subHeader, hideSideMenu = false }: AppShellProps) {
   return (
     <div className={styles.shell}>
       <TopMenu {...topMenu} />
       <div className={styles.body}>
-        <SideMenu {...sideMenu} />
-        <div className={styles.main}>
+        {!hideSideMenu ? <SideMenu {...sideMenu} /> : null}
+        <div className={[styles.main, hideSideMenu ? styles.mainFull : ""].filter(Boolean).join(" ")}>
```

CSS:

```css
.mainFull {
  margin-left: 0;
}
```

## Motivo

Studio UC (Universidade) precisa de tela full-bleed sem o SideMenu global
competindo com o painel Design | Páginas.
