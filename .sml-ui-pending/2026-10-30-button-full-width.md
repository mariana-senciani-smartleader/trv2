---
date: 2026-10-30
target: packages/components/src/Button/ (e o embrulho do Tooltip)
summary: prop `fullWidth` no Button para ocupar a largura do contêiner, inclusive dentro do Tooltip
---

## Problema

A lista "Pendências no ciclo" da dashboard de Desempenho tem uma coluna de ação de 112px com um botão
por linha (Iniciar, Continuar, Assinar, Visualizar). Com larguras diferentes, os botões ficam
desalinhados. O botão desativado vem embrulhado pelo `Tooltip` do DS, então o embrulho também
precisa ocupar a coluna. O Nutshell fazia isso com CSS local sobre `button` e o filho do contêiner
(`Dashboard.module.css`, `.pendingAction`), o que viola a regra de zero override do `@smartleader/ui`.
O override foi removido na `feat/performance-dashboard`.

## Proposta

- `Button` ganha `fullWidth?: boolean`: `width: 100%` e conteúdo centralizado.
- O wrapper do `Tooltip` repassa a largura quando o filho é `fullWidth` (ou ganha `fullWidth` próprio).

Depois de publicado, usar `fullWidth` no `ActionButton` de
`src/modules/admin/performance/components/dashboard/PendingActionsCard.tsx` e tirar o comentário que
aponta para este arquivo em `Dashboard.module.css`.
