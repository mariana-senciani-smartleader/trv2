---
title: Setup · Campos Personalizados
updated: 2026-10-22
author: claude
tags: [module, setup, admin, custom-fields]
related: [perfil-colaborador.md, ../conventions/routing.md]
---

# Setup · Campos Personalizados

Campo personalizado configurável pelo admin, pedido no card ClickUp 86af8h45d
("Respostas pré-configuradas e selecionáveis nos campos personalizados").
Branch `feat/setup-custom-fields`, worktree `nutshell-wt-custom-fields`, porta
5192, saída de `origin/main` (`c207daf8`) em 21/10/2026.

## Histórico da proposta

1. 21/10: réplica do Setup do ng-app como baseline, depois um tipo "Sim ou Não".
2. 21/10: conversa com quem pediu · "o admin personaliza o campo como quiser,
   parecido com a criação das perguntas do formulário de Avaliações" (editor de
   Lista de Valores, `DropdownBuilder`; ver `formal-evaluation-production.md`
   §3.3 na worktree da Massa). Sim ou Não virou atalho da Lista de opções.
3. 21/10: três variações lado a lado · Atual (réplica), Dw (editor em drawer) e
   Md (editor em modal).
4. 22/10: **Md aceito**. Atual e Dw foram apagados (estão no commit `ff08107f`
   se precisar consultar).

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
src/modules/shared/custom-fields/      domínio compartilhado (Setup + onboarding)
  types.ts                         CustomField, FieldTypeId, flags
  seed.ts                          tipos, defaults de criação, seed (6 da produção + 2 listas)
  access.ts                        nível de acesso por perfil e campos editáveis pelo colaborador
  store.ts                         estado em memória (useCustomFields / setCustomFields)

src/modules/admin/setup/
  index.tsx                          rotas do Setup
  custom-fields/
    CustomFieldsView.tsx             casca: ModuleHeader + toasts
    CustomFieldsList.tsx             tabela, busca, paginação, abre o editor
    components/FieldEditorModal      editor em Modal (1040px), prévia fixa à direita
    components/FieldEditorSections   seções: campo, opções, preenchimento, permissões
    components/FieldPreview          prévia do campo no perfil (interativa, não salva)
    components/TypeChangeModal       aviso de troca de tipo com respostas
    components/DeleteFieldModal      confirmação de exclusão
    components/FlagHeader            cabeçalho de coluna com ajuda
    hooks/useFieldEditor             rascunho, validação e salvar do editor
    data/flags.ts                    rótulos dos níveis de acesso e da coluna de filtro
    rules/customFields.ts            duplicado, busca, ordem, rascunho, troca de tipo
