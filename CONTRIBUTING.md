# Contribuir · Nutshell

## TL;DR

1. **Branch** nova · `feat/pesquisas-pulse-detail` (espelha o prefixo de commit · tabela abaixo)
2. **Componente novo?** Antes leia [`.nutshell/conventions/component-checklist.md`](./.nutshell/conventions/component-checklist.md)
3. **Local vs pacote?** Tier 1 estável vai pro `@smartleader/ui` (processo 3 fases em [`sml-ui-sync.md`](./.nutshell/conventions/sml-ui-sync.md))
4. **Validar** · `npm run build && npm run lint` antes de PR
5. **PR** pro `main` · descrição com perfis afetados (admin/líder/colaborador/superadmin) + screenshots light/dark

## Branch naming · padrão obrigatório

Cria branch nova **para cada elemento** (módulo, tela, fluxo, fix, refactor). Nome espelha o prefixo de commit:

| Prefixo | Quando | Exemplos |
|---|---|---|
| `feat/` | Feature nova (módulo, tela, fluxo) | `feat/pesquisas-pulse-detail` · `feat/jornada-mission-modal` · `feat/superadmin-tenant-switch` |
| `fix/` | Bug fix | `fix/wake-pnpm-silent` · `fix/avatar-dropdown-overflow` · `fix/sidebar-overflow-popover` |
| `refactor/` | Refatoração sem mudar comportamento | `refactor/profile-context-split` · `refactor/navigation-config` |
| `style/` | CSS, tokens locais, tipografia | `style/jornada-palette-tweaks` · `style/dev-floating-bar` |
| `docs/` | README, `.nutshell/`, comentários | `docs/icon-coverage-report` · `docs/contributing` |
| `chore/` | Build, deps, scripts, hooks | `chore/bump-sml-ui-0-5-5` · `chore/dev-wake-timeout` |

**Regras**: kebab-case · lowercase · inglês · curto (até 4-5 palavras) · scope-first (módulo/componente afetado).

## Criar feature/módulo novo · 8 passos

1. **Identificar perfil ativo** · `useProfile` + `localStorage.sl-profile`. Em módulo split por role, editar **apenas** a view do role ativo
2. **Branch**: `feat/<module>-<short-name>` (ex `feat/jornada-mission-modal`)
3. **Local ou pacote?** · ver árvore de decisão abaixo
4. **Local** · `src/modules/<role>/<module>/...` ou `src/modules/shared/...` quando todos os perfis veem
5. **Ler obrigatório** antes de criar componente · [`.nutshell/conventions/component-checklist.md`](./.nutshell/conventions/component-checklist.md)
6. **Validar** · `npm run build && npm run lint` · dark mode em ambos os temas
7. **Memory update** · se a mudança tem alcance de projeto (decisão arquitetural, pattern, componente do shell), atualizar `.nutshell/` correspondente. Protocolo em [`.nutshell/AUTOUPDATE.md`](./.nutshell/AUTOUPDATE.md)
8. **PR** · descrição com perfis afetados + screenshots light/dark mode

### Local vs `@smartleader/ui` · árvore de decisão

| Cenário | Onde |
|---|---|
| Específico do Nutshell (`DevFloatingBar`, `ProfileSwitchModal`, `WhiteboardWelcomeModal`) | local · `src/components/devmode/` ou `src/components/layout/` |
| Tela/fluxo de módulo (detalhe de Pulse, formulário de missão Jornada) | local em `src/modules/<role>/<module>/` |
| Componente reutilizável imaturo · ainda mudando muito | local primeiro · promove pro pacote quando estabilizar |
| Componente Tier 1 maduro · será usado em 2+ telas | promover pro `@smartleader/ui` seguindo [sml-ui-sync.md](./.nutshell/conventions/sml-ui-sync.md) (3 fases) |

## Quality gates

Antes de abrir PR:

```bash
npm run build    # tsc + vite build · type errors bloqueiam
npm run lint     # ESLint zero warnings novos
```

Checagens manuais:
- **Dark mode** em ambos os temas (Sistema/Claro/Escuro)
- **Zero override local** de CSS do `@smartleader/ui` (invariante 12 do `CLAUDE.md`)
- **Pre-commit hook** (instalado por `npm run setup`) bloqueia `package.json` com `file:.yalc/...`

## Política Nutshell-empurra · `@smartleader/ui` recebe

O Nutshell é fonte de verdade dos componentes Tier 1. Quando o componente local amadurecer (estabilizou + 2+ telas usando), promover pro `@smartleader/ui`. Processo de 3 fases em [`.nutshell/conventions/sml-ui-sync.md`](./.nutshell/conventions/sml-ui-sync.md):

