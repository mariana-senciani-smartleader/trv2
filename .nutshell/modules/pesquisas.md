---
title: Pesquisas · product page
updated: 2026-10-06
author: allan
tags: [modules, pesquisas, product-page, enps, report]
related: [../patterns/smartapp-product-pages.md, ../product/pesquisas-types.md, ../conventions/port-handoff.md]
---

# Pesquisas

Duas coisas distintas vivem com esse nome: a **product page** do SmartApp (marketing, abaixo) e o **módulo** em `src/modules/shared/surveys/`, que hoje tem a tela da pesquisa (Resultados > Relatórios) e o relatório e-NPS "Resultados com comentários".

## Módulo · tela da pesquisa + relatório "Resultados com comentários"

Task 86ajjk90g (Teknisa): nota e comentário da e-NPS na mesma linha, com filtro por pergunta, busca no comentário e export XLSX.

- **Tela da pesquisa** (`/surveys/:id/results/reports`) · recriação fiel do Smartleader atual com componentes do DS: voltar, título + selo, 5 ações, linha Status/Cadência/Pulsos/Perguntas (`Tag`, com dropdown nos dois últimos), abas de topo (`Tabs`) e abas de pasta (`SubHeader`, o único com a aba ativa em curva e o painel colado como no legado). "Resultados com comentários" é o primeiro item da lista e abre `/surveys/:id/results/reports/enps-comments`.
- **Relatório abre DENTRO da aba**, como no legado (print do relatório "Resultado de eNPS por Líder"): o cabeçalho "Relatórios + Filtro Smart" fica, entra "← Voltar" e o card é o `Table` do DS · título e controles no slot `header`, `Pagination` do DS no slot `pagination`. Não é página própria.
- Aba, sub-aba e relatório vêm da URL; o que não foi migrado abre aviso. Não existe lista de pesquisas: `/surveys` abre a pesquisa padrão do mock.
- Paginação: sempre a `Pagination` do DS, `aligned-right` com "1-10 de N" e 10 linhas por página (pedido do Victor · a do legado vaza do card).
- Filtro de pergunta = `QuestionFilter` local (`Popover` + `Checkbox` + `Tag`): badge "1 selecionado" / "N selecionados" no campo, porque o `MultiSelect` do DS põe o texto inteiro da pergunta no chip e estoura · proposta em `.sml-ui-pending/2026-10-06-multiselect-count-summary.md`. O `Table` + `Pagination` hoje desenham borda dupla de 2px · registrado em `.sml-ui-pending/2026-10-06-table-pagination-border-and-header-icon.md`, sem override local.
- O hero é **espelho local do `ModuleHeader`** porque o componente não tem slot pra linha de metadados · proposta em `.sml-ui-pending/2026-10-06-module-header-meta-slot.md`.
- Ícones com o desenho do legado (quadrado com barras, alvo com seta, quadro de apresentação) só existem em `variant="duo"`; o `single` troca por Lucide e colapsa nomes (`bar-chart-*` → `ChartBar`). Compartilhar = `share-02`.
- Regras em `rules/` (acesso, linhas, filtro, colunas do export) · tela e export passam pelas mesmas funções. A aba Relatórios usa a mesma regra de acesso do relatório (cenário 3).
- Decisões, mapa pra API e riscos de anonimato no [PORT.md do módulo](../../src/modules/shared/surveys/PORT.md). Ler antes de mexer.
- Limiar mínimo de respondentes vale **só pro Gestor**; Admin sempre vê (decisão de 06/10/2026).
- Export XLSX sem dependência (`lib/xlsx.ts`, cópia adaptada da `feat/smart-tasks`).
- Mock com 3 pesquisas, uma por cenário do card (com pulsos; sem pulsos e abaixo do mínimo; visibilidade não liberada). Comentários fictícios: a extração real da Teknisa não entra no repo.

## Product page

Product page em `src/modules/admin/smartapps/` seguindo o padrão `SmartAppDetail.tsx` (ver [../patterns/smartapp-product-pages.md](../patterns/smartapp-product-pages.md)).

## Estrutura de conteúdo

### 6 rich features com visuais animados próprios

Union `FeatureVisual` estende com: `builder`, `formats`, `live`, `emojis`, `actionflow`, `anon`.

Cada feature tem SVG inline com animação no hover (dispara via `.richFeatureCard:hover`). Respeitam `prefers-reduced-motion`.

### PesquisasVoiceCallout (callout único)

Substitui o default `.proCallout` via check `product.id === 'pesquisas'`. Usa `sectionBlockFlush` pra ocupar a section inteira.

Composição:

- 12 emojis flutuando animados
- Texto central sobre voz e engajamento
- 3 stats

### 4 SVGs mockup

Compõem o hero e seções intermediárias com o look-and-feel do produto.

### FAQ

Perguntas e respostas padrão do SmartAppDetail.

### `featuresTitle` e `featuresSubtitle` customizados

Sobrescrevem os defaults do Smart Connector.

## Regras de produto (CRITICAL)

Ver [../product/pesquisas-types.md](../product/pesquisas-types.md). Copy do módulo DEVE usar os 7 tipos canônicos exatos:

1. Pulse · Sentimentos
2. e-NPS · NPS
3. Clima
4. Preferência
5. Engajamento
6. Satisfação
7. Psicossocial (NR-1)

"Distribuição externa" **não é** um tipo. É um **modo de envio** que se aplica a qualquer um dos 7.
