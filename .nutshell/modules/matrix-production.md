---
title: Matrizes · regras e permissões em produção
updated: 2026-10-15
author: raphael
tags: [modules, potencial, matrizes, produção, permissões]
related: []
---

# Matrizes (Potencial > Matrizes) · produção

Mapa do que roda hoje em produção. Fontes lidas em 15/10/2026 no HEAD de:

- **Front**: `Smartleader/ng-app` (Nuxt 2 + Ant Design Vue), `components/matrix/`, rotas `routes/admin.matrix.js` e `routes/user.matrix.js` (`/matrix`, `/matrix/new`, `/matrix/:id`, `/matrix/config/:id`).
- **Back**: `Smartleader/api-smartleader` (Laravel), `routes/api_modules/matrix.php`, `MatrixController`, `ShareMatrixController`, model `Matrix`, listener `ParseMatrix`, job `MatrixReportExport`.

Nenhum dos dois está clonado. Ler com `gh api repos/Smartleader/<repo>/contents/<path> --jq .content | base64 -d`.

## Papéis

| Papel | Como é definido |
|---|---|
| Root | coluna `is_root` do usuário. Acesso total, igual ao criador da matriz |
| Criador | `matrix.created_by`. Acesso total à própria matriz |
| Admin comum | admin não-root. Acesso por matriz via pivot `matrix_has_admins` com `can_view`, `can_edit`, `can_calibrate` |
| Líder | `employee.leader_flag = 1`. Acesso por avaliado via `matrix_user_data` |
| Colíder | tabela `employee_sub_leader` (ids de usuário) |
| Líder indireto | hierarquia do employee |
| Colaborador | o próprio avaliado, via `share_employee` |

## Matriz de permissões (como o front aplica)

| Ação | Root / criador | Admin comum | Líder / colíder / indireto | Colaborador |
|---|---|---|---|---|
| Ver a lista de matrizes | todas do cliente | criadas por ele ou com `can_view` | matrizes em que tem pelo menos um liderado compartilhado (`share_leader` / `share_coleader` / `share_indirect`) ou em que ele mesmo tem `share_employee` | lista vazia |
| Botão "Criar Matriz" | sim | sim (`isAdmin`) | não | não |
| Menu de ações da linha (Editar, Copiar, Remover) | sim | sim, para qualquer admin | não | não |
| Compartilhar | só root | não | não | não |
| "Editar Matriz" (eixos, composição, filtros) | sim | só com `can_edit` | não | não |
| Calibrar (mover pessoa de quadrante) | sim | só com `can_calibrate` | só nos avaliados com `edit_leader` / `edit_coleader` / `edit_indirect` conforme o vínculo | não |
| Histórico geral da matriz | sim | qualquer admin | não | não |
| Histórico do avaliado (aba no drawer) | sim | qualquer admin | se tem o `edit_*` do vínculo | não |
| Editar comentário de calibração | sim | qualquer admin | só os que ele escreveu | não |
| Gerenciar marcadores (tags) | sim | sim | não, só seleciona e cria | não |
| Exportar | sim, com configuração de colunas | sim, com configuração de colunas | sim, só o escopo dele | só a si mesmo |
| Curva ideal | visível para quem edita ou calibra | idem | idem | não |
| Pessoa-chave (sucessão) no drawer | vê, edita e vê histórico | idem | conforme `leaderSettings.keyEmployee` (`leader_can_see/edit/see_history`, `coleader_*`, `indirect_*`), exige `leader_can_see_succession` | não |
| Aba "Matriz" no perfil | vê a posição do colaborador | idem | com `share_leader` | com `share_employee` |

## Modal de compartilhamento (só root)

Duas abas, confirmação mostra a contagem por tipo antes de salvar.

**Colaboradores/Líderes**, uma linha por avaliado:

| Grupo | Colunas | Flag |
|---|---|---|
| Colaborador | Ver | `share_employee` |
| Líder | Ver, Calibrar | `share_leader`, `edit_leader` |
| Colíder | Ver, Calibrar | `share_coleader`, `edit_coleader` |
| Indireto | Ver, Calibrar | `share_indirect`, `edit_indirect` |

- Cabeçalho de cada coluna marca ou desmarca a página inteira.
- No front não há cascata entre Ver e Calibrar nessa aba. O backend liga o `share_*` quando o `edit_*` vem ligado.
- Switch "Ocultar compartilhamento para colaboradores sem resultado" (`shared_matrix_profile`). Ligado, avaliados com `no_results` não recebem as flags.

