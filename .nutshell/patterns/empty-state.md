---
title: Empty state pattern
updated: 2026-04-18
author: allan
tags: [patterns, empty-state, ui]
related: [../components/content-container.md]
---

# Empty state pattern

Referência: `AgendaEmptyState`.

Padrão para estados vazios quando funcionalidade não está conectada ou configurada.

## Layout

- Flex column, centralizado
- Padding generoso (`spacing-9xl` top)

## Ilustração

- Ícone Lucide dentro de círculo pulsante (`brand-50` bg)
- Dots flutuantes ao redor

## Texto

- Título: `text-lg/semibold`
- Subtítulo: `text-sm/regular` em `text-tertiary`

## CTA

- Botão primário (`brand-600`, `radius-md`) com ícone + label

## Animações

- `float` (4s)
- `pulse` (3s)
- `floatDot` (3s a 4s)
- Todas `ease-in-out infinite`

## Container

Dentro de `ContentContainer` para manter o card visual.
