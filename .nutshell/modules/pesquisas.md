---
title: Pesquisas · product page
updated: 2026-10-13
author: allan
tags: [modules, pesquisas, product-page, enps, report, preview, survey-list, action-plan]
related: [../patterns/smartapp-product-pages.md, ../product/pesquisas-types.md, ../conventions/port-handoff.md]
---

# Pesquisas

Duas coisas distintas vivem com esse nome: a **product page** do SmartApp (marketing, abaixo) e o **módulo** em `src/modules/shared/surveys/`, que hoje tem a lista de pesquisas, o construtor da pesquisa em construção com a pré-visualização, a tela da pesquisa ativa (Resultados > Relatórios e Resultados > Plano de ação), o relatório e-NPS "Resultados com comentários" e "Meus planos de ação".

## Módulo · lista de pesquisas, construtor e pré-visualização

Task 86ajbnkmd (Vivara): o admin percorre a pesquisa em construção como o colaborador vai ver, sem link de teste nem disparo. HU no próprio card, abaixo do pedido do CS.

- **Lista** (`/surveys`) · `ModuleHeader` + cartão de filtros (busca, Tipo, Status, Período com `Popover` + 2 `DatePicker`) + `Table` do DS com as opções padrão (sem zebra, cabeçalho preenchido) dentro de `ContentContainer`, como no resto do projeto (seleção, ordenação, `Pagination` `aligned-right`). Colunas nas posições do print (Status 168px, Ações 148px). 7 pesquisas mock "Em construção" (uma por tipo canônico) + as 3 e-NPS ativas do relatório, que vêm no topo quando nenhum cabeçalho está ordenando. Em construção abre o construtor; as outras abrem Resultados > Plano de ação.
- **Construtor** (`/surveys/:id/settings`, `questions`, `participants`) · cabeçalho `SurveyHeader` (casca compartilhada com a pesquisa ativa, espelho do `ModuleHeader` + linha Status/Cadência/Pulsos), abas Configurações · Questão (contador) · Participantes com `EmptyState`.
- **Pré-visualizar x Testar pesquisa**: separados pela consequência (prévia secundária com olho, sozinha antes de um divisor; Testar secundário com a proveta do legado + confirmação "Testar pesquisa?" do legado + aviso). Detalhes no PORT.md §9.
- **Pré-visualizar** · botão no construtor só pra quem edita (`canEditSurvey` = Admin no protótipo) · abre `Modal size="full"` sobre o construtor (o estado não salvo continua na tela), Reiniciar/Sair/Esc, log `surveys.preview.opened`. Os 7 tipos têm prévia, em dois formatos, como no Smartleader atual:
  - **Modal** (e-NPS, Pulse/Sentimentos, Preferência): o mesmo modal de resposta do colaborador (960px, `ResearchModal`), desenhado num palco dentro da prévia (`Modal` com `container`). Escala `ScaleOptions` (número, emoji + rótulo ou só texto), comentário `Textarea`, selo "Pesquisa Anônima" ou `Toggle` "Enviar Anonimamente". Enviar libera com opção escolhida; comentário obrigatório é por pergunta e cobrado no clique.
  - **Tela inteira** (Psicossocial, Clima, Satisfação, Engajamento): `SurveyPlayer` = `ResearchPlayer` do legado · sensibilização, uma questão por vez com Voltar/Próximo, contador, setas e `ProgressBar` no rodapé, conclusão, troca animada de 200ms. Emoji no mesmo seletor do Sentimentos (padronizado, não os cartões cinza do legado; caixas de largura e altura iguais) ou alternativas em texto no `RadioGroup` do DS (cartão por linha), "Comente", resposta aberta com mínimo de caracteres. Na prévia, de ponta a ponta e sem o X interno.
  - Regras lidas do legado via GitHub (`ng-app` e `api-smartleader`) · ver PORT.md §9. Emojis animados = GIFs do legado reduzidos pra 100px em `public/assets/surveys/emojis/` (fora do DS · proposta `.sml-ui-pending/2026-10-07-animated-emoji.md`), com quadro parado em PNG no "reduzir movimento".
