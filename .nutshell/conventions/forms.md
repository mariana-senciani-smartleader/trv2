---
title: Forms · label, name, validação, máscaras
updated: 2026-04-18
author: allan
tags: [conventions, forms, validation]
related: [accessibility.md, component-checklist.md]
---

# Forms · validação e UX

## Regras obrigatórias

1. Inputs DEVEM ter `label` associado (via `htmlFor` ou wrapper `<label>`).
2. Inputs DEVEM ter `name` attribute (pra acessibilidade e forms).
3. Campos obrigatórios: usar `required` attribute + validação visual (borda vermelha com `--sl-error-500`).
4. Mensagens de erro: exibir abaixo do campo, font-size `--sl-text-sm`, color `--sl-error-600`.
5. Validação no `onBlur` (não a cada keystroke). Melhor UX e performance.
6. Máscaras de input (CPF, telefone, CEP): aplicar via `onChange` com regex.
7. Campos de email: validar formato no front + backend.
8. Campos de senha: mínimo 8 caracteres, feedback visual de força (futuro).
9. Formulários DEVEM ter `noValidate` no `<form>` pra usar validação custom, nunca a nativa do browser.
10. Botão submit: desabilitar durante envio (loading state), reabilitar após resposta.
