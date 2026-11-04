---
title: Matrizes · compartilhamento (protótipo)
updated: 2026-10-19
author: raphael
tags: [modules, potencial, matrizes, protótipo]
related: [matrix-production.md]
---

# Matrizes · compartilhamento

Protótipo da proposta do card ClickUp `86akajpem` ("Tornar mais clara a lógica de compartilhamento e visualização da matriz", cliente Copastur). Branch `feat/potential-matrix-share`, worktree `nutshell-wt-matrix-share`, porta 5190. Regras e permissões da produção em [matrix-production.md](matrix-production.md).

## Onde está

- Rota `/potential/matrices` (admin). Outros perfis seguem no placeholder do Início. `/potential/succession` mostra "ainda não está no Nutshell".
- Código em `src/modules/admin/potential/`:
  - `data/people.ts` · pessoas, hierarquia (`leaderId`), colíderes, quem tem resultado, administradores comuns. Cada pessoa tem `photo`, do pack de avatares do DS (`sml-ui/apps/nutbook/public/assets/avatars/`), copiado para `public/assets/avatars/`; 12 fotos entraram em 16/10/2026.
  - `data/matrices.ts` · lista de matrizes e o compartilhamento já salvo.
  - `rules/share.ts` · tipos, quem ocupa cada papel (`relationsOf`, `roleCoverage`), regra + exceções → flags (`expandRows`), acessos efetivos (`computeGrants`), leitura por pessoa, diff entre salvo e rascunho, cascata dos administradores.
  - `components/MatrixShareModal/` · modal com 3 abas e o passo de revisão.

## Desenho atual · regra por papel + exceções (15/10/2026)

Aplicado do canvas "Compartilhar matriz · nova proposta". Substituiu a primeira versão (um seletor por avaliado e por papel).

1. **Acesso ao resultado** (`RuleView`, aba chamada "Quem vê o resultado" até 23/10/2026): uma linha por papel (O próprio avaliado, Líder direto, Colíder, Líder indireto) com `SegmentedControl` Sem acesso / Visualiza / Calibra e quantos avaliados o papel cobre. Toggle "Não liberar avaliados sem resultado" com a contagem. Card de Exceções. A prévia do acesso (coluna à direita) saiu em 15/10/2026 para deixar o modal leve (880px); quem recebe o acesso fica na aba Por pessoa.
2. **Exceções** (`ExceptionsView`), lista e detalhe (alternativa C do canvas "Exceções do compartilhamento · alternativas", 16/10/2026). Abaixo do subtítulo, à direita, o **Filtro Smart**; à esquerda (coluna de 328px, para o placeholder caber inteiro) a **busca simples** e a lista de quem tem exceção, com `PersonSummary` (avatar, nome, cargo e setor, com cargo e setor em `--sl-text-xs`); à direita o avaliado selecionado com os quatro papéis em grade Papel · Regra · Acesso: quem ocupa o papel, o acesso da regra numa coluna de contexto e um `SegmentedControl` Sem acesso / Visualiza / Calibra (coluna Acesso de 238px, a largura natural do controle). Escolher o mesmo valor da regra devolve o papel para a regra; outro valor vira exceção. Uma exceção por avaliado. "Voltar à regra" fica acima do título, a 16px das abas e 32px do título. Avaliado sem papel alterado fica na lista, mas não conta nem é salvo. O próprio avaliado só tem Sem acesso / Visualiza. Exceção que a regra alcança depois (mesmo valor) deixa de contar. Detalhes do Filtro Smart e da busca em "Como se adiciona avaliado" abaixo.
3. **Por pessoa** e **Administradores**: como na primeira versão. Em Por pessoa, o detalhe da direita é `sticky` e acompanha a rolagem da lista (21/10/2026).
4. **Revisão** (`ShareReview`): ganham / perdem acesso / exceções, a regra alterada (de → para) e quem é afetado, contando pessoas reais. Ao salvar, um toast (`Notification` do DS, ícone de sucesso) avisa "Compartilhamento de {matriz} salvo" no canto de cima, à direita, abaixo do TopMenu; entra pela direita com mola (260ms) e sai com fade (200ms), os tempos do toast do PDI; some em 5s ou no X.

Modelo: `MatrixShareState = { rule, exceptions, admins, skipWithoutResult }`, com `ShareException = { evaluateeId, entries: { role, access }[] }`. `expandRows` transforma regra + exceções nas flags por avaliado da produção, então o diff e a leitura por pessoa continuam os mesmos. Exceção sem papel (`entries` vazio) não entra no salvo.

