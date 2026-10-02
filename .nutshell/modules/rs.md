---
title: R&S · product page (Recrutamento & Seleção)
updated: 2026-06-30
author: Allan Mineiro
tags: [modules, rs, recrutamento, smartapps, product-page]
related: [../patterns/smartapp-product-pages.md, ./recrutamento.md]
---

# R&S · product page (Recrutamento & Seleção)

SmartApp novo no catálogo (`src/modules/admin/smartapps/`), seguindo o padrão
`SmartAppDetail.tsx` + `data.ts` (ver [../patterns/smartapp-product-pages.md](../patterns/smartapp-product-pages.md)).

Nasceu do **roadmap interno da Smartleader para o produto R&S** (planilha `Planejamento Projeto
R&S`, 90 requisitos organizados em 4 "ondas"). **"Onda/Wave" é vocabulário interno · NÃO aparece
na tela.** Pro cliente a régua é **"Disponível agora"** vs **"Em breve"**.

## Decisões de produto

1. **Curadoria comercial + cobertura completa**: hero destaca os diferenciais que já existem;
   uma seção nova cobre *todas* as capacidades de valor, sem virar dump técnico.
2. **"Em breve" sem data**: só o selo, nenhum prazo na tela (evita virar promessa).
3. **Planos + Ativar**: modelo Pesquisas (`pricingPlans` + `PricingSection`). Valores derivados do
   estudo de mercado ([../product/rs-pricing-research.md](../product/rs-pricing-research.md)):
   Essencial **R$ 299** · Profissional **R$ 899** (recommended) · Enterprise **Sob consulta**.
   Os R$ são **estimativa de posicionamento** (undercut da Abler R$500) · reconfirmar com comercial.
4. **Separado do módulo Recrutamento**: R&S é página de produto; o módulo admin
   [Recrutamento](./recrutamento.md) (listagem de vagas) continua independente. Sem re-wire de nav.

## Estrutura de conteúdo (`data.ts`, `id: 'rs'`)

- **Identidade**: `iconName: 'rs'` (mapeado pra `<UserRoundSearch />` no `ICON_MAP` de `index.tsx`),
  gradiente teal→emerald (`#14b8a6`→`#10b981`), `plan: 'basic'`, `status: 'new'`.
- **6 hero features** (`features[]`) com **visuais próprios do R&S** (arte animada exclusiva, não
  reusa a de outros apps): `rsJobAi` (vaga escrita por IA), `rsStages` (etapas encaixando),
  `rsExam` (prova com checks), `rsReview` (estrelas de parecer), `rsApply` (candidatura + cursor),
  `rsFunnel` (funil abrindo). Cada um = gradiente próprio + `case` no `FeatureVisualArt` +
  animação no `.richFeatureCard:hover` + entrada no `@media (prefers-reduced-motion)`.
- **4 mediaItems** (carrossel do overview, lado direito): SVGs mockup estilo marketeiro em
  `public/assets/images/smartapps/rs/` (paleta teal/emerald, viewBox 960×540, mesmo padrão dos
  outros produtos). Narrativa: `job-builder` (montar vaga + etapas com IA) → `candidate-apply`
  (candidato se candidatando no microsite) → `selection-funnel` (funil do processo) →
  `results-dashboard` (métricas). São estáticos (não trocam com o tema, igual aos outros produtos).
- **Roadmap por tema** (`roadmap[]`): 9 temas, cada item `soon?` (true = "Em breve", ausente =
  disponível). Cobre os 90 requisitos traduzidos em copy comercial. Temas: Criação de vagas e
  processos · Provas e avaliações · Triagem e inteligência · Integridade e antifraude ·
  Portal e microsite · Comunicação e jornada · Dashboards e analytics · Base de currículos ·
  Governança, regras e integrações.
- **Trust strip**: REMOVIDA da UI (componente `TrustStrip` + CSS `.trust*` eliminados). O campo
  `trust?`/`TrustItem` e o array `trust` no produto continuam em `data.ts` (dados dormentes, sem
  render) caso volte no futuro.
- **pricingPlans**: Essencial R$ 299 / Profissional R$ 899 (recommended) / Enterprise Sob consulta ·
  CTA "Ativar" (ver [../product/rs-pricing-research.md](../product/rs-pricing-research.md)).
- **steps** (3) + **faq** (11 · volume, IA, LGPD, disponível-vs-em-breve, substitui ferramenta,
  avaliações, microsite, integrações via API, candidatura do candidato, canais de comunicação,
  acesso da equipe/SSO · todas ancoradas no roadmap, "Em breve" sem data).

## Tipos novos (aditivos em `data.ts`)

- `RoadmapItem { label; description?; soon? }`
- `RoadmapGroup { theme; icon; items }` (`icon` = chave string → Lucide via `ROADMAP_THEME_ICONS`)
- `TrustItem { label }`
- `SmartAppProduct` ganhou `roadmap?` e `trust?` (opcionais · zero impacto nos outros 5 produtos).