1. **Criação** · componente nasce aqui · validado em tela real
2. **Promoção** · refactor puramente apresentacional + entry NutBook + changeset + PR no `sml-ui`
3. **Cleanup** · troca import local pelo pacote, deleta cópia local

**Nunca vão pro pacote**: `DevFloatingBar`, `WhiteboardWelcomeModal`, `ProfileSwitchModal` · são exclusivos do Nutshell.

## Padrões obrigatórios

- **TypeScript estrito** · sem `any`, sem `@ts-ignore`, sem `as` pra silenciar erro
- **Tokens** `var(--sl-*)` · nunca hex hardcoded (cores via `@smartleader/ui-tokens`)
- **Dark mode obrigatório** em todo elemento novo · validar em ambos os temas
- **Names** em inglês · code 100% EN · UI text em PT-BR
- **Sem em dash** (`—`) em textos autorados em PT · usar `·`, `:`, `,`, `.`, ou `-` (hífen)
- **CSS Modules** · sem global styles dentro de `src/modules/<X>/`
- **Context novo** · split obrigatório `XContext.ts` + `XProvider.tsx` (invariante 9 do `CLAUDE.md`)
- **`setState` em `useEffect` é anti-pattern** · derivar via render/`useMemo` (invariante 10)
- **ESLint zero warnings novos** (invariante 11) · política de `eslint-disable` em [`.nutshell/conventions/eslint.md`](./.nutshell/conventions/eslint.md)
- **Acessibilidade** · ARIA correto · navegação por teclado · contraste WCAG AA · ver [`.nutshell/conventions/accessibility.md`](./.nutshell/conventions/accessibility.md)
- **`SideMenu` footer** · sempre `footerNavItems.length > 0` antes de renderizar (array vazio crasha · invariante 7)

Detalhes completos em [`.nutshell/conventions/`](./.nutshell/conventions/) · 15 arquivos.

## Design · Figma DS 4.0 como source of truth

- Fonte canônica · [Smartleader System 4.0](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-)
- Catálogo visual local · [NutBook](http://localhost:6006) (sobe junto com `npm run nutshell:wake`)
- Se houver conflito entre código e Figma · **o Figma prevalece**, ajustar o código
- Componente reutilizável · checar se já existe no `@smartleader/ui` antes de criar local
- Use o Figma MCP pra extrair tokens, medidas e comportamentos exatos

### Figma token · `.env.local` no sml-ui

Necessário **apenas** pra regenerar os 1.170+ duos do `Icon` component (raro · só Design Squad quando atualiza o Figma DS 4.0). Dev day-to-day não precisa.

**Setup uma vez** (cada dev):

```bash
cd ../sml-ui
cp .env.example .env.local
# edita .env.local · cola FIGMA_TOKEN=figd_xxxxx (gerado em https://www.figma.com/settings)
```

**`npm run nutshell:wake` valida automaticamente** se o token está configurado · só avisa se faltar, não bloqueia o wake.

Boas práticas obrigatórias (detalhes em [`../sml-ui/CONTRIBUTING.md`](../sml-ui/CONTRIBUTING.md) e [`../sml-ui/.env.example`](../sml-ui/.env.example)):

- **Expiração 30 dias** · curto reduz risco
- **Scope mínimo** · `File content` · `Read-only` (sem write, sem outras permissões)
- **Nunca compartilhar** o token (cada dev gera o seu)
- **Revogar** quando não usar mais
- **CI/CD** usa secrets do GitHub Actions, não `.env.local`

## Produto · tom de voz e mantras

- **Tone of voice** · `.nutshell/product/tone-of-voice.md` (ponto médio · sem em dash · PT-BR direto)
- **7 mantras de UX** · `.nutshell/product/mantras.md` · filtro pra UX/fluxo/forms/onboarding · consultar antes de propor tour, formulário, empty state ou múltiplos CTAs
- **Terminologia** · `.nutshell/product/` (ex: Pesquisas tem 7 tipos canônicos · "externa" é modo de distribuição, não tipo)

## Slash commands de sessão (Claude Code)

| Comando | Quando usar |
|---|---|
| `/nutshell:wake` | Primeiro run + recovery · Claude diagnostica erros de setup |
| `/nutshell:bye` | Recovery only · porta travada que nem `kill -9` resolve |

Rotina diária · `npm run nutshell:wake` / `npm run nutshell:bye` (zero token Claude).

## Bug ou ideia · onde reportar

GitHub Issues deste repo. Inclua:
- **Perfil afetado** (admin/líder/colaborador/superadmin)
- **Módulo** (Início, Smart Connector, Pesquisas, Jornada, etc.)
- **Screenshots** light/dark mode
- **Reprodução** passo-a-passo
