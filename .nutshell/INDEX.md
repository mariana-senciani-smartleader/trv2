---
title: Nutshell · Índice navegável
updated: 2026-11-18
author: claude
tags: [meta, index]
---

# INDEX · Memória do projeto Nutshell

Navegação flat por domínio. Cada linha é um arquivo com uma descrição curta.

Para entender como essa pasta funciona, leia [README.md](README.md). Para o protocolo que Claude segue, leia [AUTOUPDATE.md](AUTOUPDATE.md).

## Architecture · decisões e estrutura

- [001 · Stack](architecture/001-stack.md) · React 19 + TS + Vite + CSS Modules + tokens próprios
- [002 · CSS Modules e Tokens](architecture/002-css-modules.md) · por que sem Tailwind, module isolation, naming
- [003 · Multi-account switching](architecture/003-multi-account.md) · LinkedAccountsContext, switching sem reload
- [004 · Navigation por perfil](architecture/004-profile-navigation.md) · admin/leader/collaborator nav config
- [005 · Dev mode · Whiteboard Creation](architecture/005-dev-mode.md) · identidade verde, welcome modal, floating bar
- [006 · React Router](architecture/006-react-router.md) · substitui roteamento soft · registry menu ↔ URL · UC Studio unificado · guardrail check:routes
- [Project structure](architecture/project-structure.md) · árvore de pastas anotada

## Design System · fundamentos visuais

- [Tokens · light mode](design-system/tokens.md) · colors, typography, spacing, radius, layout
- [Dark mode](design-system/dark-mode.md) · hierarquia de layers, seletor, filosofia visual
- [Typography](design-system/typography.md) · escala display/text, classes utilitárias
- [Responsive](design-system/responsive.md) · clamp + vh, layout fluido, sem media queries

## Patterns · UI e interação reutilizáveis

- [Modal](patterns/modal.md) · padrão principal + variante simples + scroll fade indicator
- [Empty state](patterns/empty-state.md) · ilustração + animações + CTA
- [Segmented control](patterns/segmented-control.md) · pill de filtros e abas
- [Charts](patterns/charts.md) · AreaChart, BarChart, labels HTML fora do SVG
- [Animations](patterns/animations.md) · popovers, modais, transitions padrão
- [Editor + preview](patterns/editor-preview.md) · grid de duas colunas, qual coluna fica sticky, breakpoint comentado
- [Hover popovers](patterns/hover-popovers.md) · timeout pattern 150ms pra cruzar gaps
- [SmartApp product pages](patterns/smartapp-product-pages.md) · section blocks, feature visuals, callouts

## Components · specs do shell

- [AppShell](components/app-shell.md) · layout principal, padding, fluidez
- [TopMenu](components/top-menu.md) · header fixo, ícones DS 4.0, SIA button
- [SideMenu](components/side-menu.md) · Classic e Modern, submenus, overflow Mais
- [ModuleHeader](components/module-header.md) · hero + tabs card
- [ContentContainer](components/content-container.md) · card wrapper sobre fundo cinza
- [AvatarDropdown](components/avatar-dropdown.md) · user menu + preferências
- [AccountSwitch](components/account-switch.md) · modal + transition overlay
- [NewsPop](components/news-pop.md) · pop de novidades ancorado no megafone, 3 variantes random por sessão, animação shake & release
- [NutBook · 9 grupos](components/nutbook.md) · A Nutshell Component System · catálogo do @smartleader/ui em `sml-ui/apps/nutbook` · order 0-9, regras de promoção, grupo specials
- [Smartboarding · arquitetura técnica](components/smartboarding.md) · Context split · catálogo de items + processos por role · 13 oficiais não-deletáveis · migrador legacy transparente

## Modules · conhecimento por módulo do produto