```

## Lista de campos

- "Criar campo" no cabeçalho do card; busca à esquerda; 10 por página, fixo.
- **A ordem dos campos é uma só, e mora no store** (`shared/custom-fields/order.ts`,
  por nome A a Z, que é o default do backend). A lista entra ordenada em
  `setCustomFields`, não na leitura · o `useSyncExternalStore` exige que o
  snapshot mantenha a referência entre renders, então ordenar no `getSnapshot`
  entraria em laço. Antes disso o Setup ordenava por nome e o perfil e o
  onboarding mostravam na ordem de criação: os dois campos mais novos apareciam
  no meio de uma lista e no fim da outra, e o admin arrumava a casa numa tela
  enquanto o colaborador via outra. A seta da coluna Nome continua invertendo a
  ordem, mas isso é jeito de olhar a lista do admin · o perfil mostra sempre a
  ordem canônica.
- Linha única: chevron, nome (com selo Obrigatório), tipo, acesso do Líder,
  acesso do Colaborador, Disponível em filtro, ações (lápis e lixeira).
- Clicar na linha (ou no chevron) expande a descrição de ajuda embaixo do nome
  ("Sem descrição de ajuda." quando vazia) e o resumo da lista embaixo do tipo
  ("4 opções · várias respostas"). Várias linhas podem ficar abertas.
- Seletores de acesso, chave de filtro, lápis e lixeira não expandem a linha. O
  nome não abre o editor, para não disputar o clique com a expansão: o editor
  abre pelo lápis.
- **A 1440px a tabela cabe inteira; a 1200px ela rola, e está decidido que
  rola** (Raphael, 05/11/2026). A casca do Setup (#86) tira 288px no menu
  lateral, então a área útil é de 981px a 1440 e 741px a 1200. As sete colunas
  somavam 1057px com todas no piso (48+20 Detalhes, 220+48 Nome, 120+32 Tipo,
  150+32 em cada acesso, 97 Filtro, 108 Ações) · 76px a mais do que cabia a
  1440. Como as de acesso não encolhem ("Ver e editar" ocupa exatamente os 150px
  que a revisão chamou de piso), o excedente saiu dos dois únicos lugares que
  cediam: o piso do Nome foi de 220 para 168 e o do Tipo de 120 para 94, e a
  tabela passou a somar 979px (11/11/2026, 2ª revisão do #112). Medido a 1440:
  não rola, e a coluna Ações termina na borda da área. O nome mais longo do seed
  ("Disponibilidade para viagem" com o selo Obrigatório) quebra em duas linhas,
  não nas três de 79px que o teto antigo produzia.
  A 1200 continua rolando. As saídas eram desligar coluna por padrão, recolher o
  menu ou aceitar a rolagem; ficou a rolagem, que é do `scrollWrap` da `Table` do
  DS: o cabeçalho acompanha e a coluna Ações é alcançável. **Isso é exceção à
  regra de caber a 1200 e depende do ok do Bruno antes do merge.**
- Por isso o nome tem **piso** de 220px (`min-width`), não teto. Com teto a
  tabela se espremia pra caber nos 741px e o nome quebrava em três linhas de
  79px; e com o `nowrap` que havia antes, um nome longo passava por cima da
  coluna Tipo de campo em vez de quebrar. Hoje o nome quebra dentro dos 220px e
  o selo Obrigatório desce pra segunda linha quando não cabe.

## Editor (modal)

Modal de 1040px, cabeçalho e rodapé fixos, formulário à esquerda e prévia numa
coluna de 360px à direita, fixa (sticky) enquanto o corpo rola. Abaixo de 880px
a prévia desce para depois do formulário.

- **Campo**: nome (obrigatório, sem duplicar, sem diferenciar maiúsculas),
  descrição de ajuda (opcional, 500 caracteres, aparece abaixo do campo no
  perfil) e tipo (os 7 da produção + Lista de opções).
- **Opções de resposta** (Lista de opções): opções editáveis na ordem do perfil,
  mínimo 2, sem vazias nem repetidas; "Adicionar opção"; atalho "Preencher com
  Sim e Não"; chave "Permitir mais de uma resposta". Uma resposta vira Select no
  perfil; várias viram `MultiselectField` do DS.
- **A ordem é o dado**, então a lista se reordena arrastando pela alça (ou pelo
  teclado: espaço pega, setas movem, espaço solta, Esc cancela). Três coisas que
  essa lista ensinou e que valem pras outras:
  - **Id estável, nunca o índice.** O que é gravado continua sendo `string[]`;
    o editor guarda uma lista de ids paralela só de UI (`useFieldEditor.optionIds`),
    porque a posição muda a cada arrasto e o texto repete enquanto é digitado.
  - **Esc dentro de modal.** Com uma opção pega, o Esc é do arrasto · o modal
    recebe `closeOnEscape={false}` enquanto dura, senão ele fecharia junto e
    levaria tudo o que já foi preenchido.
  - **Teclado em formulário comprido.** O dnd-kit usa a seta pra rolar, sem
    mover, quando a posição de destino cai fora da faixa central do contêiner que
    rola · daí `scrollBehavior: 'auto'` no sensor e a linha pega indo pro meio no
    `onDragStart`. A alça usa `GripVertical` do `lucide-react` porque o `Icon` do
    DS não tem nome pros dois kebabs paralelos (ver `.sml-ui-pending/`).
- **Preenchimento**: campo obrigatório. Não informado é o status de quem ainda
  não respondeu.
- **Permissões**: seletor de acesso para **Líder** e **Colaborador** (Nenhum,
  Apenas ver, Ver e editar) e a chave Disponível no Filtro Smart. O backend segue
  com as quatro colunas: Nenhum = não visível (e sem bloqueio), Apenas ver =
  visível e bloqueado, Ver e editar = visível e liberado (`accessLevel` /
  `accessFlags`). O admin vê e edita todos os campos.
- **Troca de tipo com respostas**: salvar abre o `TypeChangeModal` (quantidade
  de perfis, "Trocar e apagar respostas") por cima do editor; Cancelar volta ao
  editor sem perder o rascunho. Texto simples e multi-linha trocam entre si sem
  aviso; campo sem resposta troca direto.

## No onboarding (27/10/2026)

Os campos com acesso **Ver e editar** para o Colaborador entram no onboarding
como continuação de "Sobre você" (decisão do Raphael: não pode parecer uma
etapa de "campos personalizados", destoaria do fluxo).

- Etapa oficial `profile-complement` (kind `custom-fields`), logo depois de
  `personal-fields`: título "Mais um pouco *sobre você*", mesmo visual dos
  campos pessoais (reusa `personal-fields.module.css`). Lista com várias
  respostas usa o `MultiselectField`. Obrigatórios com asterisco travam o
  Continuar (erro no campo + aviso no rodapé). `canSkip: false`.
- Sem campo editável pelo colaborador, a etapa sai do fluxo
  (`buildFlowFromProcess`), para não aparecer vazia.
- Catálogo do Smartboarding: item "Sobre você · complemento" em Admissão
  Digital. Em estado já salvo, o backfill do item novo o insere uma única vez
  depois de "Campos pessoais" em cada processo que tem esse item
  (`AUTO_PLACE_AFTER` em `utils/storage.ts`); se o admin tirar, não volta.
- Setup e onboarding leem o mesmo `shared/custom-fields/store.ts`: o que muda no
  Setup aparece no onboarding sem recarregar.

## No perfil do colaborador (30/10/2026)

- O bloco **Campos Personalizados** do perfil (`/profile`, "Meu Perfil") lê os campos do Setup (`shared/custom-fields/store.ts`) e as respostas de `shared/custom-fields/answers.ts` (store compartilhado, seed com algumas vazias para mostrar Não informado).
- Leitura em duas colunas (`ProfileFieldGrid`): lista de várias respostas vira "Inglês, Espanhol"; texto multi-linha mantém as quebras.
- Quem olha define o acesso: admin vê e edita tudo; no próprio perfil vale o acesso do Colaborador; em `/profile/:employeeId` com perfil Líder, o do Líder. Nenhum esconde o campo, Apenas ver aparece desabilitado no modal. Sem campo visível o bloco some; sem campo editável o lápis some.
- O lápis abre o modal da seção (`Modal` do DS, 960 px, duas colunas como na produção, Cancelar e Salvar à direita). Obrigatório vazio mostra "Campo obrigatório." e não salva.
- O controle de cada tipo vive em `shared/custom-fields/CustomFieldControl.tsx` e é o mesmo da prévia do Setup (`Input`, `Textarea`, `Select`, `MultiselectField`).
- O passo do onboarding começa das respostas já gravadas e grava nelas ao continuar.

## Regras herdadas da produção

| Regra | Produção | Protótipo |
|---|---|---|
| Nome duplicado | `LOWER(description)` por cliente | igual |
| Ordem padrão | `description ASC` | igual; terceiro clique no cabeçalho volta pra A a Z |
| Busca | `description LIKE %termo%` | igual, filtrando enquanto digita |
| Por página | 10 (vuetable) | 10 fixo, sem seletor |
| Exclusão | confirmação, apaga os valores do campo em todos os perfis | igual |

## O que não existe na produção

- Lista de opções, descrição de ajuda e obrigatório. A lista pode reaproveitar o
  tipo `select` (id 12), que já aceita `json_options` no create mas está
  `disabled = 1`. Precisa também do tratamento no perfil e no Filtro Smart.
- Acesso por perfil é só leitura combinada das quatro colunas atuais.
- Defaults de criação: `available_in_filter` nasce `false` (migration de
  10/03/2026); os outros quatro não estão no repo da API · assumido sem bloqueio
  e visível para todos.
- As contagens de resposta do seed são inventadas.

## Pendências

- Renomear ou remover uma opção de lista que já tem respostas: sem decisão.
- `.sml-ui-pending/2026-10-21-popover-initial-focus.md`: o Popover do DS rouba o
  foco do campo de texto (achado na réplica, que saiu).