## UI (`SmartAppDetail.tsx`)

- **`OptionLedger` (Tier 1 `@smartleader/ui`)**: o layout do roadmap foi **promovido a componente
  agnóstico do DS** · rail de opções à esquerda (id/título/ícone/cor/meta) que seleciona um painel
  de conteúdo livre à direita. `RoadmapSection` agora só monta os `items` (mapeando `RoadmapGroup`
  → `{ id, title, icon, color, meta, content }`) e renderiza `<OptionLedger>`. O acento vem de
  **uma cor base por tema** (`ROADMAP_ACCENT_COLORS`, `i % 9`) · o componente deriva
  tint/fg/strong/dot (light+dark, via `color-mix`) e expõe como custom props públicas
  (`--sl-ledger-strong/-fg/-dot/-bg`). Entry no NutBook (grupo `navigation`) + changeset minor no
  sml-ui. Detalhes do componente em `../components/option-ledger.md`.
- `RoadmapPanelContent`: **conteúdo livre** do painel (fica local no produto · `.ledgerPanel*`,
  `.ledgerItem*`, `.ledgerGroupTitle*`, `.ledgerDot*`), estiliza-se com as custom props públicas do
  OptionLedger (`var(--sl-ledger-strong)` etc). `TrustStrip` foi removido da UI.
- Largura: o OptionLedger é full-width por padrão · a seção passa `className={styles.roadmapLedgerConstrain}`
  (max-width 75% centralizado no desktop, 100% no mobile). Acordeão mobile + reduced-motion vivem
  dentro do componente do DS.
- Layout do roadmap: **"Capability Ledger"** (proposta do Squad Apex, aprovada) · um único
  container com **rail de temas à esquerda** (cada tema com ratio honesto ex. "4/11") + **painel
  único à direita** mostrando o tema ativo.
  Status por **bolinha cheia (disponível) vs. anel vazado (em breve)** + peso do texto · itens
  ordenados disponíveis-primeiro, com **título de grupo** discreto separando: "Disponível agora"
  acima dos itens e "Em breve" antes dos futuros (`.ledgerGroupTitle`, label caps neutro + régua
  fina no 2º grupo · só aparece se o grupo tiver itens). Linha-resumo (ratio) no header do painel.
  Mobile (`<900px`): rail vira **acordeão** (painel inline sob o tema ativo, chevron). Tudo via
  tokens · dark mode automático · reduced-motion desliga fade/transições.
- Fundo da seção do roadmap: **mesh gradient animado** (`.sectionBlockMesh`, só nesta seção · não
  no `.sectionBlockTinted` genérico do FAQ), aproximando o `MeshGradient` da Lattice · camada no
  `::before` com radiais lilás/rosa/ciano que derivam de posição + `hue-rotate` sutil. Dark mode
  usa versão translúcida sobre `bg-secondary`; reduced-motion congela. Cores decorativas hardcoded
  seguem o precedente dos outros `sectionBlock`.
- Estilo **Lattice-like** (ref. rebrand deles · verde âncora + editorial): acento rotativo por
  tema · **uma cor base por tema** (`ROADMAP_ACCENT_COLORS`, `i % 9`), passada como `color` de cada
  item do `OptionLedger`. O componente do DS deriva tint/fg/strong/dot (light+dark, `color-mix`)
  a partir dessa cor · não há mais `.ledgerAccent0..8` no Nutshell (a lógica de acento migrou pro
  componente). No **painel DIREITO** (fundo neutro) a cor do acento aparece no texto via custom
  props públicas: título/itens disponíveis em `--sl-ledger-strong`, ratio em `--sl-ledger-fg`,
  bolinha cheia em `--sl-ledger-dot`. Itens **"Em breve" ficam neutros** (`text-tertiary` + anel
  cinza). Rail esquerdo neutro (`bg-secondary`), item ativo/ícones com tint do tema · tudo isso
  agora dentro do `OptionLedger`. Tipografia editorial no painel (título `--sl-display-xs` bold,
  tracking negativo), rounding `--sl-radius-3xl` + shadow suave. Zero hex hardcoded no CSS do
  Nutshell (as cores base dos temas são o único array decorativo, no TSX).
- Render gated por **presença** (`product.roadmap` / `product.trust`), não por `id` · reaproveitável.
- Posição: entre a features section e os callouts/pricing, em `sectionBlockTinted`.
- CSS em `styles/smartappDetail.module.css` (`.roadmap*`, `.trust*`): só tokens `var(--sl-*)`,
  dark mode automático, `@media (prefers-reduced-motion)` desliga o hover-lift, colapsa 1 coluna em mobile.

## Pendências

- **Preços reais** dos `pricingPlans`: aplicados valores do estudo (R$ 299 / R$ 899 / Sob consulta)
  como estimativa · confirmar/ajustar com o comercial.
- Ícone/gradiente e seleção dos 6 hero features são ajustáveis.
