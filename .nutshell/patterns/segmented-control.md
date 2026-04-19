---
title: Segmented control pattern
updated: 2026-04-18
author: allan
tags: [patterns, segmented-control, filters, tabs]
related: [../modules/smart-connector.md, charts.md]
---

# Segmented control pattern

Pill compacto reutilizável pra filtros e abas contextuais.

Referências existentes:
- Range filter do `AreaChart` em `UsagePanel` (1D/5D/1M/3M/6M/1A)
- Language tabs no `EndpointDetailModal` (cURL/JS/React/Vue/Node/Python)

## Container

- `inline-flex`
- `padding: 3px`
- `bg-secondary`, `border-secondary`
- `radius-md`

## Opção (default)

- `padding: 6px 12px`
- `text-xs/semibold`
- Cor `text-tertiary`

## Opção ativa

- `bg-primary`
- `box-shadow: 0 1px 2px 0 rgba(16,24,40,0.05)`
- Cor `text-primary`

## Dark mode · ativo

- `bg: var(--sl-gray-200)`
- `box-shadow: 0 1px 2px 0 rgba(0,0,0,0.4)`

## Hover inativo

Cor muda pra `text-secondary`.

## Acessibilidade

- `role="tablist"` no container
- `role="tab"` + `aria-selected` em cada opção
