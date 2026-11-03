---
date: 2026-11-03
target: packages/components/src/SectionMenu/ (novo)
summary: Componente `SectionMenu` · menu lateral fixo de uma seção (grupos em acordeão, item ativo, selo), hoje desenhado à mão no Setup do Nutshell
---

## Por quê

O Módulo Setup do Smartleader atual tem um painel lateral sempre aberto ao lado
do rail: título da seção, grupos recolhíveis (Configurações Gerais, Estratégia,
Configurações Avançadas), item ativo e selo "Novo". O DS não tem nada pra isso:

- o `SideMenu` Classic só abre submenu em popover de hover;
- o `SideMenu` Modern abre submenu em acordeão inline, mas é o menu do app
  (ícone por item, recolher, card de suporte) e não serve para uma seção.

Sem componente, o Nutshell desenha o painel em
`src/modules/admin/setup/components/SetupMenu.tsx` (+ `.module.css`), copiando
as medidas do submenu do `SideMenu` Classic. O Setup (#115), Administradores
(#86) e Campos Personalizados (#112) já usam a mesma casca, e outros módulos
com configurações próprias vão pedir o mesmo menu (revisão de DS do #115).

## Status

**Não aplicado** no `../sml-ui`. O Nutshell compõe localmente (ver acima).

## Proposta

```tsx
export interface SectionMenuItem {
  id: string;
  label: string;
  /** Destino · o componente desenha `<a href>` e chama `onSelect` no clique comum. */
  href: string;
  /** Selo ao lado do rótulo (ex. "Novo"). */
  badge?: string;
}

export interface SectionMenuGroup {
  id: string;
  label: string;
  items: SectionMenuItem[];
}

export interface SectionMenuProps {
  /** Título pequeno no topo (ex. "Módulo Setup"). */
  title: string;
  groups: SectionMenuGroup[];
  /** Item da tela aberta · acende e abre o grupo dele. */
  activeId: string | null;
  /** Clique comum num item (ctrl/cmd/meio seguem o href). */
  onSelect: (id: string) => void;
  /** Só um grupo aberto por vez. Default true. */
  singleOpen?: boolean;
}
```

## Comportamento e medidas (as do Nutshell hoje)

- Painel com rolagem própria, altura toda abaixo do TopMenu, borda à direita.
- Cabeçalho de 40px, `--sl-text-xs`, `--sl-gray-400`, borda embaixo (igual ao
  `subMenuHeader` do Classic).
- Grupo e item com 40px, `padding: --sl-spacing-md --sl-spacing-lg`,
  `--sl-radius-sm`, hover `--sl-bg-secondary`, sem quebra de linha (reticências
  com o nome no `title`). Item recuado 24px.
- Grupo aberto em `--sl-gray-100` com borda `--sl-border-secondary`; chevron
  gira 180°.
- Ativo `--sl-brand-700` semibold; no dark, branco bold.
- Grupo da tela atual abre sozinho; ao abrir uma tela o painel rola até o item.
- Abaixo de 768px vai pra cima do conteúdo, na largura toda.

A largura (288px no Setup: os 270px do legado + a barra de rolagem) fica com o consumidor.