- A pesquisa de hoje **não tem** lógica entre perguntas nem conteúdo por respondente (decisão do Victor em 07/10) · não simular na prévia.
- Filtros na esquerda não cabem no `ModuleHeader` (só busca + ações à direita) · proposta em `.sml-ui-pending/2026-10-07-module-header-toolbar-slot.md`.
- Detalhes e pendências no [PORT.md do módulo](../../src/modules/shared/surveys/PORT.md) §9.

## Módulo · tela da pesquisa + relatório "Resultados com comentários"

Task 86ajjk90g (Teknisa): nota e comentário da e-NPS na mesma linha, com filtro por pergunta, busca no comentário e export XLSX.

- **Tela da pesquisa** (`/surveys/:id/results/reports`) · recriação fiel do Smartleader atual com componentes do DS: voltar, título + selo, 5 ações, linha Status/Cadência/Pulsos/Perguntas (`Tag`, com dropdown nos dois últimos), abas de topo (`Tabs`) e abas de pasta (`SubHeader`, o único com a aba ativa em curva e o painel colado como no legado). "Resultados com comentários" é o primeiro item da lista e abre `/surveys/:id/results/reports/enps-comments`.
- **Relatório abre DENTRO da aba**, como no legado (print do relatório "Resultado de eNPS por Líder"): o cabeçalho "Relatórios + Filtro Smart" fica, entra "← Voltar" e o card é o `Table` do DS · título e controles no slot `header`, `Pagination` do DS no slot `pagination`. Não é página própria.
- Aba, sub-aba e relatório vêm da URL; o que não foi migrado abre aviso. As pesquisas e-NPS do relatório entram na lista (`/surveys`) como ativas e a linha abre Resultados > Plano de ação (13/10/2026).
- Paginação: sempre a `Pagination` do DS, `aligned-right` com "1-10 de N" e 10 linhas por página (pedido do Victor · a do legado vaza do card).
- Filtro de pergunta = `QuestionFilter` local (`Popover` + `Checkbox` + `Tag`): badge "1 selecionado" / "N selecionados" no campo, porque o `MultiSelect` do DS põe o texto inteiro da pergunta no chip e estoura · proposta em `.sml-ui-pending/2026-10-06-multiselect-count-summary.md`. O `Table` + `Pagination` hoje desenham borda dupla de 2px · registrado em `.sml-ui-pending/2026-10-06-table-pagination-border-and-header-icon.md`, sem override local.
- O hero é **espelho local do `ModuleHeader`** porque o componente não tem slot pra linha de metadados · proposta em `.sml-ui-pending/2026-10-06-module-header-meta-slot.md`.
- Ícones com o desenho do legado (quadrado com barras, alvo com seta, quadro de apresentação) só existem em `variant="duo"`; o `single` troca por Lucide e colapsa nomes (`bar-chart-*` → `ChartBar`). Compartilhar = `share-02`.
- Regras em `rules/` (acesso, linhas, filtro, colunas do export) · tela e export passam pelas mesmas funções. A aba Relatórios usa a mesma regra de acesso do relatório (cenário 3).
- Decisões, mapa pra API e riscos de anonimato no [PORT.md do módulo](../../src/modules/shared/surveys/PORT.md). Ler antes de mexer.
- Limiar mínimo de respondentes vale **só pro Gestor**; Admin sempre vê (decisão de 06/10/2026).
- Export XLSX sem dependência (`lib/xlsx.ts`, cópia adaptada da `feat/smart-tasks`).
- Mock com 3 pesquisas, uma por cenário do card (com pulsos; sem pulsos e abaixo do mínimo; visibilidade não liberada). Comentários fictícios: a extração real da Teknisa não entra no repo.

## Módulo · plano de ação (dono, responsável em leitura, transferência e histórico)

Task 86ajjn4zq (Atlântica): transferir o plano de quem saiu da empresa sem perder o que foi feito. Decisões do Victor em 13 e 14/10/2026; detalhes, legado e mapa pra API no [PORT.md](../../src/modules/shared/surveys/PORT.md) §10.