Rótulos de acesso (22/10/2026): "Não vê / Vê / Vê e calibra" viraram **Sem acesso / Visualiza / Calibra** (`ACCESS_LABELS` em `rules/share.ts`); a revisão diz "Passa a visualizar", "Passa a calibrar" e "Deixa de visualizar", e Por pessoa usa as colunas Visualiza e Calibra.

Ícones: só o `Icon` do DS no módulo (sem lucide), pedido da revisão do #107.

## Premissas que dependem do backend

- Guardar regra + exceções é um modelo novo. O backend guarda flags por avaliado; ou passa a guardar a regra, ou o front expande ao salvar (como o protótipo faz).
- Indireto = até 3 níveis acima do líder direto (`INDIRECT_DEPTH`). Na produção a lista de matrizes usa 1 nível e a lista de avaliados usa 3.
- O protótipo assume que o acesso real segue as flags. Hoje o backend não confere o vínculo em `getUser` e não lê `edit_*` na calibração (ver divergências em `matrix-production.md`).

## Fora do escopo

Editar, Copiar, Remover e Criar matriz não fazem nada. O estado salvo vive em memória e some no reload.

## Como se adiciona avaliado nas exceções (19/10/2026)

Duas portas: **busca** para um avaliado, **Filtro Smart** para um grupo.

- **Busca simples** (`Select` do DS com lupa, escolha única e sem chips, placeholder "Buscar por avaliado, cargo ou setor"): acha qualquer avaliado por nome, cargo ou setor (`searchText`) e adiciona quem for escolhido; quem já está na lista só abre no detalhe. O painel mostra `PersonSummary`; o campo volta vazio depois da escolha.
- **Filtro Smart**: o botão abre o drawer **Smart Filter** (`SmartFilterSheet`) à esquerda do modal, no palco de duas faixas (prop `container` do Modal e do Sheet do DS; a faixa abre 560px, o tamanho do Sheet lg).
  - Categorias da produção, com valores do mock (`rules/exceptionsFilter.ts`): Hierarquia (Colaborador · Líder = tem liderado direto), Colaboradores, Líderes (traz os liderados diretos), Cargos, Níveis de cargo, Áreas, Unidades, Regionais, Diretorias (Células e Turnos saíram a pedido do PO). As opções "Sem …" casam com o campo vazio. Cada categoria tem busca e "Selecionar tudo"; Colaboradores e Líderes mostram avatar, nome, cargo e área.
  - Dentro da categoria vale qualquer valor (OU); entre categorias, todas (E). O rodapé mostra ao vivo "N avaliados encontrados" (sem quem não tem resultado, se o toggle da regra estiver ligado). **Salvar** adiciona esses avaliados às exceções (quem já estava fica) e abre o primeiro novo no detalhe.
  - O filtro fica **aplicado** (estado no `MatrixShareModal`, contador no botão) e o drawer reabre com ele marcado. Exceção que entrou pelo filtro leva `source: 'filter'`: ao salvar outro filtro ou **Limpar Filtro** (que aplica na hora, sem precisar salvar), sai da lista quem veio do filtro anterior e não ganhou papel alterado. Quem foi adicionado pela busca, ou já tem papel alterado, fica. Salvar com tudo desmarcado equivale a limpar.
  - Largura das exceções por **container query** no `.tabBody` (o que manda é a largura do modal, que encolhe 560px com o drawer aberto, não a da tela): até 860px a lista cai para 240px; abaixo de 720px lista e detalhe empilham (ex.: 1200px de tela com o filtro aberto). A coluna Regra fica sempre em 88px, onde "Sem acesso" cabe. Ajuste da revisão do Bruno no #107 (27/10/2026), que achou a coluna do papel em 0px a 1200px.
  - Menu de categorias igual ao do Smart Filter das Indicações (ícone antes do título, categoria aberta com fundo secundário, título acima dos valores); peculiaridades daqui registradas em `.sml-ui-pending/2026-10-20-smart-filter-composite.md`.
- Mock: `Person` ganhou `jobLevel`, `unit`, `region` e `directorate` (nível e região opcionais).

### Descartado

- **V1 · busca com `MultiSelect`** (16 a 19/10/2026): seleção múltipla com "Selecionar todos", `chipOverflow="inline"` (primeiro chip + `+N`). Exigiu três mudanças no `MultiSelect` do sml-ui (chip que encolhe, `chipLabel`, busca que empurra os chips), que o protótipo não usa mais; viraram o sml-ui#100. Ficou um seletor V1 · V2 na linha das abas para comparar; o PO ficou com a V2 em 19/10/2026.
- **Filtro Smart que só restringia a lista** (17 a 19/10/2026): Área e Líder direto, filtrando só quem já tinha exceção; com dois avaliados na lista, aplicar parecia não fazer nada.