**Administradores Comuns** (admins não-root do cliente), colunas Ver, Editar, Calibrar:

- Marcar Editar ou Calibrar marca Ver.
- Desmarcar Ver desmarca Editar e Calibrar.
- Salvar é um `sync`: admin fora da lista perde o acesso.
- Cada mudança de flag vai para `matrix_share_history`.
- Admins compartilhados antes da migration de 31/08/2026 ficaram com as três flags ligadas (default 1).

## Regras de negócio

- **Criação** em 3 passos no modal. Padrão 3x3 com faixas de 33,33%. O nome é checado em `matrix/validate`; na cópia, nome repetido ganha o sufixo "- cópia - <data>". Backend não valida nome, grade nem limites.
- **Composição**: um conjunto de indicadores por eixo (x, y), ponderado ou média simples. Tipos: meta, avaliação formal, avaliação em massa, express, OKR e custom (upload CSV). Defaults do indicador: jan a dez, ano atual, peso 100. Backend não exige soma de pesos 100.
- **Posição**: só valores maiores que 0 entram no cálculo. Faixa `(min, max]`; o último box absorve o que passa do máximo; 0 ou nulo cai na posição 1. Peso meta x competência do ciclo, default 50/50.
- **População** por filtros (hierarquia, cargo, nível, departamento, filial, diretoria, regional, célula, turno, metas, líderes, time, avaliações). Sem hierarquia, ninguém entra. Quem sai do filtro é removido; quem tem calibração mantém a posição calibrada ao refiltrar.
- **Mudar a dimensão da grade zera a calibração.**
- **Calibrar** grava histórico com posição antiga e nova, autor, comentário e marcadores. O front exige comentário para salvar; o backend não. Na edição posterior do comentário, o backend exige.
- **Marcadores**: nome único por cliente, até 5 ativos sugeridos.
- **Curva ideal**: a soma tem que dar 100% para salvar (só front).
- **Excluir**: confirmação "A exclusão de uma Matriz é permanente", mas no backend é soft delete.
- **Copiar** leva nome, eixos, boxes, filtros e curva. Não leva composição nova (tabelas PG), compartilhamentos nem posições.
- Não existe status de matriz (rascunho, publicada). Por avaliado existem `calibrated` e `no_results`.

## Divergências front x back (o que o backend não segura)

Hoje a regra de quem vê, edita e calibra depende do front esconder as ações. Pontos confirmados no código:

1. **Gate de edição e calibração só vale para admin.** `if ($User->isAdmin && !$User->is_root ...)` deixa passar quem não é admin: líder ou colaborador consegue, pela API, editar estrutura, composição, filtros e calibrar qualquer pessoa. As flags `edit_leader/coleader/indirect` nunca são lidas no backend.
2. **Excluir não tem checagem nenhuma** (papel, dono, cliente, flag). No front, qualquer admin vê "Remover", inclusive o que só tem `can_view`. Não existe `can_delete`.
3. **`can_view` só filtra a listagem.** Abrir a matriz por id, listar avaliados, histórico geral e export não checam.
4. **Sem checagem de cliente** em delete, copy, share, update, composição, filtro, calibrate e outros. Ids são sequenciais.
5. **Compartilhar com colaboradores e líderes** não tem gate no backend; no front só root vê o botão. Compartilhar com admins é só root no backend, mas responde 200 em silêncio para quem não é.
6. **Criar e copiar** não têm gate no backend; no front só admin.
7. Front inconsistente: o drawer de calibração usa `isAdmin` (qualquer admin) para mostrar o formulário e o histórico, enquanto a tela usa `can_calibrate`. Um admin sem `can_calibrate` não consegue abrir o drawer pela matriz, mas consegue pela lista de avaliados do box (`MatrixEmployees` checa `isAdmin`).
8. "Menu de ações" e "Histórico" aparecem para qualquer admin, sem olhar `current_user_can_edit`.
9. Escopo de líder diverge entre endpoints: indiretos em 1 nível na lista e em 3 nos avaliados; `getUser` exige só `share_leader` e não confirma o vínculo; colíder sempre recebe `filters` (`$isColeader` é sempre true); export busca colíder pelo id errado.
10. Colaborador comum não lista a matriz em que é avaliado; vê a própria posição só pelo perfil.