- [Início](modules/inicio.md) · feed + agenda + vagas · dispatcher por role (admin/leader/collaborator)
- [OKR](modules/okrs.md) · `src/modules/shared/okrs` · chamava-se Metas até 26/10/2026, renomeado para não colidir com o módulo de Metas (`shared/goals`, PR #83) · OKRs portados do Lovable · 4 inner-tabs (Overview · Hierarchy · Reports · Settings) · 13 modais · MetasContext com 12 CRUD · dispatcher por role
- [Recrutamento](modules/recrutamento.md) · Admin · listagem de vagas · search + smartfilter + kebab + bulk panel · primeira tela
- [Smart Connector](modules/smart-connector.md) · panels pós contratação + EndpointDetailModal interativo
- [Smart Connector · cobrança](modules/smart-connector-billing.md) · modelo por registro · entidade de primeira classe × peso · auto-CAP configurável · base pra responder TI
- [SmartBoarding · product page SmartApps](modules/smartboarding-smartapp.md) · franquia anual de admissões, 4 planos, simulador, excedente por pacote (modelo CAP)
- [Setup · Campos Personalizados](modules/setup-custom-fields.md) · Admin · campo configurável em modal (Lista de opções, obrigatório, acesso por perfil, prévia) · rota /setup/custom-fields pelo avatar
- [SIA · créditos, caps e billing](modules/sia-credits-billing.md) · planos de créditos mensais da SIA no SmartApps · regras de consumo, caps, alertas, Auto-CAP · seção "Onde vive" do frontend
- [Pesquisas](modules/pesquisas.md) · product page + voice callout + 6 feature visuals · módulo `shared/surveys`: tela da pesquisa (Resultados > Relatórios, fiel ao legado com DS) + relatório e-NPS "Resultados com comentários" (task 86ajjk90g) · `rules/` + `PORT.md`
- [Perfil do colaborador](modules/perfil-colaborador.md) · tela cheia fora do `AppShell` · header full bleed · informe de completude em card, float e recolhido (task 86agmc1xx) · rotas `/profile` e `/profile/:employeeId`, entrada por "Meu Perfil"
- [Desempenho · Avaliações (admin)](modules/desempenho.md) · lista de ciclos + dashboard da avaliação fiéis ao legado · controle de visualização de blocos por perfil (task 86ac49jh7) · rota `/performance/*` (admin)
- [Desempenho · Dashboard único](modules/performance-dashboard.md) · modelo único de dashboard e relatórios para Formal e Massa (card 86a9rz6n9) · base no dashboard da Formal, acompanhamento da Massa copiado da réplica · rota `/performance/mass-evaluation/:id/dashboard`
- [Desempenho · Indicações](modules/performance-indications.md) · avaliado indica avaliadores, líder/admin valida · réplica da produção ([mapa](modules/performance-indications-production.md))
- [Feedback · casca](modules/feedback-shell.md) · módulo único `shared/feedback` pra todos os perfis, abas do menu de cada perfil, onde cada assunto encaixa (folha, relatório, gaveta do cabeçalho) · rota `/feedback/*`
- [Feedback · assinaturas pendentes](modules/feedback-signatures.md) · relatório "Feedbacks pendentes de assinatura" com export `.xlsx` (task 86ak7u735) · só admin · `signatures/rules/` + `signatures/PORT.md`
- [Equipe · Colaboradores](modules/equipe-colaboradores.md) · grade de cards do time sobre o DS 4.0 · `ModuleHeader` do pacote + `EmployeeCard`, `GaugeMeter` e `StarRating` locais · rota `/team/employees`
- [Equipe · Turnover](modules/turnover.md) · dashboard legado sobre o DS · números fixos nas barras via `BarChart showValues` (sml-ui, card 86afa8v7n) · rota `/team/turnover` · `rules/` + `PORT.md`
- [Jornada](modules/jornada.md) · SmartApp gamificado, always dark, game callout + 6 feature visuals + paleta lilás/neon
- [Alerta de Aniversariantes](modules/birthday-alerts.md) · Setup · formulário + aba de e-mail com variáveis de template · aba `disabled` por toggle · folha `/setup/birthday-alert` dentro da casca do Setup
- [Smartboarding](modules/smartboarding.md) · onboarding fullscreen · player do colaborador (13 steps · Big Five + NR-1) + configurador admin com catálogo de items e processos por role/grupo
- [Metas · importação em massa](modules/metas.md) · starter point + modal de 5 estados · importação parcial sem desfazer · "já existe" não é erro · agrupamento por motivo colapsado · input de arquivo focável que o DS não dá
- [Universidade Corporativa](modules/universidade.md) · Studio admin · aba Academias (lista + CRUD) + detalhe (Personalizar/Conteúdos/Segmentação) · só DS dentro do shell dark · Smart Filter organizacional compartilhado
- [Treinamento · Criação e realização de curso](modules/treinamento-curso.md) · editor do admin com trilha vertical de etapas (`/studio/course/:id?step=`) · catálogo do colaborador em `/training/contents` · player por tipo de atividade, quiz com nota/meta · `rules/` + pendências do wireframe
- [Login](modules/login.md) · proposta visual split · rota `/login`
- [Setup · Administradores](modules/setup.md) · Admin · Administradores + permissões em duas superfícies (modal e aba da tela) com abas Avaliações e Gestão de colaboradores · tela padrão de `/setup`, dentro da casca do Setup
- [Setup · Escolaridade](modules/setup-education.md) · casca do Setup com menu lateral fixo (todos os itens do legado; Administradores e Escolaridade migrados) + CRUD de Escolaridade só admin · filtro ativas/arquivadas, arquivar em massa · rota `/setup/*`, entrada "Setup" no avatar · `rules/`

## Product · regras de produto, copy, tom

- [Mantras · 7 princípios pra questionar decisões](product/mantras.md) · filtro de UX/fluxo · time to value, fluxo > estética, UX invisível, botão único
- [Tone of voice](product/tone-of-voice.md) · sem em dash, alternativas aceitas
- [Pesquisas · 7 tipos canônicos](product/pesquisas-types.md) · Pulse, e-NPS, Clima, Preferência, Engajamento, Satisfação, Psicossocial NR-1
- [SIA · pesquisa de precificação](product/sia-pricing-research.md) · estudo jan a set/2026 · definição do crédito, planos, recargas, pontos de upgrade, simulação da carteira
- [SIA · catálogo de ações de IA](product/sia-ai-catalog.md) · custo em créditos e plano mínimo de cada ação, roadmap Em breve, o que cabe em cada plano
- [SIA · validação do preço por usuário](product/sia-per-seat-pricing.md) · cota individual por usuário · recomendação R$ 7/18/42 (5/15/40 cr), mínimo 10 · receita depende da taxa de habilitação
- [Terminology](product/terminology.md) · vocabulário consistente

## Conventions · regras operacionais de código

- [Component checklist](conventions/component-checklist.md) · checklist obrigatório antes de criar componente
- [TypeScript](conventions/typescript.md) · strict, interfaces, no any/as/ts-ignore
- [Accessibility](conventions/accessibility.md) · ARIA, keyboard, contraste
- [Assets](conventions/assets.md) · imagem no `public/` · formato honesto, teto de 2560px e 1 MiB, e citação que resolve · guardrails `check:assets` e `check:asset-refs`
- [Contexts](conventions/contexts.md) · split obrigatório `XContext.ts` + `XProvider.tsx`, HMR, ordem de provider
- [Routing](conventions/routing.md) · React Router, registry menu ↔ URL, como adicionar rota, proibições de soft routing
- [CSS](conventions/css.md) · tokens obrigatórios, module isolation, naming
- [Copy](conventions/copy.md) · aponta pra product/tone-of-voice
- [Dark mode](conventions/dark-mode.md) · regras obrigatórias em novos componentes
- [ESLint](conventions/eslint.md) · regras ativas, política de `eslint-disable`, casos aceitáveis
- [Forms](conventions/forms.md) · label, name, validação, máscaras
- [Git commits](conventions/git-commits.md) · prefixos, inglês, descritivos
- [Pull requests](conventions/pull-requests.md) · modelo obrigatório de descrição: o que foi feito, como acessar por perfil, decisões e o que falta confirmar, fora do escopo, arquivos fora do módulo
- [Performance](conventions/performance.md) · build rápido, bundle, re-renders
- [Port handoff](conventions/port-handoff.md) · `PORT.md` e `api-contract.ts`, o que o protótipo entrega a quem implementa
- [React hooks](conventions/react-hooks.md) · `useEffect`, refs, derived state, `setState` em effect (anti-pattern)
- [Slash commands](conventions/slash-commands.md) · `/nutshell:wake` e `/nutshell:bye`, estrutura em `.claude/commands/`
- [Pré-voo de PR no sml-ui](conventions/sml-ui-pr-preflight.md) · as sete perguntas da revisão de DS, extraídas dos PRs #100-#103 · rodar antes de marcar Ready for review

## Roadmap · fases e estado atual

- [Phases](roadmap/phases.md) · Phase 1 a 3 com checkpoints
- [Current phase](roadmap/current-phase.md) · estado atual e próximos passos

## References · fontes externas vivas

- [Figma DS 4.0](references/figma-ds-4.md) · URL + file key + Node IDs principais + componentKeys
- [Auditoria DS 4 ↔ código · 2026-04-29](references/ds4-audit-2026-04-29.md) · matriz de gaps, decisão dos 5 legacy, backlog P0/P1/P2
- [Auditoria de acessibilidade · 2026-09-08](references/a11y-audit-2026-09-08.md) · linha de base por tela, o que a sonda mede e o que não mede
- [Storybook](references/storybook.md) · referência visual do Vue antigo
- [Legacy Vue](references/legacy-vue.md) · path do projeto Vue + notas

## Handoffs · contexto entre chats

- [2026-05-02 · Modal + Avatar session](handoffs/2026-05-02-modal-avatar.md) · estado pós-sessão Modal API expandida + Avatar Tier 1 · pendências do Modal pra próximo chat
- [2026-05-18 · OKR Migration Map](handoffs/2026-05-18-okr-migration-map.md) · Fase 0 do port Lovable → Nutshell · inventário completo de regras, fluxos, modais, gaps de DS e 15 decisões de produto
- [2026-05-16 · Smart Boarding Configurador](handoffs/2026-05-16-onboarding-configurador.md) · Fase 2 inicial · single-flow · superseded
- [2026-05-16 · Smartboarding refactor](handoffs/2026-05-16-smartboarding-refactor.md) · Fase 2.5 · catálogo de items + processos por role · rename "Smart Boarding" → "Smartboarding"
