---
title: Setup · Campos Personalizados
updated: 2026-10-21
author: claude
tags: [module, setup, admin, custom-fields, port]
related: [perfil-colaborador.md, ../conventions/routing.md]
---

# Setup · Campos Personalizados

Réplica do Smartleader atual (Setup > Configurações Avançadas > Campos
Personalizados) como baseline pra melhorias. Branch `feat/setup-custom-fields`,
worktree `nutshell-wt-custom-fields`, porta 5192, saída de `origin/main`
(`c207daf8`) em 21/10/2026.

## Fonte da produção

- Front: `Smartleader/ng-app`, `components/setup/views/CustomField.vue`
  (rota `admin/setup/custom-fields`, permissão `ROLE_ROOT`). Menu do Setup em
  `components/commons/SmartLayout/components/SmartLayoutSideMenu/models/admin/modules/setup.js`.
- Consumo no perfil: `components/employee/profile/tabs/detailSections/CustomFields{Panel,Modal}.vue`.
- Back: `Smartleader/api-smartleader`, `app/Http/Controllers/Employee/CustomFieldsController.php`
  (`employees/custom-field/*`, `employees/field-types`). Tipos em
  `database/seeders/Light/EmployeeFieldTypesSeeder.php`.

## Onde fica

- Rota `/setup/*` (só admin · outros perfis voltam pra `/home`), módulo
  `src/modules/admin/setup/`. Fora do registry de navegação: no legado o Setup
  abre por "Configurações" no avatar, não pelo menu lateral.
- Entrada: item "Campos Personalizados" no menu do avatar, só no admin, logo
  abaixo de "Configurações da Organização".
- As outras telas do Setup encaixam como rota irmã em `setup/index.tsx`.

```
src/modules/admin/setup/
  index.tsx                         rotas do Setup
  custom-fields/
    CustomFieldsView.tsx            casca: ModuleHeader + seletor Atual | Dw | Md + toasts
    current/CurrentCustomFields     Atual · réplica da produção (7 tipos, edição na linha)
    new/NewCustomFields             Dw e Md · lista + editor do campo (prop `editor`)
    new/useFieldEditor              rascunho, validação e salvar · compartilhado por Dw e Md
    new/FieldEditorSections         seções do editor: campo, opções, preenchimento, permissões, prévia
    new/FieldEditorSheet            Dw · editor em Sheet lg (560px), prévia no fim do formulário
    new/FieldEditorModal            Md · editor em Modal (1040px), prévia fixa numa coluna à direita
    new/FieldPreview                prévia do campo no perfil (interativa, não salva)
    types.ts                        CustomField, FieldTypeId, flags
    data/seed.ts                    tipos (Atual e Dw/Md), defaults de criação, seeds
    data/flags.ts                   as cinco permissões, rótulo e ajuda
    data/presentation.ts            preferência Atual | Dw | Md (localStorage)
    rules/customFields.ts           duplicado, busca, ordem, rascunho, troca de tipo
    components/                     RenameFieldPopover, DeleteFieldModal, TypeChangeModal, FlagHeader
```

## Variações · Atual, Dw e Md (21/10/2026)

O seletor no título tem três opções. **Atual** é a réplica da produção. **Dw**
(drawer) e **Md** (modal) são o mesmo campo configurável, com as mesmas seções e
regras, mudando só o contêiner do editor:

- **Dw**: Sheet `lg` (560px) à direita, prévia no fim do formulário.
- **Md**: Modal de 1040px, cabeçalho e rodapé fixos, formulário à esquerda e
  prévia numa coluna de 360px à direita, fixa (sticky) enquanto o corpo rola.
  Abaixo de 880px a prévia desce para depois do formulário.

Dw e Md têm estado próprio (trocar de variação volta ao seed). A preferência
antiga `new` no localStorage é lida como `drawer`.

### O que Dw e Md têm em comum

Depois da conversa com quem abriu o card 86af8h45d, o pedido virou "o admin
personaliza o campo como quiser, parecido com a criação das perguntas do
formulário de Avaliações" (o editor de Lista de Valores do `DropdownBuilder`,
ver `formal-evaluation-production.md` §3.3 na worktree da Massa).

- **Atual**: réplica da produção nas convenções do Nutshell (criação dentro do
  card, busca à esquerda, 10 por página fixo). Só os 7 tipos da produção.
