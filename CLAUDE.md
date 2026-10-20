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
13. **Nomes 100% em inglês**: component/types/props/files/dirs/funções/variáveis em EN · **nunca misturar PT+EN num mesmo identificador** (❌ `CardPesquisa`, `onSelecionar`, `PesquisaProps`). Apenas labels/copy user-facing podem ser PT-BR. Mesma regra do `@smartleader/ui` (`CONTRIBUTING.md`). Detalhes em `.nutshell/conventions/component-checklist.md`.
14. **Componente novo no `@smartleader/ui` usado no Nutshell ⇒ sincronizar o pacote**: ao adicionar/usar um componente novo do DS, o Nutshell precisa do pacote atualizado (modo local: `npm run sml-ui:push` · modo publicado: bump da versão **e** install limpo · o npm cacheia, às vezes precisa `rm -rf node_modules/@smartleader/ui && npm install` ou `npm ci`), senão o import resolve `undefined` e a app quebra na inicialização. O guardrail `npm run check:sml-ui` (roda em `predev`/`prebuild` · então também no build de deploy) valida (a) que todo import de valor de `@smartleader/ui` existe no pacote instalado e (b) que a versão instalada satisfaz o range do `package.json` · falha cedo com mensagem acionável. Deploy deve usar `npm run build` (não `vite build` direto). Detalhes em `.nutshell/conventions/sml-ui-consumer.md`.
15. **Fonte sempre via token**: todo texto usa `var(--sl-font-family-body)` / `-display` (ou herda o body) · nunca família hardcoded (`font-family: Arial`, `fontFamily: 'Helvetica'`), senão o trecho ignora a fonte escolhida pelo usuário. Hardcode só se estiver na allowlist de `.nutshell/design-system/typography.md`. Enforcement automático: guardrail `npm run check:fonts` (`predev`/`prebuild`/pre-commit) + regra ESLint · ao criar exceção nova, registrar no doc **e** na `ALLOWLIST` de `scripts/check-fonts.mjs`.
16. **React Router é a fonte de verdade do roteamento**: URL de verdade pra tudo, o menu dirige e reflete a navegação. **Proibido roteamento soft**: guardar rota em `useState`/context próprio, `window.history.pushState`/`replaceState` direto, ou eventos custom de navegação. Navegar sempre via `useNavigation()` (`navigateTo`/`navigateToSub`) ou `Link`/`Navigate`; `activeModuleId`/`activeSubNavId` são derivados da URL (read-only). Todo item de menu navegável precisa de slug no registry `src/config/navigation/routes.ts` · o guardrail `npm run check:routes` (`predev`/`prebuild`/pre-commit) falha se faltar. Slugs em inglês, termos compostos com hífen. Detalhes em `.nutshell/conventions/routing.md` e `.nutshell/architecture/006-react-router.md`.

17. **Decisão de negócio não mora em componente**: condição que responde "o sistema permite?" ou "qual é o resultado?" vive em `<módulo>/rules/`, TypeScript puro, zero React · é o código que a implementação real **copia** em vez de reescrever, e o que faz a mesma regra valer na tela e na validação. A fronteira é: **se muda com o framework, não é regra** (mapear farol pra classe CSS fica no componente; decidir a cor do farol, não). Vale pra regra nova · módulo existente migra quando for mexido, não em mutirão. Detalhes em `.nutshell/conventions/port-handoff.md`.

18. **Valor com token vira token, e isso é dito**: pedido com número cru que a escala cobre (padding, gap, margin, raio, tamanho de fonte, cor) é aplicado com **o token mais próximo**, avisando na hora · *"aplicado padding de 8px por ser token do DS (`--sl-spacing-md`); se precisar de 9px mesmo, confirme"*. Empate resolve pro menor, citando os dois. **Valor fora da escala só entra com confirmação explícita.** Não vale pra número que não é vocabulário do DS (coordenada medida, geometria da peça, `%`/`vw`, duração, z-index) · ali o número tem motivo, e o motivo vai no comentário. Escadas e formato em `.nutshell/design-system/tokens.md`.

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
| Regra de negócio, handoff pra quem implementa, mapa pra API | `.nutshell/conventions/port-handoff.md` |
| Imagem no `public/` · peso, formato, referência | `.nutshell/conventions/assets.md` |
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

