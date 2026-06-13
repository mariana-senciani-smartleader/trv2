---
title: Component checklist · obrigatório antes de criar
updated: 2026-06-13
author: Allan Mineiro
tags: [conventions, checklist, components]
related: [dark-mode.md, css.md, typescript.md, accessibility.md, react-hooks.md, contexts.md, eslint.md, ../design-system/tokens.md]
---

# Component checklist · obrigatório antes de criar

Antes de iniciar a construção de qualquer componente novo, OBRIGATORIAMENTE revisar:

## Naming · 100% inglês (obrigatório)

Todo identificador de código é **100% inglês**: component, types, props, nomes de arquivo, pastas, funções e variáveis. **Nunca misturar PT+EN num mesmo identificador.** Só labels/copy user-facing (texto que o usuário lê na tela) podem ser PT-BR.

- ✅ `ContentCard`, `SurveyList`, `onSelect`, `SurveyListProps`, pasta `UniversityHero/`
- ❌ `CardPesquisa`, `onSelecionar`, `PesquisaProps`, `RelatorioModal`, pasta `Colaboradores/`

Mesma regra do `@smartleader/ui` (ver `CONTRIBUTING.md` lá · há um `pnpm check:naming` na CI do pacote que valida nome de pasta/arquivo de componente). No Nutshell o gate é o review · esta checklist + invariante 13 do `CLAUDE.md`.

## 1. Convenções do projeto

- [../conventions/css.md](css.md) · tokens, module isolation, naming
- [../conventions/dark-mode.md](dark-mode.md) · regras obrigatórias dark mode
- [../conventions/typescript.md](typescript.md) · strict, no any/as/ts-ignore
- [../conventions/accessibility.md](accessibility.md) · ARIA, keyboard, contraste
- [../conventions/forms.md](forms.md) · se o componente tem input/form
- [../conventions/react-hooks.md](react-hooks.md) · se o componente usa `useEffect`/refs/state derivado · evitar `setState` em effect
- [../conventions/contexts.md](contexts.md) · se o componente cria Context novo · split obrigatório `XContext.ts` + `XProvider.tsx`
- [../conventions/eslint.md](eslint.md) · política de `eslint-disable` antes de silenciar qualquer warning

## 2. Design System 4.0 no Figma

Consultar o DS 4.0 para o componente correspondente. Ver [../references/figma-ds-4.md](../references/figma-ds-4.md) pros Node IDs.

**Figma-first**: se houver conflito entre código e Figma, ajustar o código.

## 3. Reuso antes de criar

Verificar se já existe um componente shared reutilizável em:

- `src/components/shared/`
- [../patterns/](../patterns/) para patterns documentados
- [../components/](../components/) para specs dos componentes do shell

Se 2+ módulos vão usar, mover pra shared. Senão, manter local.

## 4. Build validation

`npm run build` DEVE passar antes E depois das mudanças.

## 5. Figma-first + Design Squad

- Novos componentes DEVEM ser baseados no DS 4.0 do Figma
- Usar Figma MCP para extrair tokens, medidas e comportamentos
- A **Design Squad** tem acesso ao DS 4.0 e é responsável por criar novos elementos que sigam o estilo visual, mesmo quando não exista componente pronto. Devem combinar tokens, patterns e princípios visuais existentes.

## 6. Teste visual em ambos os temas

Obrigatório validar em light e dark mode antes de considerar pronto.
