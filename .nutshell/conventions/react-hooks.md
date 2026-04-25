---
title: React hooks · effects, refs, derived state
updated: 2026-04-25
author: Allan Mineiro
tags: [conventions, react, hooks, performance]
related: [contexts.md, eslint.md, performance.md]
---

# React hooks · regras obrigatórias

Padrões que protegem o projeto de re-renders extras, closures stale, HMR quebrado e bugs invisíveis. Toda violação deve ter justificativa explícita no código.

## Regra 1 · `setState` dentro de `useEffect` é anti-pattern

O lint `react-hooks/set-state-in-effect` flaga isso. Antes de pensar em `eslint-disable`, **tente derivar**.

### Como NÃO fazer

```tsx
// ❌ effect que sincroniza state derivado
const [theme, setTheme] = useState<'light' | 'dark'>('light');
useEffect(() => {
  setTheme(preference === 'system' ? systemTheme : preference);
}, [preference, systemTheme]);
```

Problema · render extra a cada mudança, lógica espalhada, lint warning.

### Como fazer (correto)

```tsx
// ✅ derivar diretamente no render
const theme = preference === 'system' ? systemTheme : preference;
```

Se for cálculo caro · `useMemo`. Se for transformação simples · cálculo direto.

### Quando bypass é aceitável

Padrão **sync external state** · prop externa que dispara animação fire-and-forget, ou sincronização one-shot quando outro context muda. Exemplos reais no projeto · `AccountTransitionOverlay.tsx` (departing prop dispara overlay de entrada/saída), `NavigationProvider.tsx` (currentProfile muda → reset módulo ativo pra 'inicio').

Nesses casos:

```tsx
// eslint-disable-next-line react-hooks/set-state-in-effect
setActiveModuleId('inicio');
```

E **sempre** com comentário acima do bloco explicando o porquê (não apenas o disable). Ver [`eslint.md`](eslint.md) pra política completa.

## Regra 2 · Refs nunca atualizadas durante o render

Ref update é side effect. Fazer no render quebra concurrent rendering e dispara warning do React 19.

### Como NÃO fazer

```tsx
// ❌ ref atualizada durante o render
const onReadyRef = useRef(onReady);
onReadyRef.current = onReady; // executa no render!
```

### Como fazer (correto)

```tsx
// ✅ ref sincronizada via effect
const onReadyRef = useRef(onReady);
useEffect(() => { onReadyRef.current = onReady; }, [onReady]);
```

Padrão usado pra estabilizar callbacks dentro de outros effects sem adicioná-los como dep (que causaria re-runs desnecessários quando o consumer recria a função).

## Regra 3 · `useCallback` / `useMemo` deps obrigatórias

React Compiler depende de deps corretas pra otimizar. Lint `react-hooks/exhaustive-deps` é warning, não erro · **mas tratar como erro**.

```tsx
// ✅ todas as deps externas listadas
const calculate = useCallback(() => {
  doStuff(mainNavItems.length);
}, [mainNavItems.length]);
```

Se a dep recria a cada render, o problema está antes (geralmente · objeto/array/função sendo criado inline em algum pai). Resolver lá, não silenciar aqui.

## Regra 4 · Effects com cleanup

Todo effect que cria recurso (timer, listener, observer) **deve** retornar cleanup.

```tsx
useEffect(() => {
  const timer = setTimeout(() => { /* ... */ }, 500);
  return () => clearTimeout(timer);
}, [deps]);

useEffect(() => {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  function onChange(e: MediaQueryListEvent) { setSystemTheme(e.matches ? 'dark' : 'light'); }
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}, [preference]);
```

## Regra 5 · `useState` com inicializador caro

Se o valor inicial vem de `localStorage`, parsing JSON, ou cálculo, usar **lazy initializer** (função, não valor).

```tsx
// ✅ executa só na montagem
const [variant, setVariant] = useState<SidebarVariant>(() => {
  const stored = localStorage.getItem('sl-sidebar-variant');
  return stored === 'modern' ? 'modern' : 'classic';
});

// ❌ executa em todo render (mesmo que ignorado)
const [variant, setVariant] = useState<SidebarVariant>(
  localStorage.getItem('sl-sidebar-variant') === 'modern' ? 'modern' : 'classic'
);
```

## Checklist rápido antes de mergear

- [ ] Nenhum `setState` em `useEffect` sem justificativa por escrito acima do disable.
- [ ] Nenhuma ref atualizada fora de `useEffect`.
- [ ] Todos os effects que criam timer/listener/observer retornam cleanup.
- [ ] Deps de `useEffect` / `useCallback` / `useMemo` completas (lint passa sem `exhaustive-deps` warning).
- [ ] Inicializadores caros de `useState` usam função, não valor.
- [ ] `npm run lint` passa sem erros novos.
