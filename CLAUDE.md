# CLAUDE.md · Smartleader Nutshell

**Iniciativa Nutshell**: tudo que o designer toca no Figma vira código real. Frontend Smartleader migrado de Vue.js 2 para React 19 + TypeScript.

Stack: **React 19 + TS 6 + Vite 8 + CSS Modules + tokens próprios (sem Tailwind) + Inter + Lucide React**.

## Onde está a memória do projeto

A memória viva do Nutshell vive em **`.nutshell/`**, organizada por domínio. Este arquivo é só um índice fino com invariantes e um guia de navegação.

- **Primeiro passo**: [`.nutshell/INDEX.md`](.nutshell/INDEX.md)
- **Como Claude mantém**: [`.nutshell/AUTOUPDATE.md`](.nutshell/AUTOUPDATE.md)
- **Explicação geral da pasta**: [`.nutshell/README.md`](.nutshell/README.md)

## Invariantes (valem sempre)

1. **Dark mode obrigatório** em todo componente novo. Usar apenas tokens (`var(--sl-*)`), nunca hardcode hex.
2. **Sem Tailwind**. CSS Modules + `tokens.css` são a única fonte visual.
3. **Sem em dash** (`—`) em textos autorados em português. Usar `·`, `:`, `,`, `.`, ou `-` (hífen). Detalhes em `.nutshell/product/tone-of-voice.md`.
4. **Antes de criar qualquer componente**, ler `.nutshell/conventions/component-checklist.md`.
5. **Figma DS 4.0 é fonte de verdade visual**. Conflito com código → ajustar o código. Node IDs em `.nutshell/references/figma-ds-4.md`.
6. **TypeScript estrito**: nunca `any`, nunca `@ts-ignore`, nunca `as` pra silenciar erro.
7. **SideMenu footer**: sempre checar `footerNavItems.length > 0` antes de renderizar (array vazio causa crash).
8. **npm run build** DEVE passar antes e depois de qualquer mudança.
9. **Context split obrigatório**: todo Context novo vira `XContext.ts` (types + `createContext`) + `XProvider.tsx` (Provider). Nunca misturar · quebra HMR. Detalhes em `.nutshell/conventions/contexts.md`.
10. **`setState` em `useEffect` é anti-pattern**: derivar via render/`useMemo` quando possível. `eslint-disable` só com justificativa por escrito. Detalhes em `.nutshell/conventions/react-hooks.md`.
11. **Lint passa limpo antes de commit**: zero erros, zero warnings novos. Política de `eslint-disable` em `.nutshell/conventions/eslint.md`.
12. **Zero override local de estilo do `@smartleader/ui`**: nada de CSS no Nutshell ajustando classe/comportamento de componente que vive no pacote · CSS é fonte de verdade no `sml-ui`. Quem tem o repo `sml-ui` aberto edita lá direto. Quem **não tem**, cria um arquivo em `.sml-ui-pending/` descrevendo a mudança intencionada · esse arquivo só existe pra ser aplicado no `sml-ui` na primeira oportunidade. Detalhes em `.nutshell/conventions/sml-ui-sync.md` (seção "Overrides proibidos · arquivo temporário").

## Guia de navegação por tarefa

Ler sob demanda conforme o contexto da tarefa:

| Se a tarefa envolve... | Leia... |
|---|---|
| Design system, tokens, dark mode, tipografia, responsive | `.nutshell/design-system/` |
| Pattern reutilizável (modal, chart, segmented control, animação, popover) | `.nutshell/patterns/` |
| Componente do shell (TopMenu, SideMenu, ModuleHeader, etc) | `.nutshell/components/[nome].md` |
| Módulo específico do produto (Smart Connector, Pesquisas) | `.nutshell/modules/[nome].md` |
| Regra de produto, tom, copy, terminologia | `.nutshell/product/` |
| Convenção de código (TS, a11y, forms, CSS, dark mode, git, performance) | `.nutshell/conventions/` |
| Criar Context/Provider novo (HMR, ordem de provider, hook consumer) | `.nutshell/conventions/contexts.md` |
| `useEffect`, refs, derived state, `useCallback`/`useMemo` deps | `.nutshell/conventions/react-hooks.md` |
| Lint warning, política de `eslint-disable`, regras ativas | `.nutshell/conventions/eslint.md` |
| Decisão arquitetural (stack, CSS, multi-account, dev mode, navegação) | `.nutshell/architecture/` |
| Consumir `@smartleader/ui` (auth, setup, troubleshoot 401) | `.nutshell/conventions/sml-ui-consumer.md` |
| Roadmap ou estado atual | `.nutshell/roadmap/` |
| Fonte externa (Figma, Storybook, Vue legacy) | `.nutshell/references/` |

## Protocolo de auto-escrita

Claude mantém `.nutshell/` automaticamente conforme o trabalho acontece. Quando criar componente novo, decidir arquitetura, identificar pattern ou receber feedback com alcance de projeto, Claude atualiza o arquivo correspondente. Protocolo completo: [`.nutshell/AUTOUPDATE.md`](.nutshell/AUTOUPDATE.md).

## Commands

```bash
# Setup
npm run setup        # Auto-detecta · usa yalc se sml-ui está em ../sml-ui (zero auth), senão fluxo gh login web
npm run setup:clean  # Reverte yalc (restaura semver) · rodar antes de commitar mudanças no package.json

# Dev day-to-day
npm install          # Install dependencies
npm run dev          # Start dev server Nutshell (Vite · porta 5173)
npm run build        # Type check + build (tsc -b && vite build)
npm run lint         # ESLint
npm run preview      # Preview production build

# Sessão de dev (Nutshell + NutBook do sml-ui · zero token Claude)
npm run wake         # Sobe Nutshell (5173) + NutBook (6006) · idempotente, self-healing
npm run bye          # Derruba ambos · SIGTERM → SIGKILL fallback · despedida randômica
```

> Primeira clonagem · roda `npm run setup` antes do `npm install` · ele autentica no GitHub via `gh auth login` e gera o `.npmrc` local. Detalhes em `.nutshell/conventions/sml-ui-consumer.md`.

> `npm run wake` / `npm run bye` rodam scripts shell idempotentes em `scripts/dev-wake.sh` / `scripts/dev-bye.sh`. Use eles na rotina · zero token. Detectam servidor já rodando, aguardam marker `Local:` no log, tratam erros com exit codes específicos. NutBook (porta 6006 · `apps/nutbook` no sml-ui) é opcional · se `../sml-ui` não existe, Nutshell sobe sozinho.

## Slash commands (Claude Code)

Atalhos de sessão versionados em `.claude/commands/nutshell/`. Detalhes em [`.nutshell/conventions/slash-commands.md`](.nutshell/conventions/slash-commands.md).

- `/nutshell:wake` · **recovery only** · roda `scripts/dev-wake.sh` e diagnostica via Claude se exit code != 0. Pra rotina diária use `npm run wake` (sem token).
- `/nutshell:bye` · **recovery only** · roda `scripts/dev-bye.sh` e diagnostica se porta ficou travada. Pra rotina diária use `npm run bye` (sem token).
