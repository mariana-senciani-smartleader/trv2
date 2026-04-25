---
title: ESLint · regras ativas e política de disable
updated: 2026-04-25
author: Allan Mineiro
tags: [conventions, eslint, lint, tooling]
related: [react-hooks.md, contexts.md, typescript.md]
---

# ESLint · política

Lint é guardrail, não decoração. `npm run lint` deve passar sem erros e sem warnings novos antes de qualquer commit.

## Rules ativas

Configuração em `eslint.config.js`:

- `@eslint/js` recommended · regras core JS.
- `typescript-eslint` recommended · regras TS estritas.
- `eslint-plugin-react-hooks` recommended · `rules-of-hooks`, `exhaustive-deps`, `set-state-in-effect`.
- `eslint-plugin-react-refresh` (preset `vite`) · `only-export-components` (Fast Refresh).

## As 3 regras que mais aparecem

### `react-refresh/only-export-components`

Arquivos de componente devem exportar **apenas componentes**. Causa raiz · misturar `createContext` + `Provider`. Solução · split em 2 arquivos. Ver [`contexts.md`](contexts.md). **Nunca disable.**

### `react-hooks/set-state-in-effect`

`setState` dentro de `useEffect`. Tentar derivar antes. Ver [`react-hooks.md`](react-hooks.md). Disable é aceitável apenas em padrão "sync external state" com justificativa.

### `react-hooks/exhaustive-deps`

Deps faltando em `useEffect`/`useCallback`/`useMemo`. Tratar como erro. Se a dep recria a cada render, problema está antes (geralmente · objeto/função criada inline em pai). **Nunca silenciar com disable** · resolver a fonte.

## Política de `eslint-disable`

### Forma

- Sempre `eslint-disable-next-line <rule>` (uma linha · não bloco).
- Sempre comentário **acima** do bloco explicando o porquê do bypass · não apenas em cima do disable. O leitor precisa entender a decisão sem ler o git blame.
- Sempre nome explícito da rule · nunca `eslint-disable-next-line` sem rule (dá blank check pra qualquer warning futuro passar).

```tsx
/* Reset to Inicio when profile changes — sync external state pattern · prop
   externa (currentProfile) muda → reset one-shot do módulo ativo. Não é loop
   de re-render porque o ref guard evita re-execução em renders subsequentes
   onde currentProfile não mudou. */
useEffect(() => {
  if (prevProfileRef.current !== currentProfile) {
    prevProfileRef.current = currentProfile;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveModuleId('inicio');
  }
}, [currentProfile]);
```

### Quando bypass é aceitável

- **Sync external state** · prop externa dispara state interno one-shot (ex · `AccountTransitionOverlay` reagindo a `departing`, `NavigationProvider` reagindo a mudança de profile).
- **Sync DOM size on mount** · `ResizeObserver` ou measurement no primeiro render que precisa setar state pra ajustar layout.
- **Animação fire-and-forget** · transição visual onde o state controla classe CSS de entrada/saída.

### Quando NÃO é aceitável

- Suprimir warning sem entender · sempre debugar primeiro.
- "Não tive tempo de refatorar" · refatore. Lint passa = código mergeable.
- Substituir derive por effect+disable · derive sempre vence.
- Faltar dep em `exhaustive-deps` · resolver na fonte (estabilizar callback no pai, mover constante pra fora do componente, etc.).

### Comentários proibidos

- `// eslint-disable` (bloco · afeta arquivo inteiro).
- `/* eslint-disable */` no topo do arquivo (idem).
- Disable sem nome de rule.
- Disable sem comentário de justificativa.

## TypeScript · ver [`typescript.md`](typescript.md)

Recap rápido · nunca `any`, nunca `as` pra silenciar erro, nunca `@ts-ignore` / `@ts-expect-error`. Se TS reclama, corrige a tipagem. Disable de TS é uma camada acima do disable de ESLint · igualmente proibido.

## Workflow

```bash
npm run lint        # antes de commitar · zero erros, zero warnings novos
npm run build       # TS estrito · zero erros
```

Se lint reportar warning em arquivo que você não tocou, é warning preexistente · documentar (TODO ou issue) mas não regredir. Warning novo introduzido pela sua mudança · resolver antes de mergear.

## Auditoria periódica

A cada quarter, rodar `npm run lint -- --max-warnings 0` e verificar se há acumulação de warnings preexistentes. Se sim, abrir issue de cleanup e atribuir.
