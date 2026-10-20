---
title: Desempenho · Indicações da Avaliação Formal (protótipo)
updated: 2026-10-13
author: claude
tags: [module, desempenho, avaliacoes, indicacoes, sml-ui]
related: [./performance-indications-production.md, ./desempenho.md]
---

# Indicações da Avaliação Formal

Réplica da UI de produção em que o avaliado indica quem gostaria que o avaliasse, e o líder ou o admin valida.
É a baseline, sem melhorias. O mapa fiel da produção (ng-app + api-smartleader, textos literais, payloads e bugs) está em
[performance-indications-production.md](performance-indications-production.md).

Código em `src/modules/shared/indications/` (tipos, dados, regras e componentes, usados pelo admin e pelo PDI do colaborador); a página de validação fica em `src/modules/admin/performance/indications/views/`. Branch `feat/performance-evaluation-indications`, worktree
`nutshell-wt-indications`, porta 5189.

## Onde aparece

| Perfil | Entrada | Tela |
|---|---|---|
| Admin | coluna "Indicações" da lista Ciclo avaliativo (ícone + pill com as **pessoas que indicaram**, tooltip "Ver indicações") | `/performance/evaluations/:id/indications` |
| Colaborador | coluna "Indicação" da lista "Avaliação Formal" (`collaborator/pdi`): botão "Indicar Avaliadores" | modal "Indicações" |
| Líder | mesma coluna: ícone + badge com os **liderados diretos que indicaram** (qualquer estado) | dentro dos dois períodos: "Escolha uma opção abaixo" (Indicar / Validar); senão vai direto |

"Liberação" e "Finalização" da lista do avaliador ganham a linha "Período de Indicação · {data}" quando a avaliação usa indicação.

## Peças

- `rules/indications.ts`: regras puras (períodos, célula da lista, `preIndication`, indicáveis, seleção, validação, carimbos). É o que o port copia.
- `data/store.ts`: store em memória compartilhado pelos três perfis (`useSyncExternalStore`). Datas do seed relativas a hoje, para os períodos seguirem abertos.
- `data/people.ts`: o cliente inteiro (20 pessoas). A Julia Roberts é a usuária logada nas visões de colaborador e líder, como no mock do PDI.
- `components/IndicationsModal.tsx`, `PreIndicationsModal.tsx`, `IndicationCell.tsx`, `IndicationPeriod.tsx`, `IndicationsHistory.tsx`, `SmartFilterSheet.tsx`.
- `feedback.ts` (contrato do toast, que entra por prop) e `paths.ts` (rota da validação, pelo registry). Assim `shared/indications` não importa nada de `admin/` nem de `collaborator/`.
- `views/IndicationsValidationView.tsx`: mesma página para admin (todos) e líder (só liderados diretos; com "Apenas Administradores" o líder não entra).

## Cenários do seed

- **7650** (a avaliação da lista do PDI): os dois períodos abertos. A Julia tem um aceito e um rejeitado com mensagem, e vê o alerta e o painel "Mensagem". Quatro liderados diretos dela indicaram. A Fernanda já avalia o Ricardo, então aceitar pede "Aprovar indicação?".
- **ev-08**: limite de aceites 2. O Pedro já foi aceito duas vezes e aparece com o ícone de limite atingido.
- **ev-09**: validação encerrada. Mostra o alerta "O período para validar as indicações é de …" e os itens "Expirado".
- **ev-07, ev-11, ev-12**: casos simples (o ev-12 é inativo e antigo).

## Diferenças em relação à produção

- O drawer de 100% da validação virou página da avaliação, como na Avaliação Formal da 5186.
- Modal de indicar: o painel lateral ("Avaliadores" / "Mensagem") fica fixo à esquerda, no lugar da ilustração, e abre em "Avaliadores". O botão "Pronto" saiu. A busca filtra ao digitar.
- Lista de indicáveis sem paginação (infinite scroll); o mock é pequeno.
- A mensagem do "Notificar" é texto simples (`Textarea` do DS), não rich text.
- Bugs da produção **não replicados**:
  - enviar com 0 indicações (o botão exige ao menos 1);
  - a lista acumulada ao reabrir o modal;
  - a busca da validação que não volta para a página 1;
  - desfazer um aceite de quem já era avaliador apagando o par original (aqui volta o par regular);
  - "Remover" contado pela página (aqui é por avaliado);
  - o "indicaçao" sem acento.
- O ":D" do toast de relatório saiu (tom B2B). Os relatórios só mostram o toast de processamento.
- Fora do escopo: a aba "Indicações" da criação/edição (a main ainda não tem o modal de criação) e as notificações por e-mail/push.