# Sessão de dev (Nutshell + NutBook do sml-ui · zero token Claude na rotina)
npm run nutshell:wake  # Sobe Nutshell (5173) + NutBook (6006) · idempotente, self-healing
                       # Começa perguntando a branch: Enter = atual · nº = trocar · n = projeto novo
                       # Escapes: NUTSHELL_BRANCH=<nome> (sem prompt) · NUTSHELL_NO_BRANCH_PICK=1 (pula)
npm run nutshell:bye   # Derruba ambos · SIGTERM → SIGKILL fallback · despedida randômica
```

> **Primeiro run depois do clone** · prefira o slash command `/nutshell:wake`. Ele roda o mesmo script de wake mas o Claude fica disponível pra diagnosticar erro de auth (GitHub), clone do `../sml-ui`, deps do NutBook, porta travada · qualquer coisa que normalmente travaria o setup. Sai limpo se o script terminar com exit 0.

> **Rotina diária** (depois do primeiro setup ok) · use `npm run nutshell:wake` / `npm run nutshell:bye` direto no terminal · zero token. Os scripts ficam em `scripts/dev-wake.sh` / `scripts/dev-bye.sh`, são idempotentes, detectam servidor já rodando, aguardam marker `Local:` no log, tratam erros com exit codes específicos. NutBook (porta 6006 · `apps/nutbook` no sml-ui) é opcional · se `../sml-ui` não existe, o script de wake oferece clonar via SSH (`git@github.com:Smartleader/sml-ui.git`); recusando, Nutshell sobe sozinho.

> `npm run setup` continua sendo o passo de auth pros pacotes `@smartleader/*` (gera `.npmrc` via `gh auth login`). O `npm run nutshell:wake` chama ele automaticamente se faltar `.npmrc`. Detalhes em `.nutshell/conventions/sml-ui-consumer.md`.

## Slash commands (Claude Code)

Atalhos de sessão versionados em `.claude/commands/nutshell/`. Detalhes em [`.nutshell/conventions/slash-commands.md`](.nutshell/conventions/slash-commands.md).

- `/nutshell:wake` · **primeiro run + recovery** · roda `scripts/dev-wake.sh` e Claude diagnostica qualquer erro (auth GitHub, clone do sml-ui, deps do NutBook, porta travada). Use no primeiro setup do clone e sempre que o script falhar. Rotina diária com setup ok · use `npm run nutshell:wake` (sem token).
- `/nutshell:bye` · **recovery only** · roda `scripts/dev-bye.sh` e diagnostica se porta ficou travada. Pra rotina diária use `npm run nutshell:bye` (sem token).

## Claude Code · agent default (`.claude/settings.json`)

`.claude/settings.json` é **versionado** e fixa `"agent": "claude"`. Sem isso, plugins do marketplace Claude Code (ex. `brand-squad`) injetam `agent: <chief>` como default global e qualquer `claude` rodado dentro do repo abre em modo read-only. **Não remover.**

Precedência de settings que o Claude Code mergeia (do menor pro maior, último vence):

1. Defaults dos plugins (`~/.claude/plugins/cache/*/settings.json`) · causa do bug do brand-chief
2. User settings (`~/.claude/settings.json`) · sua máquina, todos os projetos
3. **Project shared** (`.claude/settings.json`) · versionado, todos os devs do repo
4. **Project local** (`.claude/settings.local.json`) · gitignored, suas permissões pessoais

`permissions.allow` é unificado (não substituído) entre os 4 níveis, então o `.local.json` adiciona às permissões do shared sem precisar repetir.
