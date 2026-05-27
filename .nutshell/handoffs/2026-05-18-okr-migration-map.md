---
title: OKR Migration Map · Fase 0
author: Heverton Andrade + Claude (Design Chief)
date: 2026-05-18
status: ready-for-review
related:
  - 2026-05-02-modal-avatar.md
  - ../modules/inicio.md
  - ../patterns/modal.md
  - ../patterns/segmented-control.md
  - ../patterns/charts.md
  - ../conventions/contexts.md
  - ../references/figma-ds-4.md
project-source: /Users/hevertonmac/Projetos/Smartleader/OKR - Jornada Completa DS
project-source-version: V4 (canônico · descarta V1/V2/V3 e VersionContext)
project-target-branch: feat/metas-okrs-port
---

# OKR Migration Map · Fase 0

Mapa exaustivo da lógica V4 do projeto fonte (Lovable + vibe coding) que será portada para o Nutshell. Documento de referência da Fase 0 do plano de 5 fases. **Sem código ainda · só inventário.**

Heverton revisa antes de qualquer scaffold (Fase 1).

---

## Sumário

1. [Inventário de telas](#1--inventário-de-telas)
2. [Regras de domínio](#2--regras-de-domínio)
3. [Operações CRUD do Context](#3--operações-crud-do-context)
4. [Fluxos completos](#4--fluxos-completos)
5. [Specs dos modais e formulários](#5--specs-dos-modais-e-formulários)
6. [Specs do dashboard (Overview)](#6--specs-do-dashboard-overview)
7. [Specs da árvore hierárquica (KR/OKR/Ciclo)](#7--specs-da-árvore-hierárquica-krokrciclo)
8. [Lógica dos 7 tipos de relatório](#8--lógica-dos-7-tipos-de-relatório)
9. [Lógica de notificações (Configurações)](#9--lógica-de-notificações-configurações)
10. [Mapa de componentes Nutshell · gaps de DS](#10--mapa-de-componentes-nutshell--gaps-de-ds)
11. [Tradução de cores hardcoded para tokens](#11--tradução-de-cores-hardcoded-para-tokens)
12. [Pontos de atenção · mocks, simplificações, decisões pendentes](#12--pontos-de-atenção--mocks-simplificações-decisões-pendentes)
13. [Decisões pendentes para Heverton](#13--decisões-pendentes-para-heverton)

---

## 1 · Inventário de telas

A migração porta **só a aba `OKRs`** do "Módulo de Metas". As outras duas top-tabs (`Metas` e `Plano de metas`) já existem como `EmptyState` no fonte e continuam vazias por enquanto.

### Estrutura de navegação

```
Módulo de Metas (ModuleHeader · top-tabs)
├── Metas                         → EmptyState
├── Plano de metas                → EmptyState
└── OKRs                          → SegmentedControl (inner-tabs)
    ├── Overview                  → HomeTabV4 · dashboard
    ├── KR/OKR/Ciclo              → KROKRCicloTabV4 · CRUD hierárquico
    ├── Relatórios                → RelatoriosTabV4 · lista de relatórios
    └── Configurações             → ConfiguracoesTabV4 · notificações
```

### Conexão com a nav do Nutshell

A nav já tem dois caminhos pra Metas (admin / leader / collaborator):

- **Item `metas`** com filhos: `metas-lista`, `metas-pendencias`, `metas-ciclos` (só admin/leader)
- **Subitem `okrs`** (só admin/leader · não existe pra collaborator)

Subitem `okrs` deve abrir o módulo Metas já com top-tab `OKRs` selecionada. Itens `metas-lista`, `metas-pendencias`, `metas-ciclos` ficam apontando pra top-tab `Metas` (EmptyState placeholder · será preenchida em fase posterior).

---

## 2 · Regras de domínio

### Tipos

```ts
type CycleStatus  = 'active' | 'closed';
type KRType       = 'growth' | 'reduction';
type UpdateStatus = 'updated' | 'pending' | 'late';

type OwnerType    = 'organization' | 'team';
```

### Cálculo de progresso (`calculateKRProgress`)

```
Growth:    progress = min(100, round((current / target) * 100))
           se target === 0 → progress = 0

Redução:   denom = initial − target
           progress = min(100, max(0, round(((initial − current) / denom) * 100)))
           se denom === 0 → progress = 100
```

Resultado clamped em `[0, 100]`.

### Cálculo de progresso de OKR (`calculateOKRProgress`)

Média simples dos KRs ativos **sem `parentKrId`** (KRs raiz). Sub-KRs são ignorados na média do OKR pai.

```
okrProgress = round(sum(progress dos KRs raiz ativos) / count)
```

Sub-KRs aparecem só como detalhamento visual do KR pai.

### Status de atualização (`getKRUpdateStatus`)

Baseado em `lastCheckinDate` do KR:

| Dias desde o último check-in | Status |
|---|---|
| Nenhum check-in registrado | `pending` |
| ≤ 7 dias | `updated` |
| 8 a 14 dias | `late` |
| > 14 dias | `pending` |

### Hierarquia

Existem dois eixos de hierarquia:

**1 · OKR → OKR (alinhamento organizacional):**
- `OKR.parentOkrId` aponta para um OKR de organização (`ownerType: 'organization'`)
- Só OKRs de time (`ownerType: 'team'`) podem ter pai
- Um OKR de time **sempre** referencia um OKR organizacional

**2 · KR → KR (decomposição operacional):**
- `KeyResult.parentKrId` aponta para outro KR no mesmo OKR
- Sub-KRs podem ter `restricted: true` (visibilidade limitada · explicado adiante)
- Sub-KRs **não entram na média do OKR pai**

### Agregação por time (Overview)

`teamStats` agrupa OKRs por `owner` (string · nome da pessoa ou time). Para cada time:

```
percent = round((KRs raiz com status === 'updated' / total de KRs raiz) * 100)
```

A barra usa cor por threshold:
- ≥ 70% → verde (`bg-status-updated`)
- 40% a 69% → amarelo (`bg-status-pending`)
- < 40% → vermelho (`bg-status-late`)

### Visibilidade restrita (KRs)

Apenas o `responsible` do KR e seus gestores podem ver KRs com `restricted: true`. **Política não está implementada no fonte** · só existe a flag e um badge "Restrito" visual. A regra de fato precisa ser definida na Fase 2 ou 3.

### Limites operacionais

- **Máximo 2 ciclos ativos simultaneamente** (`canCreateCycle = activeCycles.length < 2`). Botão "Criar ciclo" desabilita ao atingir o limite.
- **Ciclo encerrado bloqueia edição**: overlay grayscale + opacity, clique abre modal "Esse ciclo está encerrado · Reabrir?".

### Setores hardcoded

Lista fixa usada nos selects de Setor/Área:

```
Marketing · Financeiro · Comercial · Operações · Recursos Humanos
Tecnologia · Produto · Atendimento · Outro
```

(Em KRs aparece `RH` em vez de `Recursos Humanos` · inconsistência do fonte a normalizar na migração.)

### Unidades de medida hardcoded

```
% · R$ · U$ · UN (Unidade) · Kg
```

Outras unidades como `dias`, `horas`, `bugs` aparecem nos mocks mas não estão no select · inconsistência a tratar.

---

## 3 · Operações CRUD do Context

12 operações que devem ser portadas para `MetasContext` / `MetasProvider` / `useMetas`. Lembrando: split obrigatório (`MetasContext.ts` sem JSX + `MetasProvider.tsx` só componente + `useMetas.ts`).

### Ciclos

| Operação | Assinatura | Efeito |
|---|---|---|
| `addCycle` | `(data: Omit<Cycle, 'id' \| 'createdAt'>) => void` | Cria ciclo e seta como ativo |
| `closeCycle` | `(id: string) => void` | Muda `status` para `'closed'` |
| `reopenCycle` | `(id: string) => void` | Muda `status` para `'active'` |
| `setActiveCycleId` | `(id: string) => void` | Troca o ciclo visível na UI |

### OKRs

| Operação | Assinatura | Efeito |
|---|---|---|
| `addOKR` | `(data) => string` | Cria OKR com `active: true` · retorna o ID |
| `updateOKR` | `(id, partial) => void` | Patch parcial |
| `deleteOKR` | `(id) => void` | Remove OKR **e cascateia** removendo todos os KRs do OKR |
| `deactivateOKR` | `(id) => void` | Soft-delete · `active: false` (OKR some da lista mas KRs permanecem) |

### KRs

| Operação | Assinatura | Efeito |
|---|---|---|
| `addKR` | `(data) => void` | Cria KR · `currentValue` começa igual a `initialValue` · `active: true` |
| `updateKR` | `(id, partial) => void` | Patch parcial |
| `deleteKR` | `(id) => void` | Remove KR **e cascateia**: remove sub-KRs (`parentKrId === id`) + check-ins do KR |

### CheckIns

| Operação | Assinatura | Efeito |
|---|---|---|
| `addCheckIn` | `(data) => void` | Cria check-in + atualiza no KR alvo: `currentValue = data.value`, `lastCheckinDate = now` |

### Efeitos colaterais a documentar

- `addCycle` muda `activeCycleId` para o novo ciclo · efeito desejado ou bug? **Decisão pendente** (ver §13).
- `deleteOKR` cascade é destrutivo · não tem undo. UI deveria pedir confirmação · fonte não pede.
- `addCheckIn` recalcula `currentValue` sempre · check-ins fora de ordem (data passada) sobrescrevem o atual. **Decisão pendente** (ver §13).

---

## 4 · Fluxos completos

### F1 · Criar ciclo

1. Botão "Criar ciclo" no header da árvore (KR/OKR/Ciclo) abre modal
2. Campos: Nome*, Início*, Término*, Descrição (opcional)
3. Validação inline: salvar desabilitado enquanto faltar Nome ou datas
4. Submit: `addCycle({ name, description, startDate, endDate, status: 'active' })`
5. Novo ciclo vira o ativo automaticamente

**Estado bloqueado**: se já existem 2 ciclos ativos, botão "Criar ciclo" fica `disabled`.

### F2 · Encerrar ciclo

1. Botão "Encerrar ciclo" no header (vermelho · variant outline destructive)
2. Abre dialog confirmação com texto: "Após encerrar o ciclo {nome}, ele ficará bloqueado para novas edições. Você poderá reabri-lo a qualquer momento."
3. Cancelar / Encerrar ciclo (vermelho)
4. Submit: `closeCycle(activeCycle.id)`
5. Após encerrar, conteúdo da árvore ganha overlay grayscale + opacity + cursor-not-allowed
6. Topo da página mostra banner cinza: "Esse ciclo está encerrado" + botão "Reabrir"

### F3 · Reabrir ciclo

Dois caminhos:
- **A**: banner cinza no topo da tela com botão "Reabrir" → `reopenCycle(activeCycle.id)`
- **B**: clicar em qualquer área desabilitada do conteúdo abre modal "Esse ciclo está encerrado · Para fazer alterações em {nome}, reabra o ciclo." com botões Cancelar / Reabrir

### F4 · Criar OKR (organização)

1. Botão "Criar OKR" (azul) no toolbar
2. Modal abre com defaults: type = `organization`, responsible = "" (limpo)
3. Campos:
   - Nome*
   - Responsável* (placeholder: "Líder/gestor que receberá notificações de KRs não atualizados")
   - Radio: Organização / Time
   - Setor / Área (**desabilitado** se Organização · habilita se Time)
   - OKR pai (só se Time · select com OKRs organizacionais do ciclo atual · obrigatório)
   - Descrição (opcional)
4. Ao selecionar "Organização" no radio: `setOkrResponsible('Organização')` automático
5. Validação: salvar desabilitado até preencher Nome + Responsável (+ OKR pai se Time)
6. Submit: `addOKR({ cycleId, title, description, owner, ownerType, responsible, sector, parentOkrId? })`
7. **Pós-criação**: o OKR criado é automaticamente expandido na árvore (`selectedOkrIds.add(newId)`) para o usuário poder criar KRs sem mudar de contexto

### F5 · Criar OKR de time (inline)

Atalho que vive **dentro** do card de um OKR organizacional expandido:

1. Botão "Criar OKR de Time" (`+`) abre form inline (não modal)
2. Form com fundo azul claro (`#F8FAFF`) borda azul (`#2570EA`) dentro do card pai
3. Campos: Nome*, Responsável*, Setor / Área, Descrição (opcional)
4. `parentOkrId` é preenchido automaticamente com o OKR onde foi clicado
5. Submit: `addOKR(..., ownerType: 'team', parentOkrId: ...)`
6. Form fecha, novo OKR aparece como filho, expandido automaticamente

### F6 · Criar KR

Dois caminhos:

**A · Inline (preferencial · dentro do card OKR)**: botão "Criar Key Result" dentro do card OKR expandido, abre form inline.

**B · Modal (via menu de ações do OKR)**: dropdown 3-dots no OKR → "Criar KR" → abre modal standalone.

Em ambos, os campos são os mesmos:
- Nome*
- Responsável*
- Setor / Área (select com 9 opções fixas)
- **Definição de métrica** (subseção visual): Valor inicial, Valor final*
- Unidade de medida (select: %, R$, U$, UN, Kg)
- Tipo* (Crescimento / Redução)
- Descrição (opcional)
- **Bloco colapsável "Criar KR filho"** com campos do KR filho embutidos (cria pai e filho juntos)

Validação: salvar desabilitado até preencher Nome + Responsável + Valor final.

Submit: `addKR({ okrId, title, responsible, targetValue, initialValue, type, unit, sector, parentKrId? })`. Inicial vazio → 0.

### F7 · Criar KR filho

Dois caminhos:

**A · Inline (preferencial · dentro do KR raiz expandido)**: botão "Criar Key Result Filho" dentro do KR raiz expandido.

**B · Modal (via menu de ações do KR raiz)**: dropdown 3-dots no KR raiz → "Criar KR filho" → abre modal standalone.

Em ambos:
- Nome*
- Responsável*
- Valor inicial, Valor final*
- Unidade de medida, Tipo (Crescimento / Redução)
- Descrição (opcional)
- **Checkbox "Visibilidade restrita"** com texto: "Apenas o responsável e gestores podem visualizar"

Submit: `addKR({ ..., parentKrId, restricted })`.

### F8 · Editar OKR / KR / KR filho

Acessíveis via dropdown 3-dots da linha. Os mesmos modais de criação são reutilizados, com os campos pré-preenchidos. O state `editingOkrId` / `editingKrId` / `editingChildKrId` controla modo.

Submit: `updateOKR(id, partial)` / `updateKR(id, partial)`.

### F9 · Encerrar OKR · soft-delete

Dropdown 3-dots no OKR → "Encerrar OKR" → `deactivateOKR(id)` → `active: false`. OKR some da árvore mas não cascateia.

### F10 · Encerrar KR · soft-delete

Dropdown 3-dots no KR → "Encerrar KR" → `updateKR(id, { active: false })`.

### F11 · Excluir OKR · destrutivo

Dropdown 3-dots no OKR → "Excluir" (vermelho) → `deleteOKR(id)`. **Sem confirmação no fonte.** Cascateia removendo todos os KRs do OKR.

⚠️ Migração deve adicionar confirmação (ver §13).

### F12 · Excluir KR · destrutivo

Dropdown 3-dots no KR → "Excluir" (vermelho) → `deleteKR(id)`. **Sem confirmação no fonte.** Cascateia removendo sub-KRs e check-ins.

### F13 · Check-in inline (KR/OKR/Ciclo)

1. Expandir KR raiz ou sub-KR (clique na linha)
2. No painel expandido aparece bloco "Check-in" (Card)
3. Clicar no botão "Check-in" abre formulário inline:
   - Novo valor* (Input numérico · placeholder: "Atual: {currentValue} {unit}")
   - Comentário (opcional · Textarea · placeholder: "O que mudou desde o último check-in?")
4. Cancelar / Salvar Check-in (Salvar desabilitado sem valor)
5. Submit: `addCheckIn({ krId, value, previousValue: kr.currentValue, responsible: kr.responsible, comment })`
6. Após salvar: form some, valor atualiza, `currentValue` muda, `lastCheckinDate = now`
7. Histórico aparece colapsável "Ver histórico (N)" mostrando até 5 mais recentes em formato:
   `{data} | {comentário} | {previousValue → value}`

### F14 · Check-in via Overview

Lista "KRs sem atualização" no Overview tem botão "Check-in" por linha. Abre modal (não inline) com mesmos campos. Após salvar, KR sai da lista de pendentes (ou continua, se valor não mudou status).

### F15 · Detalhe de KR via Overview

Lista "KRs sem atualização" tem ícone `⋮` na linha. Clicar abre modal "Detalhe" com:
- OKR pai (owner + título)
- Descrição do OKR (textarea readonly)
- KR (tipo + título)
- Responsável
- Progresso (barra + percent)
- Valor atual / Objetivo (cards grandes)
- Botões: Voltar · Check-in (abre modal de check-in)

### F16 · Detalhe de responsável via Overview

Lista "Responsáveis por KRs sem atualização" tem botão "Detalhe" por linha. Abre modal "KRs pendentes · {nome}" com lista dos KRs pendentes daquele responsável, cada um com botão "Check-in" que abre o modal de check-in.

### F17 · Busca + filtros (KR/OKR/Ciclo)

- **Input de busca** filtra OKRs e KRs por título ou responsável (case-insensitive)
- Quando há busca ativa: árvore expande automaticamente apenas os matches + ancestrais (não descendentes)
- **Toggle "Meus OKRs"**: filtra OKRs onde `responsible || owner === 'Você'` (constante hardcoded · usar ProfileContext do Nutshell)
- **Botão "Smartfilter"** existe mas não tem comportamento implementado

### F18 · Trocar ciclo ativo

Select "Ciclo: {nome}" no header da árvore. Mostra só ciclos ativos. `onValueChange = setActiveCycleId`.

---

## 5 · Specs dos modais e formulários

Total de **9 modais e formulários inline** a portar:

### M1 · Criar/Editar Ciclo (modal)

- Título: `Criar Ciclo`
- Campos: Nome, Início (date), Término (date), Descrição (opcional)
- Submit: Salvar (azul · desabilitado sem Nome+datas) | Cancelar: Voltar
- Largura: padrão DialogContent
- Estados de erro: validação inline (não exibe mensagem · só desabilita botão)

### M2 · Criar/Editar OKR (modal · max-h 80vh scroll)

- Título: `Criar OKR` / `Editar OKR`
- Campos:
  - Nome
  - Responsável (placeholder específico)
  - Radio: Organização / Time
  - Setor / Área (desabilitado se Organização · 9 opções)
  - OKR pai (só se Time · select com orgOKRs · obrigatório)
  - Descrição (opcional)
- Submit: Salvar (desabilitado conforme regras) | Voltar

### M3 · Standalone KR creation (modal · max-h 80vh scroll)

- Título: `KR` (ou `Editar KR`)
- Mesmos campos do form inline KR
- Bloco colapsável "Criar KR filho" interno

### M4 · Standalone child KR creation (modal)

- Título: `Criar KR filho` / `Editar KR filho`
- Mesmos campos do form inline KR Filho + checkbox "Visibilidade restrita"

### M5 · Inline KR creation (form embutido)

- Aparece dentro do card OKR expandido
- Visual: borda `#2570EA`, fundo `#F8FAFF`, padding 16, gap 16
- Header: ícone `KeyRound` azul + título "Novo Key Result"
- Campos idênticos ao M3, sem ser modal

### M6 · Inline child KR creation (form embutido)

- Aparece dentro do KR raiz expandido, com `pl-24` (indent maior)
- Visual idêntico ao M5
- Header: ícone `KeyRound` roxo `#7A5AF8` + título "Novo Key Result Filho"

### M7 · Inline team OKR creation (form embutido)

- Aparece dentro do card OKR organizacional, na subsection "OKRs do Time"
- Visual: borda `#2570EA`, fundo `#F8FAFF`
- Header: ícone `Target` roxo `#7A5AF8` + título "Novo OKR de Time"
- Campos: Nome, Responsável, Setor, Descrição

### M8 · Inline check-in (form embutido)

- Aparece dentro do KR expandido
- Visual: borda `#2570EA`, fundo `#F8FAFF`
- Campos: Novo valor (com placeholder mostrando atual), Comentário (opcional)
- Botões: Cancelar · Salvar Check-in

### M9 · Modal check-in (do Overview)

- Título: `Check-in`
- Mostra KR (com tipo) + Responsável + barra de progresso + Valor atual
- Campos: Valor*, Descrição (opcional)
- Submit: Salvar (desabilitado sem valor) | Voltar

### M10 · Modal detalhe de KR (do Overview)

- Título: `Detalhe`
- Read-only com info do OKR pai + KR + valores
- Botões: Voltar · Check-in (passa pro M9)

### M11 · Modal detalhe de responsável (do Overview)

- Título: `KRs pendentes · {nome}`
- Mostra subtítulo: `{team} · {N} KRs sem atualização`
- Lista cards com cada KR pendente + ProgressBar + botão Check-in
- Largura: `max-w-xl`

### M12 · Confirmar encerrar ciclo

- Título: `Encerrar ciclo?`
- Texto: "Após encerrar o ciclo {nome}, ele ficará bloqueado para novas edições. Você poderá reabri-lo a qualquer momento."
- Botões: Cancelar · Encerrar ciclo (vermelho `#D92D20`)
- Largura: `max-w-md`

### M13 · Esse ciclo está encerrado (bloqueio)

- Título: `Esse ciclo está encerrado`
- Texto: "Para fazer alterações em {nome}, reabra o ciclo. Você pode encerrá-lo novamente depois."
- Botões: Cancelar · Reabrir (azul)
- Largura: `max-w-md`

### M14 · Excluir relatório (Relatórios)

- Título: `Excluir relatório?`
- Texto dinâmico (1 ou N relatórios):
  - 1: "Você está prestes a excluir o relatório **{nome}**. Ao prosseguir com a exclusão, todas as informações deste relatório serão perdidas, deseja continuar?"
  - N: "Você está prestes a excluir **{N} relatórios**. Ao prosseguir com a exclusão, todas as informações destes relatórios serão perdidas, deseja continuar?"
- Botões: Cancelar · Excluir relatório (vermelho)

---

## 6 · Specs do dashboard (Overview)

Layout em 3 seções verticais.

### Seção 1 · Top grid (3 colunas)

**Card "Saúde do Ciclo" (col-span-2 · burn-up chart):**
- Título: "Saúde do Ciclo" · subtítulo: "Média de OKRs organizacionais"
- Pill no canto direito: nome do ciclo ativo
- Chart: 2 séries
  - **Referência** (linha azul `#3B82F6` · tracejada implicitamente · valor `(weekNum / totalWeeks) * 100`)
  - **Realizado** (linha verde `#22C55E` · dots `r: 3` · `connectNulls: false`)
- Eixo X: `S0` a `S{N}` onde N = `ceil((endDate - startDate) / 7 dias)`
- Eixo Y: `[0, 100]` com unidade `%`
- Tooltip: `{value}%`

⚠️ **Dados fake**: a série "Realizado" usa um mapping hardcoded `{ 1: 20, 2: 25, 3: 26, 4: 29, 5: 33, 6: 40, 7: 55 }` no source. **Não é derivado de check-ins reais.** Ver §13.

**Card "Status de Atualização por Time" (1 coluna):**
- Título com pill colorido amarelo · subtítulo "% de KRs atualizados"
- Para cada time agrupado por `owner`:
  - Label = nome do time
  - Barra (height 2.5px · `bg-muted` background) com fill proporcional ao percent
  - Cor da fill por threshold: verde ≥ 70 · amarelo 40-69 · vermelho < 40
  - Label numérico à direita (tabular-nums · `{percent} %`)

### Seção 2 · KRs sem atualização

- Cabeçalho: "KRs sem atualização" + botão "Filtro Smart" (sem comportamento)
- Lista de cards (1 por KR pendente):
  - Título do KR (truncate)
  - Pill amarelo com `AlertTriangle` + `{N} dias sem atualização`
  - Subtítulo: `{responsável} - {owner do OKR}`
  - Barra de progresso (width 144px)
  - Valor: `{currentValue}/{targetValue}{unit}` (tabular-nums)
  - Botão "Check-in" + ícone `⋮` (detalhe)
- Estado vazio: "Todos os KRs estão atualizados 🎉"

### Seção 3 · Responsáveis por KRs sem atualização

- Aparece **só se** há pendentes
- Cabeçalho: pill amarelo + "Responsáveis por KRs sem atualização"
- Agrupado por `${responsável}-${owner}`:
  - Acumula `days` (máx dos KRs) e `count`
  - Ordenado por `count` desc, depois `days` desc
- Lista de cards:
  - Nome + time (subtítulo)
  - Pill `AlertTriangle` + dias
  - Contagem `{N} KR{s}` (tabular-nums)
  - Botão "Detalhe" → modal M11

---

## 7 · Specs da árvore hierárquica (KR/OKR/Ciclo)

### Header (sticky · ciclo bar)

- `CycleProgressRing` (SVG 56x56 · stroke `#E9EAEB` background + `#2570EA` foreground · `strokeLinecap: round` · transition de stroke-dashoffset)
  - Mostra a média de `calculateOKRProgress` de todos os OKRs ativos do ciclo
- Select "Ciclo: {nome}" (só ciclos ativos)
- Botão "Criar ciclo" (`+`) · desabilita se 2 ciclos ativos
- Botão "Encerrar ciclo" (`Flag` · variant outline com vermelho `#FDA29B` border)

### Toolbar de filtros

- Input de busca com ícone Search · placeholder "Pesquisar OKR ou KR..."
- Botão "Smartfilter" (`SlidersHorizontal` · sem comportamento)
- Switch "Meus OKRs"
- Botão "Criar OKR" (azul `#2570EA`)

### Seção OKRs DA ORGANIZAÇÃO

- Pill informativo: `Globe` + "OKRs DA ORGANIZAÇÃO" + contagem (azul claro `#EFF4FF` / `#175CD3`)
- Vertical stack de cards de OKR organizacional (`renderOkrCard`)

### Card de OKR (organização)

**Coluna 4-grid:** `[1fr_100px_260px_40px]`
- Coluna 1: Chevron rotation `0deg` → `90deg` ao expandir · ícone `Target` azul em quadrado `#EFF4FF` · título + meta `{N} OKRs • {N} KRs`
- Coluna 2: `PersonAvatar` do responsável (com tooltip "Responsável: {nome}")
- Coluna 3: `MiniProgress` com label `{percent}%`
- Coluna 4: Dropdown 3-dots → `Editar` · `Criar KR` · `Encerrar OKR` · `Excluir` (vermelho)

**Estado expandido:**
- Background mantido em `#F5F8FF` no header do card
- Subseção "Descrição" (se houver) em `#FAFAFA`
- `SubsectionHeader` "KRs" com count + linha por KR (`renderKrRow`)
- Botão inline "Criar Key Result"
- `SubsectionHeader` "OKRs do Time" com count
- Cards de OKR de Time aninhados (`renderOkrCard(team, nested=true)`)
- Botão inline "Criar OKR de Time"

### Card de OKR (time · aninhado)

Idêntico ao card de OKR organizacional, mas:
- Ícone `Target` roxo `#7A5AF8` em quadrado `#F4F3FF`
- Sem subseção "OKRs do Time" (times não criam sub-times)
- Indent maior nos KRs (`pl-16` em vez de `pl-12`)

### Linha de KR raiz

**Coluna 4-grid:** `[1fr_100px_260px_40px]`, `pl-12` (ou `pl-16` em OKR de time)
- Coluna 1: Chevron + ícone `KeyRound` azul `#2570EA` + título + meta "N KR Filho(s)"
- Coluna 2: `KrAvatarsWithTooltips` · stack de 2 avatares (Responsável + Gestor)
  - **Gestor** = `parentKr.responsible` se KR é filho, senão `okr.responsible ?? okr.owner`
- Coluna 3: `MiniProgress`
  - Label: se tem filhos, `{percent}%`; senão `{formatCompact(current)} / {formatCompact(target)}` (com unidade `%` formatada como "X/Y%")
- Coluna 4: Dropdown → `Editar` · `Criar KR filho` · `Encerrar KR` · `Excluir`

### Linha de KR filho

Idêntico mas com `pl-24` (indent maior), ícone `KeyRound` roxo `#7A5AF8`, badge "Restrito" (`EyeOff` + amber `#F59E0B`) se `restricted: true`.

### Painel expandido de KR

Card `#FAFAFA` border `#E9EAEB`:
- `OwnershipBlock`: Responsável + Gestor
- Botão "Check-in" (se não está em modo check-in)
- `StatusBlock`: progress + valores + unidade
- Linha "Tipo: Crescimento/Redução"

Abaixo (condicional):
- Form de check-in inline (M8) se ativo
- Collapsible "Ver histórico (N)" com até 5 check-ins mais recentes

### Estado bloqueado (ciclo encerrado)

- Wrapper recebe `pointer-events-none select-none grayscale opacity-70`
- Overlay `<button>` absolute inset-0 com `cursor-not-allowed` que abre M13

### Helper visual · format de valor

```ts
formatKrValue(current, target, unit?):
  se unit === '%' → '{round(current)}/{round(target)}%'
  senão           → '{formatCompact(current)} / {formatCompact(target)}'

formatCompact(n):
  abs(n) ≥ 1.000.000 → 'XM' (1 casa decimal se não-inteiro)
  abs(n) ≥ 1.000     → 'XK'
  senão              → toString
```

---

## 8 · Lógica dos 7 tipos de relatório

A tela Relatórios tem dois níveis:

**Nível 1 · Lista de tipos.** Mostra 7 botões grandes (cards-list) com `Target` icon e label. Clicar entra no nível 2.

**Nível 2 · Lista de relatórios desse tipo.** Tabela com toolbar (busca, filtros, colunas, download), seleção múltipla, ações em lote, paginação.

### Os 7 tipos de relatório

```
1 · Resumo dos OKRs
2 · Progresso de Colaboradores em OKRs
3 · Check-ins de OKRs
4 · Relatório Completo de OKRs
5 · Resumo de Ciclos
6 · Progresso por Equipe/Diretoria
7 · Engajamento em OKRs
```

⚠️ **No fonte, a lógica de geração de cada relatório não está implementada.** Os 7 tipos compartilham uma tabela mock (`ALL_REPORTS`) com 10 linhas fake. A semântica dos relatórios precisa ser definida em Fase 3.

### Estrutura da tabela mock (mesmo para todos os 7 tipos)

Colunas:
- Checkbox seleção
- Relatórios (nome)
- Período (string · ex: "Últimos 30 dias", "02/12/2025 - 12/12/2025")
- Agrupado por: `Ciclo | Objetivo | KR | Responsável | Time | Diretoria`
- Criado por: nome de pessoa OU "Pré-definido" (com tooltip explicativo)
- Última atualização (date string)
- Ações: Download · Editar

### Comportamento da tabela

**Seleção:**
- Checkbox no header com 3 estados: checked / indeterminate / unchecked
- Click "Selecionar todos" alterna entre tudo selecionado / nada
- Click na linha individual alterna seleção dessa linha

**Toolbar de seleção** (aparece quando `selectedCount > 0`):
- "{N} selecionado{s}"
- Botão "Excluir" (`Trash2` vermelho · desabilitado se todos os selecionados são pré-definidos · tooltip "Você selecionou um relatório pré-definido que não pode ser excluído.")
- Botão "Adicionar ao painel" (`CirclePlus` azul)

**Toolbar geral:**
- Input de busca (filtra por `name` case-insensitive)
- Botão "Colunas" (sem comportamento)
- Botão de opções (`SlidersHorizontal` · sem comportamento)
- Botão "Baixar Relatório" (sem comportamento)

**Paginação:**
- `TOTAL_PAGES = 10` (hardcoded · sem lógica real)
- Algoritmo: mostra páginas 1, 2, 3, atual-1, atual, atual+1, ult-2, ult-1, ult · resto vira `…`
- Botões "Previous" · "Next" com disabled em bordas

### Toasts de sucesso

Após excluir: "Relatório excluído com sucesso!" (1) / "{N} relatórios excluídos com sucesso!" (N)
Após adicionar ao painel: "Relatório adicionado ao painel!" / "{N} relatórios adicionados ao painel!"

Visual do toast no fonte usa hex específicos (`#ECFDF3` bg, `#ABEFC6` border, `#067647` text · sombra `0_8px_24px_rgba(16,24,40,0.12)`). No Nutshell isso vira o padrão de toast do `@smartleader/ui` (a confirmar disponibilidade · ver §10).

### Confirmação de delete

Modal M14. Texto dinâmico para 1 vs N (já especificado em §5).

### Diferença entre pré-definidos e custom

- Pré-definidos: `isPredefined: true`, `createdBy: 'Pré-definido'`
- Mostra inline o badge "Pré-definido" com tooltip `HelpCircle`: "Relatórios pré-definidos pelo sistema não podem ser excluídos. Eles servem como modelo base para que você possa criar outros relatórios. Apenas relatórios que você criar poderão ser excluídos."
- Botão excluir fica desabilitado se TODOS os selecionados forem pré-definidos
- Filtro de delete remove pré-definidos antes de mostrar modal

---

## 9 · Lógica de notificações (Configurações)

### Master toggle

- Switch "Ativar notificações do módulo de OKR"
- Quando off: ambas as seções (Colaborador e Líder) ficam `opacity-50 pointer-events-none aria-disabled`
- Texto auxiliar: "Quando desativado, nenhuma notificação de OKR será enviada a colaboradores ou líderes, independentemente da frequência configurada."

### Frequências disponíveis

4 opções (radio · não combinatório):

| Value | Label | Hint colaborador | Hint líder |
|---|---|---|---|
| `semanal` | Semanalmente | "O colaborador receberá 1 lembrete por semana." | "O líder receberá 1 lembrete por semana + 1 dia." |
| `quinzenal` | Quinzenalmente | "O colaborador receberá 1 lembrete a cada 2 semanas." | "O líder receberá 1 lembrete a cada 2 semanas + 2 dias." |
| `mensal` | Mensalmente | "O colaborador receberá 1 lembrete por mês." | "O líder receberá 1 lembrete por mês + 3 dias." |
| `desabilitado` | Desabilitar notificações para esse perfil | "O colaborador não receberá nenhuma notificação de check-in." | "O líder não receberá nenhuma notificação sobre check-ins dos liderados." |

### Seção Colaborador

- Ícone `User` + título
- Texto: "Frequência com que o colaborador será notificado para realizar o check-in."
- 4 RadioGroupItem com hint específico

### Seção Líder

- Ícone `Crown` + título
- Texto: "Frequência com que o líder será notificado sobre os liderados que não realizaram o check-in."
- 4 RadioGroupItem com hint específico
- **Defasagem:** o líder recebe a notificação alguns dias APÓS o lembrete do colaborador (1, 2, ou 3 dias dependendo da frequência) · pra dar margem antes de escalar

### Save

- Botão "Salvar configurações" (azul) · à direita
- Toast de sucesso: "Configurações salvas" + descrição com freq selecionadas (ou "Todas as notificações do módulo de OKR estão desativadas." se master off)

⚠️ **No fonte, o save só dispara toast.** Não persiste em backend (mock). Estado vive em useState local. Migração precisa decidir onde persistir (Context global do Nutshell? Backend? ProfileContext?) · ver §13.

---

## 10 · Mapa de componentes Nutshell · gaps de DS

Mapping dos componentes shadcn usados na V4 para equivalentes Nutshell. Itens marcados como **GAP** precisam ser construídos ou herdados do `@smartleader/ui` (verificar disponibilidade lendo `.nutshell/references/figma-ds-4.md`).

### Já existem no Nutshell ou em `@smartleader/ui`

| shadcn | Nutshell | Notas |
|---|---|---|
| `Button` | `Button` (`@smartleader/ui`) | Variants: default, outline, destructive, ghost |
| `Input` | `Input` (`@smartleader/ui`) | |
| `Textarea` | `Textarea` (`@smartleader/ui`) | |
| `Label` | `Label` (`@smartleader/ui`) | |
| `Checkbox` | `Checkbox` (`@smartleader/ui`) | Suporta `indeterminate` |
| `Switch` | `Toggle` (`@smartleader/ui`) | |
| `RadioGroup` + `RadioGroupItem` | `RadioGroup` (`@smartleader/ui`) | |
| `Avatar` | `Avatar` (`@smartleader/ui`) | Já tem fallback iniciais |
| `Dialog` | Modal pattern (`.nutshell/patterns/modal.md`) | Padrão Nutshell |
| `Tooltip` | `Tooltip` (`@smartleader/ui`) | |
| `LineChart` (Recharts) | `AreaChart` (`.nutshell/patterns/charts.md`) | Verificar se aceita 2 séries |
| `Sonner toast` | Toast do `@smartleader/ui` | A confirmar disponibilidade no DS 4.0 |
| Tabs (top-tabs) | `ModuleHeader` com prop `tabs` | Pattern Nutshell |
| SegmentedControl (inner-tabs) | `SegmentedControl` (`.nutshell/patterns/segmented-control.md`) | |
| `Sheet`, `Drawer`, etc | Não usados em V4 | Descartar |

### GAP · componentes que talvez não existam no DS 4.0

| Item | Onde aparece | Decisão sugerida |
|---|---|---|
| **`Select` / Dropdown** (não `DropdownMenu`) | Filtros, formulários | Usar `Dropdown` ou `Select` do `@smartleader/ui` · `.nutshell/references/figma-ds-4.md` lista Dropdowns como ⏳ P0 ainda pendente |
| **`DropdownMenu`** (menu de ações 3-dots) | Linhas de OKR/KR + bulk actions Relatórios | Confirmar componente em DS 4.0 · senão usar popover do Nutshell (`.nutshell/patterns/hover-popovers.md`) |
| **`Collapsible`** | "Ver histórico", "Criar KR filho" inline | Sem equivalente direto · construir CSS Module próprio com pattern de animação (`.nutshell/patterns/animations.md`) |
| **`Calendar` / date picker** | Modal de criar ciclo (input type="date") | V4 usa `<input type="date">` nativo · manter ou usar componente DS se disponível |
| **`CycleProgressRing`** (SVG anel) | Header KR/OKR/Ciclo | Custom · construir como componente novo do módulo |
| **`MiniProgress`** | Em toda lista de KR/OKR | Custom · construir como componente do módulo (pode usar `ProgressBar` do DS como base) |
| **`PersonAvatar`** | Lista, modais, tooltips | Usar `Avatar` do `@smartleader/ui` · já tem fallback |
| **`KrAvatarsWithTooltips`** (stack 2 avatares) | Lista de KR | Custom · combinar `Avatar` + `Tooltip` do DS |
| **Pagination** (botões custom) | Relatórios | Verificar `Pagination` no DS 4.0 · senão custom |
| **Toast estilizado verde** (success) | Após exclusão/adição | Confirmar variant de sucesso no `@smartleader/ui` |
| **Modal de confirmação destrutiva** | M12, M14 | Pattern já documentado em `.nutshell/patterns/modal.md` |
| **Banner "Esse ciclo está encerrado"** | Topo da tela | Custom · CSS Module próprio |
| **`SubsectionHeader`** (count + label) | Dentro de cards OKR | Custom · CSS Module próprio |
| **Pill `OKRs DA ORGANIZAÇÃO`** | Topo da árvore | Custom · variant de Badge se DS tiver, senão CSS Module |
| **Badge "Restrito"** (com `EyeOff`) | KR filho | Custom · Badge variant amarelo |
| **`ProgressBar`** (shadcn) | Cards de KR sem atualização (Overview) | Existe `ProgressBar` no `@smartleader/ui`? Confirmar |

### Componentes a definitivamente construir do zero (custom do módulo)

Pertencem a `src/modules/shared/metas/components/`:

- `CycleClosedBanner`
- `CycleProgressRing` (SVG)
- `MiniProgress` (barra horizontal pequena)
- `KrAvatarsWithTooltips`
- `SubsectionHeader`
- `OrgOkrPill` (pill informativo do topo)
- `CheckInModal`
- `KrDetailModal`
- `ResponsibleDetailModal`
- `OkrFormModal`
- `KrFormModal`
- `ChildKrFormModal`
- `CycleFormModal`
- `BurnUpChart` (wrapper sobre AreaChart)

---

## 11 · Tradução de cores hardcoded para tokens

V4 usa hex direto extensivamente. Tradução para tokens Nutshell (a confirmar com `.nutshell/design-system/tokens.md`):

### Border / divisores

| Hex | Uso no fonte | Token Nutshell sugerido |
|---|---|---|
| `#E9EAEB` | borda padrão, divisor sutil | `var(--sl-border-secondary)` ou `var(--sl-divider)` |
| `#D5D7DA` | borda no banner cinza | `var(--sl-border-primary)` |
| `#F5F5F5` | bg de seleção | `var(--sl-bg-tertiary)` |
| `#FAFAFA` | bg de subseção, alternâncias | `var(--sl-bg-secondary)` |

### Texto

| Hex | Uso | Token sugerido |
|---|---|---|
| `#181D27` | título primário | `var(--sl-text-primary)` |
| `#414651` | texto secundário | `var(--sl-text-secondary)` |
| `#717680` | texto terciário, muted | `var(--sl-text-tertiary)` |

### Primária / azul

| Hex | Uso | Token sugerido |
|---|---|---|
| `#2570EA` | botões, links, KR icon, foco | `var(--sl-brand-500)` ou `var(--sl-primary)` |
| `#175CD3` | link hover, pill texto | `var(--sl-brand-600)` |
| `#1849A9` | hover mais escuro | `var(--sl-brand-700)` |
| `#EFF4FF` | bg pill organização, ícone OKR org | `var(--sl-brand-50)` |
| `#F8FAFF` | bg inline form (criar KR/OKR) | `var(--sl-brand-25)` ou custom |
| `#F5F8FF` | bg expanded card | `var(--sl-brand-25)` |

### Roxo (sub-KR · OKR de time)

| Hex | Uso | Token sugerido |
|---|---|---|
| `#7A5AF8` | sub-KR icon, OKR time icon | `var(--sl-violet-500)` |
| `#F4F3FF` | bg ícone OKR time | `var(--sl-violet-50)` |

### Vermelho (destrutivo / alerta)

| Hex | Uso | Token sugerido |
|---|---|---|
| `#D92D20` | botão destructive | `var(--sl-error-600)` |
| `#B42318` | destructive hover | `var(--sl-error-700)` |
| `#FDA29B` | border destructive outline | `var(--sl-error-300)` |
| `#FEF3F2` | bg destructive hover | `var(--sl-error-50)` |

### Verde (sucesso)

| Hex | Uso | Token sugerido |
|---|---|---|
| `#22C55E` | linha "Realizado" no chart | `var(--sl-success-500)` |
| `#067647` | texto toast | `var(--sl-success-700)` |
| `#ECFDF3` | bg toast | `var(--sl-success-50)` |
| `#ABEFC6` | border toast | `var(--sl-success-200)` |

### Azul chart

| Hex | Uso | Token sugerido |
|---|---|---|
| `#3B82F6` | linha "Referência" no chart | `var(--sl-brand-500)` (mesma da primary?) |

### Amarelo / atenção (KRs late)

V4 usa classes Tailwind como `bg-amber-100`, `text-amber-700` para o badge "Restrito" e `bg-status-pending`, `bg-status-updated`, `bg-status-late` para barras de team status. Esses precisam mapear para tokens semânticos do Nutshell:

| Tailwind class | Semantic Nutshell sugerido |
|---|---|
| `bg-amber-100` / `text-amber-700` | `var(--sl-warning-100)` / `var(--sl-warning-700)` |
| `bg-status-updated` | `var(--sl-success-500)` |
| `bg-status-pending` | `var(--sl-warning-500)` |
| `bg-status-late` | `var(--sl-error-500)` |

### Tooltip dark

| Hex | Uso | Token sugerido |
|---|---|---|
| `#0C111D` | bg tooltip + border | `var(--sl-tooltip-bg)` ou custom |

**Importante:** todos os tokens listados são sugestões nominais. Confirmar nomes reais em `.nutshell/design-system/tokens.md` durante a Fase 1 antes de aplicar.

---

## 12 · Pontos de atenção · mocks, simplificações, decisões pendentes

### 12.1 · Burn-up chart usa dados mock estáticos

```ts
const weeklyProgress: Record<number, number> = { 1: 20, 2: 25, 3: 26, 4: 29, 5: 33, 6: 40, 7: 55 };
```

A série "Realizado" **não é derivada de check-ins reais**. É uma constante hardcoded só para demo visual. Na migração:

- **Opção A**: replicar mock (validar com Heverton se demo é o bastante)
- **Opção B**: derivar de `checkIns` filtrados por OKR organizacional do ciclo, agrupados por semana (média de `calculateOKRProgress` na data de cada check-in)
- **Opção C**: pular o gráfico na Fase 3 inicial e voltar quando tiver lógica real

Heverton decide (ver §13).

### 12.2 · Encerrar OKR vs Excluir OKR

Existem duas operações similares na UI:
- "Encerrar OKR" = `deactivateOKR` = soft-delete (`active: false`) · KRs continuam existindo
- "Excluir" = `deleteOKR` = hard-delete cascade · remove OKR + KRs

A diferença não está clara visualmente · ambos usam labels parecidos no dropdown. Migração deve:
- Manter os dois caminhos
- Adicionar confirmação destrutiva ao "Excluir" (ver §13)

### 12.3 · `currentValue` em add KR

Quando se cria um KR, `currentValue = initialValue`. Isso parece correto, mas significa que um KR de redução com `initial: 100, target: 50, current: 100` tem `progress: 0` inicial (queremos chegar de 100 a 50 e ainda estamos em 100).

### 12.4 · OKR de team aceita pai opcional?

Em `handleCreateOKR`, se `ownerType === 'team' && !okrParentId`, o submit fica desabilitado (botão `disabled`). Mas em `addOKR` o `parentOkrId` é opcional. Verificar se um OKR de time pode existir sem pai · provavelmente **não**, mas o tipo permite. Decidir na Fase 1.

### 12.5 · "Visibilidade restrita" não tem enforcement

A flag `restricted: true` em KR filho só mostra um badge "Restrito" amarelo. Não há regra de RBAC que esconda o KR de não-autorizados. Migração precisa decidir:

- **Opção A**: replicar o badge sem enforcement (placeholder visual)
- **Opção B**: implementar regra usando ProfileContext (`responsible === currentUser.name || isManagerOf(...)`)

### 12.6 · ProfileContext em vez de "Você"

V4 hardcoda `currentUser = 'Você'` na lógica do "Meus OKRs". No Nutshell deve vir do `ProfileContext` (perfil ativo do usuário).

### 12.7 · `getManagerForKr` lê de `lib/avatars`

Função utilitária do fonte que descobre o gestor de um KR (parentKr.responsible ou OKR.responsible/owner). Migração porta a lógica para `logic/managers.ts` ou similar.

### 12.8 · Avatar URLs vêm de `lib/avatars.ts`

Função `getAvatarUrl(name)` retorna URL de avatar mock por nome. No Nutshell deve usar avatares reais via `ProfileContext`/`LinkedAccountsContext` ou fallback de iniciais (`Avatar` do DS já faz).

### 12.9 · `check-ins` registra `previousValue`

Quando um check-in é criado, `previousValue` é salvo (`kr.currentValue` no momento). Isso permite construir o histórico exibido no painel expandido. Migração mantém esse campo.

### 12.10 · Histórico de check-ins limita a 5

`renderKrExpandedContent` mostra `.slice(0, 5)` mais recentes. Sem paginação ou "ver mais". Confirmar se 5 é o limite definitivo ou se queremos ver todos.

### 12.11 · Inconsistência de unidades (mocks vs select)

Mocks têm KRs com `unit: 'dias'`, `'horas'`, `'bugs'`, mas o select do form só oferece 5 opções (`%`, `R$`, `U$`, `UN`, `Kg`). Decidir:

- **A** · ampliar o select com mais unidades
- **B** · permitir Input livre de unidade
- **C** · manter restrito e ajustar mocks

### 12.12 · Setor `RH` vs `Recursos Humanos`

Em KR form aparece `RH`, em OKR form aparece `Recursos Humanos`. Normalizar.

### 12.13 · Modal vs inline · padrão de criação

V4 tem ambos os padrões. Inline é o "novo padrão" preferencial; modais existem como entrada alternativa via dropdown. Migração decide:

- **Manter ambos** (replica fonte)
- **Apenas inline** (simplifica)
- **Apenas modal** (mais consistente com outros módulos Nutshell)

### 12.14 · Dados persistem só em memória

O fonte usa `useState` direto, sem persistência. Refresh perde tudo. Migração precisa decidir:

- **Mock no memory** (Fase 1 · suficiente pra UI)
- **localStorage** (Fase 2 · permite testar fluxo completo)
- **API real** (futuro · não escopo da migração inicial)

---

## 13 · Decisões pendentes para Heverton

Lista compacta de decisões que precisam de input antes da Fase 1. Cada uma tem opção sugerida pra acelerar.

| # | Decisão | Opções | Sugestão |
|---|---|---|---|
| D1 | Burn-up chart: dados fake, derivados de check-ins, ou pular? | A · mock · B · derivar · C · pular | **A** na primeira leva, evoluir pra B na Fase 3 |
| D2 | Excluir OKR pede confirmação? | A · sim, dialog · B · não (replica fonte) | **A** · invariante de UX do Nutshell |
| D3 | Excluir KR pede confirmação? | A · sim · B · não | **A** |
| D4 | OKR de time **exige** pai organizacional? | A · sim · B · pode existir solto | **A** · alinha com regra de negócio do produto |
| D5 | Onde persistir frequência de notificação? | A · ProfileContext · B · backend · C · localStorage só | **A** se for por usuário, **B** se for por org · perguntar antes |
| D6 | Visibilidade restrita: badge ou enforcement? | A · só badge · B · esconder do não-autorizado | **A** na primeira leva (placeholder) |
| D7 | Modal de criar KR/OKR + inline · manter ambos? | A · ambos · B · só inline · C · só modal | **A** (replica fonte · usuários gostam) |
| D8 | Persistência: memory, localStorage, API? | A · memory · B · localStorage · C · API | **B** · permite demo funcional sem backend |
| D9 | Histórico de check-ins: limite de 5 ou paginação? | A · 5 · B · 10 · C · paginar | **A** + link "Ver todos" se passar de 5 |
| D10 | Unidades: select restrito, ampliado ou Input livre? | A · 5 atuais · B · ampliado · C · Input livre | **B** · adicionar `dias`, `horas`, `bugs`, `min` etc |
| D11 | Setor "RH" vs "Recursos Humanos" | A · `Recursos Humanos` · B · `RH` | **A** · alinha com select de OKR |
| D12 | "Filtro Smart" / "Smartfilter" · implementar agora? | A · placeholder · B · implementar | **A** · placeholder, deixa pra fase posterior |
| D13 | Toggle "Meus OKRs": filtra por responsible ou owner? | A · responsible · B · owner · C · ambos (fallback) | **C** · replica fonte |
| D14 | OKR organizacional pode ter responsible diferente do owner? | A · sim, executivo sponsor (mantém fonte) · B · sempre = owner | **A** · campo já existe nos types |
| D15 | Aba "Metas" e "Plano de metas": EmptyState com placeholder ou esconder? | A · mostrar placeholder (replica fonte) · B · esconder até implementar | **A** · sinaliza roadmap pro usuário |

---

## 14 · Anexo · arquivos do fonte por função

Referência rápida para implementação na Fase 1+:

```
src/types/okr.ts                  → tipos + 3 funções puras (calculateKRProgress, getKRUpdateStatus, calculateOKRProgress)
src/contexts/OKRContext.tsx       → state + 12 operações CRUD
src/data/mockData.ts              → seed (1 ciclo · 5 OKRs · 13 KRs · 3 check-ins)
src/pages/MainPageV4.tsx          → estrutura de top-tabs + inner-tabs + banner cycle-closed
src/components/HomeTabV4.tsx      → dashboard (burn-up + team status + KRs sem atualização + responsáveis)
src/components/KROKRCicloTabV4.tsx → árvore CRUD hierárquica (1464 linhas · core do módulo)
src/components/RelatoriosTabV4.tsx → lista de 7 tipos + tabela de relatórios
src/components/ConfiguracoesTabV4.tsx → switch master + 2 sections (Colaborador / Líder) com radio de frequência
src/components/ProgressBar.tsx    → barra de progresso usada no Overview
src/components/DetailHeader.tsx   → OwnershipBlock + StatusBlock usados no painel expandido de KR
src/lib/avatars.ts                → getAvatarUrl + getManagerForKr (utility)
```

---

## 15 · Próximo passo

Heverton revisa as decisões em §13 (e qualquer ponto adicional). Quando alinhado, arrancar **Fase 1 · Scaffold + lógica pura**:

1. Criar estrutura de pastas `src/modules/shared/metas/`
2. Portar types + funções puras
3. Criar `MetasContext.ts` + `MetasProvider.tsx` + `useMetas.ts` (split obrigatório)
4. Registrar Provider em `main.tsx`
5. Conectar nav (`okrs` → top-tab OKRs)
6. `npm run build` + `npm run lint` limpos

---

**Fim do Migration Map.**