## Melhorias do card 86abjq1m4 (13-14/10/2026)

Em 14/10/2026 a réplica da produção saiu da tela de validação (a pedido do Raphael): o seletor Atual | Nova e o `IndicatorCard` foram removidos, e a página mostra só o histórico (`components/IndicationsHistory.tsx`). A seção "Validação" acima descreve a produção, não a tela atual do protótipo. O modal do colaborador e a célula da lista seguem iguais à produção. Card: [86abjq1m4](https://app.clickup.com/t/86abjq1m4), duas solicitações na mesma tela.

**Problema 1 · identificar o indicado (homônimos).** Uma tabela por avaliado, com as colunas:
- **Indicado:** nome completo, sem reticências, e matrícula. O tooltip mostra e-mail, matrícula e líder direto.
- **Cargo**.
- **Área · Unidade**.
- **Relação:** Líder, Liderado, Pares, Outros, como no "Maria (Pares)" do card.
- **Status**.
- **Validado por**.
- **Aceite:** Rejeitar e Aceitar (pendentes, nessa ordem, primário à direita), "Desfazer rejeição" e "Desfazer aceite". No cabeçalho do avaliado: Notificar → Rejeitar pendentes → Aceitar pendentes.
- **Histórico:** ícone de documento que abre a trilha de auditoria.

A busca cobre avaliado e indicado: nome, cargo, área, unidade, matrícula e e-mail. O seed da 7650 tem os homônimos do print: Felipe de Medeiros Santos (São Paulo) e Felipe de Medeiros Silva (Recife), além do Acácio de Camargo Prado.

**Problema 2 · gerir rejeitadas.**
- **Histórico completo:** todo indicado continua listado, inclusive a rejeição que o avaliado já "entendeu" e trocou. Essa rejeição leva a tag azul "Avaliado ciente" (tooltip "Rejeição vista pelo avaliado"). As colunas têm largura fixa acima do maior conteúdo e só "Indicado" é elástica, para as tabelas de todos os avaliados ficarem alinhadas.
- **Filtro por status:** abas Todas, Pendentes, Aceitas e Rejeitadas, com contagem. A paginação é de 10 avaliados.
- **"Desfazer rejeição":** pede confirmação. Ao confirmar, a indicação volta para Pendente e sai o bloqueio de reindicação (`unallowed`). O avaliado não é notificado.
  - Se a reversão deixar o avaliado acima do máximo (ele já indicou alguém no lugar), a confirmação avisa e **lista as indicações aceitas** dele. Ali mesmo o admin desfaz o aceite (a indicação volta para Pendente) e rejeita (só então a vaga é liberada). O aviso recalcula a cada ação e vira "O limite de indicações da avaliação foi respeitado". A reversão continua permitida mesmo acima do limite (decisão do Raphael em 14/10/2026: avisar e gerenciar, sem bloquear).
  - "Indicações ativas" para o limite = pendentes + aceitas (`slotsAfterUndo`). Rejeitada não ocupa vaga para quem valida.
  - O modal do colaborador ganha círculos extras para nenhuma indicação sumir.
- **Trilha de auditoria** ("Visão do Sistema"): cada indicado guarda `history` com quem e quando para indicou, aceitou, rejeitou, ciente da rejeição, desfez o aceite e desfez a rejeição. Ela aparece no popover da coluna Histórico (ícone de documento).

**Decisões aplicadas** (subtask "Pontos de Decisão", seguindo as recomendações do próprio card):
- "Desfazer rejeição" **só para o administrador** (fase 1). O líder não vê o botão.
- **Sem limite de tempo enquanto o ciclo estiver aberto** (opção A). Para a indicação desfeita poder ser aprovada, o admin também valida fora do período de validação dos líderes; um alerta informa o período dos líderes. O líder continua preso ao período.
- Ciclo inativo: tudo só leitura.
- "Remover" sai da Nova. Ele era o beco sem saída da produção: apagava a rejeição e ela não podia mais ser revertida.

Regras novas, puras, em `rules/indications.ts`:
- `relationOf`, `historyGroups`;
- `historyPermissions`, `slotsAfterUndo`;
- `EVENT_LABELS`, `detailLine`.

`saveMyIndication` passou a registrar "indicou" e "ciente" na trilha.

## Filtro Smart (16/10/2026)

Botão "Filtro Smart" ao lado da busca, com o mesmo componente de Metas em massa (`components/SmartFilterSheet.tsx`, copiado do PR #83; contrato em `components/smartFilter.ts`). É uma gaveta à esquerda, com as categorias de um lado e as opções do outro, e o rodapé "Limpar Filtro · N filtros · Salvar".

**Categorias:**
- Área do avaliado.
- Unidade do avaliado.
- Líder direto do avaliado. O líder não vê esta, porque todos os avaliados dele têm o mesmo líder.
- Relação do indicado.
- Rejeição vista pelo avaliado, de escolha única ("Somente rejeições vistas pelo avaliado").

As três primeiras recortam o bloco (o avaliado); as duas últimas recortam a linha (o indicado). As opções saem das indicações que o validador enxerga.

**Como se comporta:**
- O filtro mora na URL (`?area=…&unit=…&leader=…&relation=…&seen=seen-only`).
- Cada valor aplicado vira uma tag removível acima da tabela, com o link "Limpar filtros".
- Tabela, abas de status e paginação respeitam o recorte.

**Por que não o `SmartFilter` do @smartleader/ui:** o componente legado está com o CSS quebrado nas versões publicadas (0.27.2 e 0.28.0), com tokens que não existem mais. A correção (commit `ab24baa` do sml-ui) não chegou à main. O pedido de um Smart Filter composto no DS está em `.sml-ui-pending/2026-10-20-smart-filter-composite.md`; quando ele sair, as cópias do #83, do #98 e do #102 viram o componente do pacote.

## Revisão de DS do PR #98 (20/10/2026)

Ajustes pedidos pelo Bruno para a tela caber em 1200px:
- **Toolbar em uma linha:** a busca encolhe até caber (`flex: 1`, entre 200px e 420px; sem o teto ela esticava em tela grande), com o texto "Buscar nome, cargo ou matrícula" para não cortar a 1200px e o `SegmentedControl` de status perdeu as contagens. As pendências seguem no cabeçalho de cada avaliado.
- **Coluna Indicado no padrão do sistema:** avatar, nome e, embaixo, "Cargo, Setor" (`roleLine`, o mesmo da modal "Indicações"). E-mail, matrícula e líder continuam no tooltip.
- **Unidade no lugar de Área · Unidade:** a área é o setor, que já aparece no Indicado.
- **Tabela responsiva, sem rolagem horizontal:** as larguras saem de `components/historyLayout.ts`, calculadas sobre a largura da área das tabelas (medida com `ResizeObserver`), e são as mesmas em todas as caixas, então as colunas ficam alinhadas entre os avaliados.
  - Com a grade a partir de 1110px: "Matrícula" (110px) e "Unidade" separadas; a sobra vai para Unidade (25%), "Validado por" (15%, até 170px, para nome e data caberem em duas linhas) e Indicado (o resto exato).
  - Abaixo disso: "Matrícula · Unidade" com 120px e "Validado por" com 130px, para o Indicado ficar com o máximo.
  - Fixas, nesta ordem depois de Relação: Relação 110, Status 150, Aceite 160, Histórico 100. São o mínimo do maior conteúdo mais 48px de padding: o badge "Avaliado ciente" (101px) segura o Status, "Autoavaliação" segura a Relação e "Desfazer" (107px) segura o Aceite. Coluna mais estreita que o conteúdo cresce só na caixa em que ele aparece e desalinha as tabelas.
  - O Indicado fica com o resto exato, porque pixel sobrando o navegador espalha diferente em cada tabela.
  - Medido contra a versão revisada pelo Bruno: a 1200px, 979px de grade, Indicado com 209px, linha média de 101px (era 95px com rolagem) e lista com 3297px (era 3257). A 1850px, linha média de 67px (era 89) e lista com 2405px (era 2873).
- **Pendentes ao lado das abas:** as abas de status não têm contagem (para a toolbar caber em 1200px); o total de pendentes do recorte atual (busca e Filtro Smart) aparece como texto ao lado, "12 pendentes" ou "Sem pendências".
- **Aceite mais estreito:** os botões de reversão passaram a "Desfazer", com "Desfazer rejeição" ou "Desfazer aceite" no tooltip e no `aria-label`.
- Ícones dos botões do Sheet em 20px, que é da escala.

## Alerta de avaliação cruzada (card 86ajjhzty · 19 e 20/10/2026)

Branch `feat/alerta-cruzamento-indicacoes`, montada em cima desta (merges da PR #98 em 19/10 e, depois da revisão de DS, em 20/10). Os nossos arquivos seguiram o módulo para `src/modules/shared/indications/`. HU no card, épico Indicações 2.0 (86a2ea639), decisão D8: só alerta, nunca bloqueia, e só o ciclo atual conta.

**Avaliação cruzada** = o avaliado já avalia o indicado nesta avaliação. Vale qualquer par avaliador × avaliado (hierarquia, configuração do ciclo, carga ou indicação inversa já aceita, que vira par) e também a indicação inversa ainda pendente (os dois se indicaram). É o sentido oposto do "já é avaliador" da produção (`alreadyEvaluator`: o indicado já avalia o avaliado).

**Na tabela:**
- Coluna **Indicado:** selo cinza "Já é avaliador" sempre na linha de baixo, alinhado com o texto (abaixo do "Cargo, Setor"), qualquer que seja o tamanho do nome e da tela. Fica fora do tooltip da pessoa, pra os dois não abrirem juntos.
- Coluna **Status:** selo amarelo "Avaliação cruzada" ao lado do status, em qualquer situação (pendente, aceita ou rejeitada), pra quem desfaz também ver.
- Os dois selos (`components/WarningFlag.tsx`) mostram o detalhe no tooltip do DS no hover e no foco pelo teclado. O tooltip não liga `aria-describedby`, então o detalhe também vai como texto só pra leitor de tela.

**Filtro de status:** as abas Todas / Pendentes / Aceitas / Rejeitadas viraram um `Select` no lugar do `SegmentedControl` (um status por vez; a contagem fica dentro das opções, então não ocupa a toolbar, e o "N pendentes" da revisão de DS continua ao lado) e ganharam a opção **Avaliação cruzada**, que mostra só as linhas com cruzamento, em qualquer status (`statusFilteredGroups` / `statusFilterCounts` em `rules/crossEvaluation.ts`). O cruzamento sai da avaliação inteira, não do recorte do Filtro Smart.

**Largura do selo:** a coluna Status fixa passou de 150px para 184px (`FIXED_WIDTHS.status` em `historyLayout.ts`: o selo tem 135px + 48px de padding), e o selo fica numa casca com `flex-shrink: 0`. O `Badge` do DS espremido perde o padding e o texto encosta na borda (pendência em `.sml-ui-pending/2026-10-19-badge-icon-shrinks.md`).

**No aceite:**
- Aceitar com cruzamento abre "Aceitar indicação com avaliação cruzada?" ("Aceitar mesmo assim"). Quando o "já é avaliador" também vale, o "Aprovar indicação?" da produção vira essa mesma confirmação, citando os dois.
- "Aceitar pendentes" com cruzamento confirma com "2 de 3 indicações têm avaliação cruzada: …". Sem cruzamento, segue direto.
- Rejeitar não pede confirmação.
- Todo aceite com cruzamento grava `performance.indication.accepted_with_cross_evaluation` (individual ou lote), calculado com os dados de antes do aceite (`data/crossEvaluationLog.ts`, mock em memória).

**Peças:** regras em `rules/crossEvaluation.ts` (TS puro: `findCrossEvaluation`, `acceptWarnings`, `crossedTargets`, textos e eventos). A relação no detalhe vem de `relationOf(avaliado, indicado)`.

**Casos no seed** (toda avaliação com indicação tem pelo menos um de cada selo, via pares extras no `build`; a chave da sessão virou `sl-proto-indications-v2` pra aba já aberta pegar o seed novo):
- ev-07: Diego → Igor (cruzada), Diego → Sérgio (já é avaliador).
- ev-08: Eduarda → Otávio (cruzada), Eduarda → Lucas (já é avaliador). O limite do Pedro segue igual.
- ev-09: hierarquia (Angelina → Carla e Helena, Marcos → Mariana e Bruno); Marcos → Mariana também com já é avaliador.
- ev-11: Igor → Diego (cruzada), Igor → Renata (já é avaliador).
- ev-12 (inativa): Lucas → Tatiane (cruzada), Lucas → Eduarda (já é avaliador).

**Na 7650:**
- Hierarquia: Angelina → Carla e Natália, Marcos → Mariana, Fernanda → Diego e Igor, Ricardo → Eduarda.
- Os dois se indicaram: Bruno ⇄ Gabriel (pendentes).
- Indicação inversa já aceita: Gabriel → Mariana.
- "Aceitar pendentes" com "2 de 3": Gabriel (Bruno, Mariana e Helena).
- Os dois avisos juntos: Ricardo → Eduarda (par extra Eduarda → Ricardo). A Fernanda segue só com o "já é avaliador".

**Fora:** aceitar dentro do modal de desfazer rejeição (lista de aceitos) grava o log mas não pede a confirmação de cruzamento. Também ficam de fora o estado de falha ao verificar o cruzamento (cenário 14) e a tela do avaliado (cenário 13).