- **Dw e Md**: cada linha da tabela tem uma linha só (chevron, nome com o selo
  Obrigatório, tipo, permissões e ações). Clicar na linha, ou no chevron, expande
  e mostra a descrição de ajuda embaixo do nome ("Sem descrição de ajuda." quando
  vazia) e o resumo da lista embaixo do tipo; várias linhas podem ficar abertas.
  Chaves, lápis e lixeira não expandem a linha. O nome não abre o editor, para
  não disputar o clique com a expansão.
- **Dw e Md**: "Criar campo" no cabeçalho do card e o lápis da linha abrem o
  editor (`FieldEditorSheet` no Dw, `FieldEditorModal` no Md):
  - **Campo**: nome (obrigatório, sem duplicar), descrição de ajuda (aparece
    abaixo do campo no perfil) e tipo.
  - **Lista de opções** (tipo novo): opções editáveis na ordem do perfil,
    mínimo 2, sem vazias nem repetidas; "Adicionar opção"; atalho "Preencher com
    Sim e Não" (o antigo tipo Sim ou Não virou isso); chave "Permitir mais de uma
    resposta". Uma resposta vira Select no perfil, várias viram checkboxes.
  - **Preenchimento**: campo obrigatório. Não informado é o status de quem
    ainda não respondeu.
  - **Permissões**: as cinco chaves, também editáveis na tabela.
  - **Prévia no perfil**: interativa, não salva.
  - **Troca de tipo com respostas**: salvar abre o `TypeChangeModal` (quantidade
    de perfis, "Trocar e apagar respostas") por cima do editor. Texto simples e
    multi-linha trocam entre si sem aviso; campo sem resposta troca direto.
- Cada apresentação tem o próprio estado e seed; Dw e Md trazem dois exemplos de
  lista (Disponibilidade para viagem, Idiomas).

## Regras replicadas

| Regra | Produção | Protótipo |
|---|---|---|
| Tipos | 7 ativos (`disabled = 0` e sem `modules`) | Atual: os 7 da produção · Dw e Md: os 7 + **Lista de opções** |
| Nome duplicado | `LOWER(description)` por cliente, na criação e no renomear | igual |
| Ordem padrão | `description ASC` | igual; terceiro clique no cabeçalho volta pra A a Z |
| Busca | `description LIKE %termo%` | igual, filtrando enquanto digita |
| Por página | 10 fixo (vuetable) | 10 fixo, sem seletor |
| Exclusão | confirmação, apaga os valores do campo em todos os perfis | igual |
| Chaves | gravam na hora, uma por vez | igual, com toast "Alteração salva." |

O que cada chave faz no perfil (do `CustomFieldsPanel/Modal.vue`):

- **Bloquear líder / colaborador**: a pessoa vê o campo, mas não edita o valor.
- **Visível para líder / colaborador**: desligado, o campo some do perfil pra ela.
- **Disponível em filtro**: o campo vira opção no Filtro Smart.
- O admin vê e edita todos os campos, com qualquer combinação.

## Divergências conhecidas

- **Lista de opções, descrição e obrigatório** (Dw e Md): não existem na produção.
  A lista precisa de tipo novo em `employee_field_types` (o `select`, id 12, já
  existe com `json_options` no create, mas está `disabled = 1`) e de tratamento
  no perfil do colaborador. As contagens de resposta do seed são inventadas.

- **Defaults de criação**: `available_in_filter` nasce `false` (migration de
  10/03/2026). Os outros quatro não estão no repo da API · assumido sem
  bloqueio e visível para todos.
- **Renomear pro mesmo nome**: na produção o backend acusa duplicado contra o
  próprio campo (a contagem não exclui o id). Aqui fecha sem mudar nada.
- **Renomear pra vazio**: a produção mostra sucesso e ignora; aqui pede o nome.
- **Copy**: os toasts da produção ("Ops! Parece que você esqueceu...", "Muito
  bem! Atualizado com Sucesso.") viraram copy corporativa curta. Cabeçalho
  ganhou subtítulo e ajuda (`HelpIcon`) em cada chave.
- **Switch Sim/Não**: o `Toggle` do DS não tem texto dentro da trilha.
- **Dados**: estado local da tela, recarregar volta ao seed.

## Pendência no DS

O `Popover` põe o foco no painel ao abrir e anula o `autoFocus` do campo de
renomear. Contornado no componente; correção proposta em
`.sml-ui-pending/2026-10-21-popover-initial-focus.md`.
