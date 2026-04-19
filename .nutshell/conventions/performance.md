---
title: Performance · build, bundle, re-renders
updated: 2026-04-18
author: allan
tags: [conventions, performance, bundle, build]
---

# Performance

## Build

1. Build deve ser mantido rápido (**<500ms**). Monitorar conforme projeto cresce.
2. Evitar dependências desnecessárias. Avaliar bundle size antes de adicionar.
3. CSS Modules geram hash scoped: sem conflitos, sem bloat.

## Bundle

1. Imagens: usar formatos otimizados (WebP/AVIF), comprimir antes de adicionar ao projeto.
2. SVGs inline para ícones: evitar requests HTTP extras.
3. Avaliar peso de qualquer lib nova antes de adicionar (bundlephobia, bundlejs.com).

## Runtime

1. Evitar re-renders desnecessários:
   - `useCallback` para handlers passados como props
   - `useMemo` para cálculos pesados
2. Listas grandes: `key` estável, considerar virtualização quando >100 itens visíveis
3. Context com muitos consumers: dividir em providers menores por slice de dado

## Reciclagem

Conforme o sistema cresce, **reciclar código**: extrair padrões repetidos para `src/components/shared/` e documentar em `.nutshell/patterns/`.

## Futuro

- Considerar lazy loading de módulos quando houver routing
- Code splitting por módulo (cada módulo tem seu chunk)
