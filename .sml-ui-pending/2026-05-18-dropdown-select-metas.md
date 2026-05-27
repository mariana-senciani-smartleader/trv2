---
title: Dropdown e Select · não portados no DS 4.0
date: 2026-05-18
origin: módulo Metas (feat/metas-okrs-port) · Fase 3.1 OkrsHierarchyTab
author: Heverton + Claude
status: pendente · aplicar no sml-ui na primeira oportunidade
related-figma:
  - 'Dropdowns: 18:0 (Dropdown + Select + _Select menu item)'
  - 'Select: fcee9609... (não-portado · dep quebrada)'
---

# Dropdown e Select · gap de DS

A migração OKR (Nutshell · `feat/metas-okrs-port`) precisa de **Select** (dropdown de seleção única) e **DropdownMenu** (menu de ações tipo 3-dots) em vários pontos:

- **Select** · formulários de OKR/KR/KR filho (Setor, Unidade, Tipo growth/redução, OKR pai, Ciclo ativo no header)
- **DropdownMenu** · ações por linha de OKR/KR (Editar · Criar KR/Criar KR filho · Encerrar · Excluir)

Em `.nutshell/references/figma-ds-4.md` esses dois itens estão marcados como `⏳ NOT DONE` / `⏳ P0` há vários sprints. Pra desbloquear a Fase 3 da migração, construímos versões **locais ao módulo Metas** em:

- `src/modules/shared/metas/components/MetasSelect.tsx` (+ `styles/select.module.css`)
- `src/modules/shared/metas/components/MetasDropdownMenu.tsx` (+ `styles/dropdown.module.css`)

## Intenção

Quando `@smartleader/ui` exportar `Select` e `Dropdown` (ou equivalentes do DS 4.0), substituir as referências locais por imports do pacote e remover os componentes/CSS modules locais.

## Requisitos atendidos pela implementação local (pra balizar a versão DS)

### Select

- Trigger igual a Input height 40 + borda secondary + radius-md
- Foco visível com outline brand-500
- Suporte a placeholder texto e `disabled`
- Menu absolute com `z-index: 80`, shadow, max-height 240px com scroll interno
- `role="listbox"` no menu, `role="option"` + `aria-selected` em cada item
- Fechar com clique fora ou tecla Escape
- Suporte a `triggerText` custom (no header da Hierarchy mostramos `Ciclo: {nome}`)
- Dark mode automático via tokens

### DropdownMenu (3-dots)

- Trigger ícone `MoreVertical` 32x32, hover bg-secondary
- Suporte a items com `danger` (vermelho com hover error-50) e `disabled`
- Stop propagation no trigger e nos items (linha do KR/OKR também é clicável)
- `role="menu"` + `role="menuitem"` por item
- Fechar com clique fora ou Escape
- Dark mode automático via tokens

## Onde substituir depois

Quando subir Dropdown/Select no DS:

```bash
grep -rn "MetasSelect\|MetasDropdownMenu" src/modules/shared/metas
```

Trocar imports + deletar:

- `src/modules/shared/metas/components/MetasSelect.tsx`
- `src/modules/shared/metas/components/MetasDropdownMenu.tsx`
- `src/modules/shared/metas/styles/select.module.css`
- `src/modules/shared/metas/styles/dropdown.module.css`