- **Aba Resultados > Plano de ação** (`/surveys/:id/results/action-plan[/:planId]`) · `ActionPlanPanel` no desenho do legado (cabeçalho com Exportar e Criar, `Table` do DS com filtro de responsável, busca e paginação). O plano aberto vem da URL, pra o link do e-mail abrir o plano.
- **Quem pode o quê** (`rules/action-plan.ts`): **só quem criou** (Admin ou Líder) edita e mexe nas configurações; o **Admin** vê todos, transfere e exclui qualquer plano, mas não edita o que não criou; não existe troca de criador; o **responsável** vê em leitura e atualiza o andamento (check e %, grava na hora), e edita pelo botão do rodapé se o criador ligar "Responsável pode editar o plano"; o **Líder** vê os que criou, os de que é responsável e, em leitura, os da equipe (responsável liderado por ele, 14/10), e só exclui os que criou.
- **Status**: "Em andamento" a partir da data de início, sem depender de check; "Concluído" com todas as atividades em 100% (desmarcar reabre); "Atrasado" depois do fim.
- **Histórico** (aba do modal, filtro por pessoa): quem criou, cada mudança campo a campo, cada check, transferências e exclusão · quem assume o plano vê o que o anterior fez, com selo "Desligado(a)".
- **"Meus planos de ação"** (`/surveys/my-action-plans`) · entrada do responsável sem perfil de gestão. O colaborador ganhou o item Pesquisas no menu, que cai aqui. Coluna Atividades = `ProgressBar` do DS (concluídas sobre o total) + "1 de 4".
- **Filtros**: na aba da pesquisa, busca à esquerda + botão "Filtros" (com contagem) que abre o `Sheet` do DS **pela esquerda**, altura toda, no formato do Smart Filter (categorias à esquerda, opções à direita com busca e pessoas com foto/cargo; Responsável, Criadores, Status, Planos excluídos só Admin), rascunho + "Salvar" / "Limpar filtros" (19/10). Largura 720px por exceção local (Sheet do DS para em 560px) · `.sml-ui-pending/2026-10-19-sheet-size-xl.md`. Em Meus planos, filtros na barra (`QuestionFilter`: Pesquisa, Criado por, Status). Ordenação em todas as colunas nas duas tabelas.
- Lista de pesquisas com as e-NPS ativas no topo e a linha abrindo o plano de ação = **atalho do protótipo** pra validação (`prototypeSurveyListOrder` em `data/`), não melhoria, e **só no modo dev** (`useDevMode`); fora dele a lista segue o fluxo do #94/#96 (revisão do Bruno no #102).
- Tabelas de planos cabem a 1200px: só Plano cresce, colunas curtas com `dense`, "Prazo" junta início e entrega na tabela da pesquisa. Pendentes do DS: `slider.md` e `activity-timeline.md`.
- Excluído sai da tabela e fica guardado · o Admin liga "Planos excluídos" no painel de filtros e a tabela mostra só os excluídos, em leitura.
- Plano concluído não se edita nem se transfere; plano aberto com responsável desligado fica com a linha destacada (âmbar + barra laranja) e link "Transferir" na célula. Sem troca de criador: a chave do responsável vale pro novo.
- Modal: abre em leitura pra todo mundo, abas `Tabs` pill e sem kebab (editar = botão no rodapé, transferir = link ao lado do responsável; avisos só pra concluído e responsável desligado; duplicar e excluir no kebab da linha da tabela), seções separadas por divisor, "Observações" só quando existe e "Configurações do plano" só pra quem pode mexer nelas. Avisos = `Alert` **floating** (o `full-width` é faixa de página); editar é o botão do rodapé. Status = `Badge` `pill-color` (a iniciar cinza, em andamento azul, atrasado laranja, concluído verde, excluído vermelho); a coluna Status da lista de pesquisas também (Em construção cinza). Divisor = `<hr>` local com `--sl-border-secondary` (o `ContentDivider` do DS some · `.sml-ui-pending/content-divider-line-token.md`). O DS não tem Slider (range nativo com `accent-color`) nem toast no módulo (`Notification` do DS em portal, z-index 900).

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
