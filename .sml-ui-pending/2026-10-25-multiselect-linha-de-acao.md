---
title: MultiSelect · linha de AÇÃO no painel, além das opções marcáveis
date: 2026-10-25
origin: módulo de OKR (feat/metas-okr-v2) · CycleVisibilitySelect, na barra de ciclo
author: Raphael + Claude
target: packages/components/src/MultiSelect
status: pendente · aplicar no sml-ui na primeira oportunidade
summary: o painel do MultiSelect só renderiza checkbox+label; option com `onSelect`/`disabled` é ignorada, e por isso um seletor do OKR segue sendo local
---

## Problema

Na revisão de DS, três dos quatro seletores locais do módulo de OKR viraram
`MultiSelect`/`Select`. O quarto, o `CycleVisibilitySelect` (reabilitar ciclo
escondido do dropdown), não tem como migrar: o painel dele tem uma **linha de
ação** no topo · "Reabilitar (N)" · acima das opções marcáveis.

O `SelectOption` já declara o que seria preciso:

```ts
onSelect?: () => void;        // "Ação custom ao clicar em vez de selecionar o value"
disabled?: boolean;
separatorBefore?: boolean;
icon?: ReactNode;
```

Mas quem implementa esses quatro é o `Select`. O `MultiSelect` ignora todos e
sempre desenha `checkbox + label`, com `onMouseDown` fixo em `toggle(o.value)`
(`MultiSelect.tsx`, o `filtered.map` do painel). Confirmado na **0.30.1**.

## Por que a ação precisa estar DENTRO do painel

Fora dela, ao lado da caixa, o botão fica órfão na barra de ciclo e lê como uma
terceira ação da toolbar · decisão de produto de 15/09/2026, registrada no
comentário do componente. No topo do painel ele é lido como "o que fazer com o
que acabei de marcar".

## O que fazer no sml-ui

No `filtered.map` do painel, honrar o que o `SelectOption` já promete:

- `onSelect` → dispara em vez de `toggle(o.value)`, e **sem** renderizar o box;
- `disabled` → desabilita a linha (o "Reabilitar" nasce apagado, sem marcação);
- `separatorBefore` → divisória acima (separa a ação do grupo marcável);
- `icon` → visual à esquerda no lugar do checkbox.

Com isso o `CycleVisibilitySelect` vira:

```tsx
<MultiSelect
  options={[
    { value: '__restore', label: `Reabilitar${n ? ` (${n})` : ''}`,
      icon: <Icon name="refresh-ccw-01" size={16} />, disabled: n === 0, onSelect: restore },
    ...hidden.map((c, i) => ({ value: c.id, label: c.name, separatorBefore: i === 0 })),
  ]}
  value={marked}
  onChange={setMarked}
  placeholder={`${hidden.length} ciclo${hidden.length === 1 ? '' : 's'} removido${hidden.length === 1 ? '' : 's'}`}
/>
```

## Quando isso cair

Trocar `src/modules/shared/metas/components/CycleVisibilitySelect.tsx` pelo
`MultiSelect` e apagar, se ninguém mais usar, o `SelectCheckBox.tsx` e o
`components/multi-select-filter.module.css` · hoje os dois existem só pra ele.
