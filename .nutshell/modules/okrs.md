---
title: Módulo OKR
renamed: 2026-10-26 · era "Módulo Metas" (`shared/metas`) · "Metas" agora é o módulo do PR #83 (`shared/goals`)
updated: 2026-10-26
author: Heverton Andrade + Claude
tags: [modules, metas, okr, roles, profile, ports]
related:
  - ../handoffs/2026-05-18-okr-migration-briefing.md
  - ../handoffs/2026-05-18-okr-migration-map.md
  - ../conventions/contexts.md
  - ../patterns/modal.md
  - ../patterns/charts.md
  - ./inicio.md
---

# Módulo Metas · OKRs portados do Lovable, role-aware

Migração do projeto OKR (Lovable + vibe coding) para o Nutshell. Apenas a **lógica de comportamento e funcionalidades** foi aproveitada · estrutura, componentes e DS antigos foram refeitos do zero. Última migração externa do produto · a partir daqui, features futuras nascem direto no Nutshell.

A top-tab `OKRs` é o conteúdo migrado. As top-tabs `Metas` e `Plano de metas` ainda são `EmptyState` placeholder · serão preenchidas em fase posterior.

## Estrutura de pastas

```
src/modules/shared/okrs/
├── index.tsx                              · dispatcher · lê useProfile, renderiza a view do role ativo
├── types.ts                               · domain model (Cycle, OKR, KeyResult, CheckIn)
├── data.ts                                · seed (4 ciclos = trimestres de calendário · 7 OKRs · 21 KRs · 5 check-ins à mão + ~90 gerados)
├── views/
│   ├── AdminMetas.tsx                     · cada view só repassa para MetasModuleContent
│   ├── LeaderMetas.tsx
│   └── CollaboratorMetas.tsx
├── tabs/
│   ├── OkrsOverviewTab.tsx                · dashboard, burn-up, status por time, pendentes
│   ├── OkrsHierarchyTab.tsx               · árvore CRUD hierárquica (OKR · KR · KR filho)
│   ├── OkrsReportsTab.tsx                 · 2 níveis · 7 tipos + tabela mock
│   └── OkrsSettingsTab.tsx                · master toggle + frequências por perfil
├── components/
│   ├── MetasModuleContent.tsx             · orquestração ModuleHeader + SubHeader + slot actions (Select V1/V2 + botão Configurações V2)
│   ├── OkrsSettingsModal.tsx              · modal V2 (sidebar Notificações · Frequências)
│   ├── MetasEmptyTab.tsx                  · wrapper EmptyState para top-tabs vazias
│   ├── CycleClosedBanner.tsx              · banner topo quando ciclo encerrado
│   ├── CycleProgressRing.tsx              · SVG anel de progresso
│   ├── MiniProgress.tsx                   · barra horizontal pequena
│   ├── OrgOkrPill.tsx                     · pill "OKRs DA ORGANIZAÇÃO"
│   ├── TeamOkrPill.tsx                    · pill roxa "OKRs DO TIME" · separador V5 acima dos team OKRs aninhados
│   ├── KrsPill.tsx                        · pill azul "KRs" · separador V5 acima das KR rows com toggle expand/collapse
│   ├── SubsectionHeader.tsx               · contador + label dentro de cards
│   ├── KrAvatarsWithTooltips.tsx          · stack Responsável + Gestor
│   ├── KrExpandedPanel.tsx                · painel ownership + status + check-in + histórico
│   ├── KrRow.tsx                          · linha KR raiz (recursivo nos filhos)
│   ├── ChildKrRow.tsx                     · linha KR filho com badge Restrito
│   ├── OkrCard.tsx                        · card de OKR (org ou time), recursivo nos team children
│   ├── MetasSelect.tsx                    · Select custom · gap DS (ver `.sml-ui-pending/`)
│   ├── MetasDropdownMenu.tsx              · DropdownMenu 3-dots · gap DS (ver `.sml-ui-pending/`)
│   ├── OverviewSection.tsx                · cabeçalho com pill colorida
│   ├── BurnUpChart.tsx                    · LineChart do @smartleader/ui com 2 séries
│   ├── TeamStatusList.tsx                 · barras coloridas por time
│   ├── PendingKrCard.tsx                  · card individual de KR sem atualização
│   ├── ResponsiblePendingCard.tsx         · card agrupado por responsável
│   ├── ReportTypesList.tsx                · lista de 7 tipos (nível 1 dos Reports)
│   ├── SettingsFrequencySection.tsx       · seção radio (Colaborador ou Líder)
│   ├── forms/                             · formulários inline (dentro de cards expandidos)
│   │   ├── InlineCheckInForm.tsx
│   │   ├── InlineKrForm.tsx
│   │   ├── InlineChildKrForm.tsx
│   │   └── InlineTeamOkrForm.tsx
│   └── modals/                            · 13 modais (form + confirm + info)
│       ├── CycleFormModal.tsx
│       ├── OkrFormModal.tsx
│       ├── KrFormModal.tsx
│       ├── ChildKrFormModal.tsx
│       ├── CheckInFormModal.tsx
│       ├── ConfirmCloseCycleModal.tsx
│       ├── BlockedActionModal.tsx
│       ├── ConfirmDeleteOkrModal.tsx
│       ├── ConfirmDeleteKrModal.tsx
│       ├── ConfirmDeleteReportModal.tsx
│       ├── KrDetailModal.tsx
│       ├── ResponsibleDetailModal.tsx
│       └── OkrOnboardingModal.tsx        · onboarding multi-step do módulo (ver §Onboarding)
├── logic/
│   ├── progress.ts                        · calculateKRProgress, getKRUpdateStatus, calculateOKRProgress
│   ├── managers.ts                        · getManagerForKr (porta de lib/avatars.ts)
│   ├── format.ts                          · getInitials, formatCompact, formatKrValue, daysSince, formatDateBR
│   ├── filters.ts                         · computeSearchVisibility (search com expansão de ancestrais)
│   ├── constants.ts                       · SECTORS, KR_UNITS, MAX_ACTIVE_CYCLES, KR_HISTORY_PREVIEW_LIMIT
│   ├── overview.ts                        · burnup mock, teamStats, pendingMap
│   ├── reports.ts                         · REPORT_TYPES, MOCK_REPORTS
│   └── settings.ts                        · FREQUENCY_OPTIONS, DEFAULT_FREQUENCY
└── styles/
    ├── metas.module.css                   · shell e banner ciclo encerrado
    ├── hierarchy.module.css               · header, toolbar, OKR card
    ├── kr.module.css                      · KR row, MiniProgress, painel expandido, avatar stack
    ├── forms.module.css                   · inline forms, fields, checkbox, radio
    ├── select.module.css                  · MetasSelect (gap DS)
    ├── dropdown.module.css                · MetasDropdownMenu (gap DS)
    ├── overview.module.css                · dashboard, burn-up, team status, cards pendentes
    ├── reports.module.css                 · types list, toolbar, tabela, toast
    └── settings.module.css                · master toggle, sections, save area
```

Total · **64 arquivos · ~6970 LOC**.

## Como o dispatcher funciona

```tsx
const { currentProfile } = useProfile();

if (currentProfile === 'admin') return <AdminMetas />;
if (currentProfile === 'leader') return <LeaderMetas />;
return <CollaboratorMetas />;
```

Atualmente as três views só repassam para `MetasModuleContent` · ainda não há divergência por role. Quando aparecer, segue o pattern do [`inicio.md`](./inicio.md): mover lógica para dentro da view específica.

`superadmin` não foi tratado · o `superadmin` usa o `SuperAdminShell` que tem rotas próprias.

## Conexão com a navegação

O `ModuleRouter` em `src/App.tsx` plugou 6 `activeModuleId` da `useNavigation()` ao módulo Metas:

```ts
const METAS_NAV_IDS = new Set([
  'metas',
  'metas-lista',
  'metas-ciclos',
  'metas-pendencias',
  'plano-de-metas',
  'okrs',
]);
```

`MetasModuleContent` resolve a top-tab ativa por mapeamento (`NAV_ID_TO_TOP_TAB`), e o clique nas top-tabs do `ModuleHeader` chama `navigateTo('metas' | 'plano-de-metas' | 'okrs')` para manter o `activeModuleId` global sincronizado.

## Tabs

### Top-tabs (ModuleHeader)

| Tab | Status | Conteúdo |
|---|---|---|
| Metas | placeholder | `EmptyState` (futuro: lista, ciclos, pendências de metas) |
| Plano de metas | placeholder | `EmptyState` (futuro: plano anual) |
| OKRs | implementada | `SubHeader` (variant `tabs`) com 4 inner-tabs · painel "morde" a aba ativa |

### Inner-tabs (SubHeader dentro de OKRs)

| Tab | Componente | Status |
|---|---|---|
| Overview | `OkrsOverviewTab` | dashboard + burn-up + team status + pendentes + responsáveis |
| KR/OKR/Ciclo | `OkrsHierarchyTab` | árvore CRUD hierárquica completa · core do produto |
| Relatórios | `OkrsReportsTab` | 2 níveis (tipos · tabela) |
| Configurações | `OkrsSettingsTab` | master toggle + 2 sections × 4 frequências · só aparece na **V1** (ver §Versões da jornada) |

## Versões da jornada (V1 · V2 · V3 · V4 · V5 · V6)

A jornada de Configurações de OKR tem seis variações conviventes, alternáveis por um `MetasSelect` à direita do `ModuleHeader` (slot `actions`) · visível só quando `topTab === 'okrs'`.

| Aspecto | V1 (default) | V2 | V3 | V4 | V5 | V6 |
|---|---|---|---|---|---|---|
| Configurações | Inner-tab no `SubHeader` (`OkrsSettingsTab`) | Botão no `ModuleHeader.actions` (`OkrsSettingsModal`) | Idem V2 | Idem V2 | Inner-tab inline · **fullwidth, sem cards, sem ícones** (`isV5` guards em `OkrsSettingsTab` + `SettingsFrequencySection`) | Idem V5 (clone inicial) |
| Label da inner-tab hierarchy | `KR/OKR/Ciclo` | (oculta · só Overview/Reports) | `KR/OKR/Ciclo` | `KR/OKR/Ciclo` | **`OKR`** (alias derivado em `innerTabOptions`) | Idem V5 |
| Layout da hierarquia | Árvore única, OKRs de time aninhados | Idem V1 + rail/pocket V2 + cards elevation | Idem V2 (alias visual) | Duas tabelas separadas (org · team) com headers de coluna | Tabela única (org) · OKRs de time aninhados dentro do pai entre "Criar Key Result" e "Criar OKR de Time" · sem seção Team separada | Idem V5, mas o body do OKR pai usa **abas** `KRs` / `OKR de Time` (SegmentedControl) no lugar das pills-toggle |
| Detalhe do KR | Painel inline (`KrExpandedPanel`) | Idem V1 | Idem V1 | Idem V1 | **Modal** (`KrDetailModalV5`) com layout em card · breadcrumb ORG/KR (Tag azul do sml-ui) + título grande + grid 2×2 (Responsável/Gestor/Atual/Meta) + barra de progresso fullwidth + histórico collapsible | Idem V5 |
| Criação (KR, KR filho, OKR de time) | Forms inline cheios (`Inline*Form`) | Idem V1 | Idem V1 | Idem V1 | **Quick-add inline** minimalista (`QuickAddInline`) · só nome + Save/Cancel | Idem V5 |
| Editar campos (título, responsável, target, type, unit) | Menu três-pontos `Editar` → `KrFormModal`/`ChildKrFormModal` | Idem V1 | Idem V1 | Idem V1 | **Exclusivamente pelo menu três-pontos** → `KrFormModal`/`ChildKrFormModal` · modal de detalhe é só leitura (Voltar/Check-in) | Idem V5 |
| Check-in | `<InlineCheckInForm>` no painel expandido | Idem V1 | Idem V1 | Idem V1 | Botão `Check-in` no modal de detalhe → `CheckInFormModal` | Idem V5 |

V5 herda o layout de linha de V4 (`okrCardRowV4` · sem chrome de card · divider inferior) mas reorganiza a hierarquia: **OKRs de time vivem aninhados dentro do card do OKR pai**, entre os botões "Criar Key Result" e "Criar OKR de Time" · não há mais a seção separada "OKRs DO TIME" que existe em V4. O breadcrumb do pai (`teamBreadcrumbV4`) fica oculto quando o team OKR está aninhado (informação duplicada com o título do pai acima). O comportamento ClickUp-style continua igual: criar é um quick-add inline com só o nome (defaults `responsible='Você'`, `targetValue=0`, `initialValue=0`, `type='growth'`); clicar no nome do item criado abre o modal de detalhe; preencher o resto via botão `Editar` que abre o `KrFormModal` completo.

### Flag `isV5` · estratégia "quick-add + modal"

Em `OkrCard.tsx` e `KrRow.tsx`, quando `isV5 && creatingKr/creatingTeamOkr/creatingChild` é `true`, renderiza `<QuickAddInline>` (placeholder + Save/Cancel) em vez de `<Inline*Form>`. O save chama `addKR`/`addOKR` direto com defaults sensíveis · o usuário completa o resto depois via `KrDetailModalV5 → Editar`. O `KrDetailModalV5` recebe `onEdit` e `onCheckIn` callbacks que vivem em `OkrsHierarchyTab.tsx` · `handleEditFromDetail` roteia entre `KrFormModal` (KR raiz) e `ChildKrFormModal` (KR filho) baseado em `parentKrId`. Em outras versões os botões "Criar X" continuam abrindo `<Inline*Form>` cheios · zero regressão.

**`isV5` agora cobre V5 e V6** (`version === 'v5' || version === 'v6'`) · mesma estratégia de `isV4` que inclui V5. V6 nasceu como clone visual de V5 para servir de sandbox de iteração · qualquer divergência futura introduz `const isV6 = version === 'v6'` específico nos pontos relevantes, mantendo V5 intocado.

### V6 · abas KRs / OKR de Time no body do OKR pai

Primeira divergência de V6 sobre V5 (`const isV6 = version === 'v6'` em `OkrCard.tsx`). No body do OKR pai expandido, V6 troca as duas pills-toggle de V5 por um `SegmentedControl` do `@smartleader/ui` com duas abas: `KRs {count}` e `OKR de Time {count}`. Estado local `activeCardTab: 'krs' | 'team'` (default `'krs'`) controla a seção visível via helpers `showKrsContent` / `showTeamContent`:

- `showKrsContent = isV6 ? (isTeam || activeCardTab === 'krs') : (!isV5 || krsSectionExpanded)`
- `showTeamContent = isV6 ? activeCardTab === 'team' : (!isV5 || teamSectionExpanded)`

As abas aparecem **só no OKR pai (org)** · OKR de time aninhado não tem sub-times, então mostra os KRs direto (`isTeam` força `showKrsContent`). As pills V5 ganharam guard `isV5 && !isV6`. O dropdown "Criar KR" seta `activeCardTab='krs'` (V6) e `krsSectionExpanded=true` (V5) juntos · cada versão usa o seu. Classes `.tabBarV6` (padding-left 44px · cascata com okrIcon) e `.tabCount` em `hierarchy.module.css`. `krsSectionExpanded`/`teamSectionExpanded` continuam existindo (V5) · ignorados em V6.

### Persistência

A versão escolhida vive em `localStorage` (`sl-metas-okr-version` · `'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'v6'`, default `'v1'`). Toda a infra está em:

- `src/contexts/MetasOkrVersionContext.ts` (types + `createContext`)
- `src/contexts/MetasOkrVersionProvider.tsx` (state + `useEffect` para localStorage)
- `src/hooks/useMetasOkrVersion.ts` (consumer)

Provider registrado em `src/main.tsx` dentro de `<MetasProvider>` · acima de `<App />`.

### Fallback do innerTab

Se o usuário estiver no inner-tab `settings` e trocar V1 → V2, o render usa `effectiveInnerTab = 'overview'` silenciosamente · não abre a modal automaticamente. O state `innerTab` no `MetasModuleContent` continua `'settings'` (preservado), só não é renderizado · ao voltar pra V1, a aba Configurações volta selecionada.

### Toast unificado

Na V1, o toast de "Configurações salvas" vive dentro de `OkrsSettingsTab`. Na V2, a modal **chama `onSaved(payload)`** antes de fechar · `MetasModuleContent` é quem renderiza o `<Notification>` ao nível do body (fora da modal) · evita que o toast desmonte junto com a modal. Mesmas strings de copy em ambas as versões.

## Estado · MetasContext

Provider em `src/contexts/MetasProvider.tsx`, contexto em `src/contexts/MetasContext.ts`, hook consumer em `src/hooks/useMetas.ts` · split obrigatório conforme [`conventions/contexts.md`](../conventions/contexts.md).

Registrado em `src/main.tsx` dentro do `SiaBridge` (próximo a `<App />`) · permite consumir todos os contexts upstream em fase futura (ex.: `ProfileContext`).

**12 operações CRUD:**

| Tipo | Operações |
|---|---|
| Cycles | `addCycle`, `copyCycle`, `updateCycle` (in-place), `closeCycle`, `reopenCycle`, `deleteCycle` (soft via `deletedCycleIds`), `setActiveCycleId`, `hideCycleFromDropdown` |
| OKRs | `addOKR`, `updateOKR`, `deleteOKR` (cascade KRs), `deactivateOKR` (soft) |
| KRs | `addKR`, `updateKR`, `deleteKR` (cascade sub-KRs + check-ins), `setKrConfidence`, `clearKrConfidence` |
| CheckIns | `addCheckIn` (auto-atualiza `currentValue` + `lastCheckinDate` do KR alvo) |

**Validação inline:** `addOKR` e `updateOKR` lançam `Error` se `ownerType === 'team' && !parentOkrId` · regra de negócio do produto (D4 do Migration Map).

**Persistência:** memória apenas (D8 sugestão A). Refresh perde tudo · seed inicial reaparece. Evoluir para `localStorage` ou backend em fase futura.

## Lógica pura (logic/)

Todas as funções puras vivem em `logic/` · sem JSX, sem hooks, fácil de testar.

| Arquivo | Responsabilidade |
|---|---|
| `progress.ts` | `calculateKRProgress` (growth/redução clamped 0-100), `getKRUpdateStatus` (≤7 updated · ≤14 late · senão pending), `calculateOKRProgress` (média de KRs raiz ativos) |
| `managers.ts` | `getManagerForKr` · sub-KR → `parentKr.responsible`, KR raiz → `okr.responsible ?? okr.owner` |
| `format.ts` | `getInitials`, `formatCompact` (1.5M, 320K), `formatKrValue`, `daysSince`, `formatDateBR` |
| `filters.ts` | `computeSearchVisibility` · match case-insensitive em título e responsável + expande ancestrais (não descendentes) |
| `constants.ts` | Setores hardcoded (9), unidades (`%, R$, U$, UN, Kg, dias, horas, min, bugs` · ampliado do V4), `MAX_ACTIVE_CYCLES = 2`, `KR_HISTORY_PREVIEW_LIMIT = 5` |
| `overview.ts` | `computeBurnUpData` (mock estático · ver §pendências), `computeTeamStats` (com tone ok/warn/late), `computePendingKrs`, `computeResponsibleMap` |
| `reports.ts` | `REPORT_TYPES` (7), `MOCK_REPORTS` (10 rows · 3 custom + 7 pré-definidos), `REPORTS_TOTAL_PAGES = 10` |
| `settings.ts` | `FREQUENCY_OPTIONS` (4) com hint diferenciado por perfil, `DEFAULT_FREQUENCY = 'semanal'`, `frequencyLabel` |
| `confidence.ts` | `CONFIDENCE_OPTIONS` (3 níveis · ícone + rótulo + hint), `CONFIDENCE_JUSTIFICATION_MAX = 500`, `rejectJustificationReason`, `ConfidenceSettings` + default · ver §Nível de confiança do KR |
| `cycles.ts` | `validateCycleDates(input, existingCycles, mode)` · regras de coexistência do card OKR V2 (fim>início, máx 2 ativos, janela 30 dias) · `CYCLE_TRANSITION_DAYS = 30`, `MAX_ACTIVE_CYCLES = 2` |

## Padrões adotados

### Modal com `key` em vez de `setState in effect`

Todos os modais que carregam dados de uma entidade (Cycle, OKR, KR, KR filho, CheckIn) seguem este pattern:

```tsx
export default function FooFormModal({ open, onClose, editing }) {
  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar' : 'Criar'}>
      {open && <FooFormBody key={editing?.id ?? 'new'} editing={editing} onClose={onClose} />}
    </Modal>
  );
}

function FooFormBody({ editing, onClose }) {
  const [title, setTitle] = useState(editing?.title ?? '');
  // ... resto do form
}
```

Remontagem via `key` resolve o lint `react-hooks/set-state-in-effect` e mantém HMR funcional. Discussão em [`conventions/react-hooks.md`](../conventions/react-hooks.md).

### Forms · inline vs modal (replica V4 · ambos)

Cada CRUD tem **dois caminhos** (decisão D7 do Migration Map):

| Operação | Inline (preferencial) | Modal (alternativo) |
|---|---|---|
| Criar OKR | `Criar OKR` toolbar abre modal | `OkrFormModal` |
| Criar OKR de Time | `Criar OKR de Time` inline | indisponível atual |
| Criar KR | `Criar Key Result` botão inline ou dropdown 3-dots | `KrFormModal` |
| Criar KR filho | `Criar Key Result Filho` inline ou dropdown 3-dots | `ChildKrFormModal` |
| Check-in | inline no painel expandido OU modal pelo Overview | `CheckInFormModal` (Overview) |

Inline forms vivem em `components/forms/` · modais em `components/modals/`.

### Confirmação destrutiva (D2/D3 do Migration Map)

Todo `delete*` passa por modal de confirmação:

| Ação | Modal | Hint adicional |
|---|---|---|
| Excluir OKR | `ConfirmDeleteOkrModal` | conta KRs vinculados que serão removidos |
| Excluir KR | `ConfirmDeleteKrModal` | conta sub-KRs e menciona check-ins |
| Excluir KR filho | `ConfirmDeleteKrModal` (mesmo modal) | só check-ins |
| Excluir relatório(s) | `ConfirmDeleteReportModal` | texto dinâmico 1 vs N · ⚠️ **não está ligado** (ver Relatórios) |

`deactivateOKR` (soft-delete via dropdown "Encerrar OKR") **não** pede confirmação · é reversível mudando `active: false`.

### Encerrar vs Excluir · semântica única (KR, KR filho, OKR)

Modelo em dois estados (o antigo "excluir com resultado preservado" e a flag `resultPreserved` + a política `preserveChildResultOnRemoval` foram **removidos** · redundantes com Encerrar):

| Ação | Flags | Consolidado da origem / média | Notificações | Visibilidade | Reversível |
|---|---|---|---|---|---|
| **Encerrar** | `active:false` | **continua contando** (preserva o resultado congelado) | para de cobrar check-in/atraso (filtro `active` na Overview) | esmaecido · toggle "Encerrados" · pill "Encerrado" | "Reabrir KR" (`reopenKR` · `active:true, deleted:false`) |
| **Excluir** | `deleted:true` (B soft-delete · A hard-delete) | **desconsidera** (sai da conta) | n/a | some · toggle "Excluídos" (só B) | restaurável em B via "Reabrir" |

Regra única de contagem em **todos os níveis**: *conta o que não foi excluído* (`!deleted`). `recomputeParents` (nível filho, `MetasProvider`) foi alinhada ao que `progress.ts`/`calculateOKRProgress` já fazia no nível raiz/OKR. Vale para A **e** B (decisão explícita do PO · a consolidação é dado compartilhado, não daria pra confinar à Nova sem tornar o cálculo presentation-aware). Cópia em `ConfirmCloseKrModal` ("congelado e continua contando") e `ConfirmDeleteKrModal` ("desconsiderado · use Encerrar para manter").

### CRUD de Ciclo · menu 3-pontos (Admin)

A toolbar de ciclo (`cycleBar` em `OkrsHierarchyTab`) fecha o CRUD do ciclo · tudo restrito ao Admin (o bloco inteiro é `isAdmin &&`). Botões diretos: **Criar ciclo** e **Encerrar ciclo** (destructive, `disabled` quando encerrado). Um `MetasDropdownMenu` (3-pontos) à direita do Encerrar agrupa as ações sobre o **ciclo selecionado** (`activeCycle`):

| Item | Ação |
|---|---|
| Copiar ciclo | abre `CopyCycleModal` → `CycleFormModal` em modo cópia (saiu de botão standalone pro menu) |
| Editar ciclo | abre `CycleFormModal` com `editing={activeCycle}` · pré-preenche nome/período/descrição, salva via `updateCycle` (in-place) |
| Excluir ciclo | `danger` · sempre clicável · abre `ConfirmDeleteCycleModal` |

`ConfirmDeleteCycleModal` é um modal de dois estados (espelha `ConfirmCloseCycleModal`):

- Ciclo **ativo** → bloqueia · instrução "encerre antes de excluir", só botão "Entendi" (sem ação destrutiva). Reforçado também no Provider (`deleteCycle` ignora ciclo ativo).
- Ciclo **encerrado** → confirma · `deleteCycle` faz **soft-delete** (adiciona ao `deletedCycleIds`): some do dropdown e dos cálculos, mas permanece em `cycles`. Se o excluído era o selecionado, a seleção reaponta pro ciclo não-excluído mais recente.

**`deleteCycle` (soft-delete) vs `hideCycleFromDropdown` (X) convivem:**

| Ação | Some do dropdown | Conta em cálculos/relatórios | Trigger |
|---|---|---|---|
| `hideCycleFromDropdown` (X no dropdown) | sim | **sim** (só declutter visual) | X ao lado de ciclo encerrado no `MetasSelect` |
| `deleteCycle` (Excluir) | sim | **não** | menu 3-pontos |

O filtro do dropdown exclui **ambos**: `!deletedCycleIds.has(c.id) && (c.id === activeCycle.id || !hiddenDropdownCycleIds.has(c.id))`.

> **Versionamento + auditoria (card · Cen. 7 / DoD) · agora simulados in-memory:** editar ciclo empilha o estado PRÉVIO em `cycle.versions` (`updateCycle`) e o histórico aparece no `CycleFormModal` num disclosure "Histórico de versões · versão atual vN". Criar/editar/excluir/copiar/encerrar/reabrir são registrados no `cycleAuditLog` (`MetasProvider`). **A trilha não é mais exibida**: a seção de Configurações que a listava (`SettingsCycleAuditSection`) foi removida por não fazer sentido pro Admin · o registro continua sendo escrito, sem consumidor na UI. No backend isso vira tabela de versões + trilha de auditoria persistida e imutável; aqui é in-memory e reseta no refresh. Cálculos cross-ciclo futuros (ex.: Relatórios reais) devem respeitar `deletedCycleIds`.
>
> **Continua sendo só backend (não dá pra encarnar num protótipo front):** a permissão server-side (a restrição a Admin validada também na API, além da UI que já esconde as ações pra não-Admin) e o rollback transacional em falha de persistência. Ficam documentados aqui e no migration-map, sem simulação.

### Validação de criação de ciclo (card OKR V2 · `86ahbgyk2`)

`CycleFormModal` valida no `handleSave` via `validateCycleDates` (`logic/cycles.ts`), na ordem do card, mostrando a **primeira** falha num banner de erro (`formErrorBanner`) no topo do modal. Aplica a `create` e `copy`; no `edit` só a regra de datas (5.1).

| Regra | Lógica | Mensagem |
|---|---|---|
| `5.1` fim > início | `end <= start` bloqueia (cobre o "mesmo dia" que o picker deixa passar) | "A data de encerramento deve ser posterior à data de início." |
| `5.2` máx 2 ativos | **concorrência temporal** (`maxConcurrent`), não contagem · bloqueia se o novo intervalo gerar 3+ ciclos `status==='active'` sobrepostos no mesmo instante. A sobreposição planejada (1 mês entre ciclos consecutivos) é permitida (2 ativos) | "Limite de 2 ciclos ativos simultâneos atingido..." |
| `5.3` janela de início | ref = ciclo de maior `endDate` (não-excluído). Válido: `ref.end − 30d ≤ start ≤ ref.end + 1d`. O teto **+1 dia** é o ciclo CONTÍGUO (trimestre de calendário: o sucessor do Q3 que termina 30/09 começa 01/10) · antes o teto era `ref.end`, o que tornava impossível criar o trimestre seguinte | mensagem única, com as datas concretas da janela e o fim do ciclo anterior |

Sucesso dispara um `Notification` (toast `toastWrap`, auto-dismiss 3s) na `OkrsHierarchyTab` via `onSaved`. **Modelo de "ativo" · status efetivo derivado:** o status ARMAZENADO é só `active`/`closed` (encerramento manual); `withEffectiveStatus` (`logic/cycles.ts`) deriva o status EFETIVO a partir de uma **data simulada** (`simulatedToday` no `MetasProvider`):

- ciclo com início futuro vira `standby` (badge "Agendado" no seletor + `CycleStandbyBanner`) e **não conta como ativo** (Cen. 17);
- ao a data simulada passar o início, ativa sozinho, sem botão "Iniciar" (Cen. 18);
- o ciclo anterior é auto-encerrado no fim da **janela de ajuste** (`resolveAutoClosedCycleIds`, Cen. 19) · ver abaixo.

#### Ciclo em meses redondos + janela de ajuste automática

Regra de negócio (definida pelo PO em 26/07/2026), em duas partes:

1. **Meses redondos, qualquer duração.** O ciclo cobre meses inteiros · começa no dia 1 e termina no último dia do mês · e a duração é configuração do cliente: mensal, bimestral, trimestral, quadrimestral, semestral ou anual. Ciclo terminando no meio do mês não existe.
2. **O primeiro mês do ciclo sucessor é o período de ajuste do anterior.** Ex. trimestral: com Q2 = 01/04 a 30/06, o intervalo 01/04 a 30/04 é a janela de ajuste do Q1.

Nada na lógica depende da duração · validação, janela de ajuste, burn-up e status efetivo derivam das datas. Verificado nas 6 cadências: criar o sucessor passa em todas, e a janela de ajuste acompanha o mês (mensal jan→fev fecha 28/02, bissexto 29/02/2028; anual 2026→2027 fecha 31/01/2027).

Antes isso era **configuração manual**: o usuário esticava o ciclo (o "trimestre" de 4 meses) pra ganhar a sobreposição, porque a regra 5.3 só aceitava início com sobreposição de datas. Agora é **derivado e transparente** · cadastra-se o período fechado e a sobreposição acontece sozinha:

| Peça | Onde | Comportamento |
|---|---|---|
| Meses redondos | `validateCycleDates` (logo após a 5.1) | início tem que ser dia 1 e fim o último dia do mês, em create/copy/**edit** (é a forma do ciclo, não metadado). A mensagem já sugere o período corrigido |
| Janela de ajuste | `getAdjustmentDeadline` (`logic/cycles.ts`) | último dia ajustável = último dia do **mês** do início do sucessor. Mês de calendário, não 30 dias fixos · num Q4 → Q1 o ajuste vai até 31/01 inteiro, que "+30d" cortaria. Num ciclo **mensal** o ajuste ocupa o sucessor inteiro · consequência direta da regra, não bug |
| Auto-encerramento | `resolveAutoClosedCycleIds` | sucessor = começa depois do início de `prev` e até **1 dia após** o fim dele (contíguo conta). Virando o mês, `prev` entra em `closed` efetivo |
| Efeito no produto | status efetivo `closed` | durante o ajuste o anterior segue `active`: sem `CycleClosedBanner`, sem `requestBlocked()`, check-in e edição de KR liberados. Quando fecha, os bloqueios acendem sem ação de ninguém |
| Limite de criação | `CYCLE_TRANSITION_DAYS = 30` | segue sendo o piso da 5.3 (antecipar o início até 30 dias antes do fim do anterior continua permitido, pra quem quiser sobreposição de datas de verdade) |

O seed (`data.ts`) gera os ciclos **relativos a hoje** via `cycleFromNow(offset)`, alinhados ao ano e com o nome derivado das datas · nunca hardcoded, senão dessincroniza conforme o tempo passa (era o caso: um "Q1 2026" que ia de junho a agosto). A duração sai de `CYCLE_LENGTH_MONTHS` (default `3`) · trocar essa constante exercita qualquer cadência no protótipo sem tocar em mais nada, e o rótulo acompanha (`Q3 2026`, `S2 2026`, `B4 2026`, `Jul 2026`, `2026`, ou `Mai a Ago 2026` no quadrimestral, que evita a sigla ambígua T1/Q1). Os 4 ciclos do mock são o corrente (ativo), o próximo (standby), o anterior e o penúltimo (encerrados), ids `cycle-1` / `cycle-next` / `cycle-prev` / `cycle-prev2`.

### Seed de check-in · histórico derivado dos KRs

Os check-ins do seed são de duas origens. `seededCheckIns` são os 5 escritos à mão · existem pelos **detalhes** que a geração não produz (evidência anexada, thread de análise do gestor, consolidação de sub-KR). `buildWeeklyCheckInHistory` gera o resto **a partir dos próprios KRs**: uma entrada por semana entre o início do ciclo e o `lastCheckinDate` do KR, com o valor caminhando de `initialValue` até `currentValue`. `mockCheckIns` é a soma dos dois, mais recente primeiro.

**Por que gerado e não escrito à mão.** Com só os 5 à mão o ciclo abria quase vazio: das ~8 semanas decorridas apenas 3 tinham movimento, e todas em `okr-1`/`okr-3`. Nenhuma na subárvore de `okr-2` · exatamente o domínio da persona Líder de Org (Roberta Souza). Efeito: o zoom da semana respondia "Nenhum KR foi atualizado nesta semana" em **toda** semana na perspectiva de Líder, enquanto Admin e Colaborador mostravam movimento. A mesma tela contava histórias diferentes por perfil, e a causa era falta de dado, não regra de visibilidade (`overviewVisibleKrIds` está correto · o zoom filtra pela mesma base das pendências, de propósito).

Propriedades que o gerador mantém, e que são o motivo de ele existir:

| Invariante | Por quê |
|---|---|
| Último ponto cai no `lastCheckinDate` e fecha no `currentValue` | "9 dias sem atualização" e a lista de pendências continuam verdade · o histórico não contradiz o resto da tela |
| Onde há check-in à mão, a geração para na **véspera** do mais antigo e fecha no `previousValue` dele | a cadeia `previousValue → value` não dá salto |
| Série monotônica (pesos acumulados, não sorteio por ponto) | check-in que regride sem ser KR de redução lê como bug |
| Passo de **até** uma semana (`ceil(span / semana) + 1` pontos) | nenhuma semana decorrida fica sem check-in · passo fixo de 7 dias contado de trás pra frente deixava as 2 primeiras semanas do ciclo vazias |
| Fase própria por KR | os KRs caem em dias diferentes da semana · sem isso todos empilhavam no mesmo dia e o zoom diário virava um degrau único |
| ~22% de semanas puladas | cadência perfeita em todo KR não é o que o produto mostra · em teste de usabilidade o participante para de acreditar na tela |
| PRNG determinístico por `krId` (mulberry32) | o seed é o MESMO a cada reload · com `Math.random` dois prints da mesma tela não batiam, o que inviabiliza teste de usabilidade e comparação A/B |
| Só folhas, e só com `lastCheckinDate` | KR de origem não recebe check-in direto (consolidação é do Provider) · e KR nunca atualizado (`kr-18`/`kr-19`/`kr-20`) é caso de teste da lista de pendências |

Mudar `currentValue`, `initialValue` ou `lastCheckinDate` de um KR reescreve o histórico dele junto · é o que um seed na mão perderia no primeiro ajuste.

### Mesma pessoa em dois times (20/08/2026)

`kr-21` ("Cobrir 80% do Copilot com testes automatizados") é o segundo KR pendente do **Diego Martins**, num SQUAD (`okr-6` · "Squad 1") e não na área dele. Existe pelo caso que faltava: pessoa emprestada a um squad continua respondendo pela área de origem.

Esse dado revelou dois problemas em "Responsáveis por KRs sem atualização", os dois consertados no mesmo dia:

1. **A linha era por responsável + TIME**, então o Diego aparecia DUAS vezes, com contagem partida ("1 KR" e "1 KR"), e nenhuma das duas respondia "quanto ele está devendo". Virou **consolidado por colaborador** · ver "Consolidado por colaborador" adiante.
2. **O `ResponsibleDetailModal` filtrava os KRs só por nome**, então o card dizia "1 KR" e o modal abria com 2, incluindo o KR do outro time. `ResponsibleEntry` passou a carregar `krIds` (os KRs que aquela entrada contou) e o modal filtra por eles: `count` do card e lista do modal saem da MESMA contagem, não de duas condições parecidas escritas em lugares diferentes.

### Seed pinta os três tons do status por time (22/08/2026)

A régua do card é `>= 70%` verde · `>= 40%` âmbar · abaixo disso vermelho (`TEAM_STATUS_*_THRESHOLD`). O seed deixava quase todo mundo em 0%: o card existia sem nunca exercitar a própria escala, e num teste de usabilidade ninguém veria o verde.

Dois `lastCheckinDate` resolvem, sem KR novo:

| Time | KRs raiz | % | Tom |
| ---| ---| ---| --- |
| Suporte (`kr-17` → `daysAgo(3)`) | 1 de 1 | 100% | verde |
| Squad 1 | 2 de 3 | 67% | âmbar |
| Marketing (`kr-14` → `daysAgo(4)`) | 1 de 3 | 33% | vermelho |
| CS | 0 de 3 | 0% | vermelho |
| Produto | 0 de 1 | 0% | vermelho |

Marketing em 33% também tira o vermelho do "zero seco": 0% lê como falta de dado, 33% lê como time atrasado.

⚠️ **Nunca usar `daysAgo(7)` pra representar "atualizado"** · 7 é exatamente o limite (`diffDays <= UPDATED_THRESHOLD_DAYS`), então o KR vira atrasado sozinho na virada do dia e o seed muda de cor sem ninguém mexer no código.

⚠️ **KR raiz com sub-KR não tem data própria**: o Provider consolida a PIOR data entre os filhos (e `undefined` se algum nunca atualizou). Foi o que derrubou Produto pra 0% mesmo com o `kr-10` recente · o `kr-11` em 14 dias manda. Pra mexer no tom de um time desses, a data a mudar é a do FILHO mais atrasado.

⚠️ **`previousValue` do check-in à mão mais antigo de um KR não pode ser igual ao `initialValue`** · sem folga entre a linha de base e o primeiro registro não há valor pra interpolar, e o KR fica sem histórico anterior. Foi o caso do `kr-7` (`previousValue: 0`), o único KR da persona Colaborador com check-in: a Overview dela abria vazia nas 4 primeiras semanas do ciclo, o mesmo sintoma do Líder.

O burn-up (`computeBurnUpData`) recebe `simulatedTodayMs` e corta a linha Realizado nas semanas decorridas: o mock de progresso semanal para na semana 7, mas o trimestre tem ~13 semanas, então sem o corte a linha (e o marcador "Hoje" do V7) apareceria em semanas que ainda não aconteceram.

As regras 5.2/5.3 recebem os ciclos já com status efetivo, então standby não conta como ativo · alinhado ao Cenário 17. No backend essas transições são automáticas pela data real (cron/job); a data simulada é só o atalho de demo do protótipo. ⚠️ O **Cenário 5** do card foi escrito assumindo "ativo = criado", o que conflita com "criar N ciclos / ativo = rodando por data" · a leitura adotada conta o status efetivo (`active`).

### Ciclo encerrado · bloqueio visual

Quando `activeCycle.status === 'closed'`:

1. `OkrsHierarchyTab` renderiza overlay invisível (`<button>` absolute inset-0 cursor-not-allowed)
2. Conteúdo da árvore recebe `filter: grayscale(0.8) + opacity: 0.7 + pointer-events: none`
3. Clique no overlay abre `BlockedActionModal` ("Esse ciclo está encerrado · Reabrir?")
4. `CycleClosedBanner` é renderizável em `MetasModuleContent` quando inner-tab é `hierarchy`

`disabled` flag desce em cascata para `OkrCard` → `KrRow` → `ChildKrRow` → `KrExpandedPanel` · cada nível desativa botões locais.

### Hierarquia visual V2 · rail + pocket + reforço de labels

A árvore de OKRs (`OkrsHierarchyTab`) ganha um tratamento visual mais claro **apenas quando V2 está ativa**. V1 continua idêntica · não afeta usuários que não selecionaram V2 ainda.

O que muda na V2:

| Elemento | Mudança |
|---|---|
| Body do OKR Organização expandido | Recebe **rail vertical azul** (`brand-200`, 1px) à esquerda, alinhado com a coluna do chevron · funciona como guia da árvore |
| Bloco de Descrição | Divider inferior reforçado (`border-primary` em vez de `border-secondary`) e label "DESCRIÇÃO" ganha peso 600 + cor `text-tertiary` |
| Subseção "KRs" (label) | Mesmo reforço da label · 600 + `text-tertiary` |
| Subseção "OKRs do Time" | Divider top/bottom reforçado (`border-primary`) · separa visualmente os dois ramos |
| Lista de OKRs de Time | Envolvida em **pocket cinza** (`bg-secondary` + `radius-lg` + padding pequeno) · os cards brancos do time "pousam dentro" da moldura, marcando claramente "filhos do OKR pai" |

Implementação · classes V2-specific em `hierarchy.module.css` (`descriptionBlockV2`, `descriptionLabelV2`, `railWrapperV2`, `railWrapperV2Active`, `teamPocketV2`) e `kr.module.css` (`subsectionHeaderStrongV2`, `subsectionLabelV2`). Ativação por `useMetasOkrVersion()` em `OkrCard.tsx`. `SubsectionHeader` ganhou props opcionais `tone` (`'default' | 'strong'`) e `emphasized` (boolean).

Roxo `#7a5af8` (KR Filho e OKR de Time) **permanece** · diferencia o "outro ramo" sem precisar de mais cor. A clareza nasce da estrutura (rail + pocket), não da paleta.

### Cards soltos V2 · remove o shell e usa elevation

Camada visual adicional que **substitui o shell externo** da `OkrsHierarchyTab` quando V2 está ativa · cycle bar + toolbar viram um único card "controles do ciclo" no topo, e cada OKR raiz vira card stand-alone sobre fundo `bg-secondary`. V1 continua com o shell arredondado de borda + radius `3xl`.

O que muda na V2:

| Elemento | Mudança |
|---|---|
| Shell externo (`shell`) | Border, radius e background **removidos** · vira contêiner transparente · cards ficam soltos direto dentro do `SubHeader` do módulo |
| Cycle bar + Toolbar | Agrupados em um único card `cycleControlsCardV2` (bg-primary + radius-2xl + `shadow-card`) no topo |
| OKR raiz | Border substituída por `box-shadow: var(--sl-shadow-card)` + radius-2xl · "solto" sobre o fundo |
| OKR de Time aninhado | Renderizado direto como filho do `okrCardBodyV2` (sem `teamPocketV2` cinza nem `subOkrList`) · ganha `bg-primary` + `shadow-card` · mesmo tratamento de card dos KRs |
| Bloco de Descrição | Vira sub-card com `bg-secondary` + `radius-lg` + margin interna · destaca-se do corpo do OKR |
| Gap entre OKRs raiz | Aumenta de `spacing-lg` (12px) para `spacing-2xl` (20px) · respiro coerente com a separação em cards |

Implementação · classes em `hierarchy.module.css`: `shellWrapperV2`, `shellV2`, `cycleControlsCardV2`, `cycleBarV2`, `toolbarV2`, `orgSectionV2`, `orgListV2`, `okrCardElevated`, `okrCardNestedElevated`, `descriptionCardV2`. Ativação por `useMetasOkrVersion()` em `OkrsHierarchyTab.tsx` e `OkrCard.tsx`.

Tokens novos em `src/styles/tokens.css`:

- `--sl-shadow-card` · sombra default de card (light + dark)
- `--sl-shadow-card-hover` · sombra hover (reservada para uso futuro)

São tokens candidatos a uso global · qualquer card que ganhar elevation no produto deve consumi-los em vez de redefinir box-shadow inline.

### CycleProgressRing · SVG inline

Componente SVG puro (sem deps), 56x56 com `stroke-dasharray` + `stroke-dashoffset` + `transition: stroke-dashoffset 300ms ease`. Mostra média de `calculateOKRProgress` de todos os OKRs ativos do ciclo.

## Gaps de DS · MetasSelect e MetasDropdownMenu

`Select` e `DropdownMenu` do `@smartleader/ui` ainda não foram portados do DS 4.0 (`⏳ NOT DONE` em [`references/figma-ds-4.md`](../references/figma-ds-4.md)). Construímos versões locais ao módulo:

- `components/MetasSelect.tsx` + `styles/select.module.css`
- `components/MetasDropdownMenu.tsx` + `styles/dropdown.module.css`

Spec completo da pendência: [`.sml-ui-pending/2026-05-18-dropdown-select-metas.md`](../../.sml-ui-pending/2026-05-18-dropdown-select-metas.md).

Quando subir Select/Dropdown no DS, basta:

```bash
grep -rn "MetasSelect\|MetasDropdownMenu" src/modules/shared/okrs
```

trocar pelos imports do pacote e deletar os 4 arquivos locais.

## Componentes do `@smartleader/ui` aproveitados

- `Modal` (size, actions, maxHeight=viewport, key body pra reset)
- `ModuleHeader` (top-tabs com label + active + onTabChange + slot `actions` à direita do título · usado pelo Select V1/V2 + botão Configurações da V2)
- `SubHeader` (inner-tabs OKRs · variant `tabs` · aba ativa conecta com o painel abaixo)
- `Button` (primary, secondary, destructive-primary, destructive-secondary)
- `Input` (label, required, hint, error, prefix, suffix)
- `Tooltip` (avatars, Pré-definido, botão Excluir disabled)
- `Avatar` + `AvatarGroup` (`size="sm"`, `ring`) · `src` resolvido por `logic/avatars.ts` · ver §Avatares
- `ContentContainer` (wrappers de tabs vazias)
- `EmptyState` (placeholder das inner-tabs durante Fase 2 e top-tabs Metas/Plano de metas)
- `LineChart` (burn-up Overview · multi-series via tokens)
- `Pagination` (Reports)
- `Checkbox` (Reports · indeterminate)
- `Toggle` (Settings master)
- `Notification` (toast Reports e Settings · variant success, auto-dismiss 3s via useEffect)

## Avatares

Fotos vivem em `public/assets/avatars/` (153 JPG · ~6.9 MB). Foram **copiadas do NutBook** do `sml-ui` (`apps/nutbook/public/assets/avatars/`) · fonte canônica do DS. A galeria é servida estaticamente · não entra no bundle JS.

Resolução de URL: `logic/avatars.ts` exporta `getAvatarUrl(name)` que faz hash FNV-1a determinístico do nome e mapeia para um dos 153 slugs. Características:

- Mesmo nome sempre rende a mesma foto (estabilidade entre reloads e usuários)
- Nome vazio ou `'Organização'` → `undefined` · `<Avatar>` cai em iniciais (fallback nativo do DS)
- Sem deps externas, sem chamadas de rede em runtime

Consumidores atuais:
- `KrAvatarsWithTooltips.tsx` · Responsável + Gestor de cada KR (2 avatares)
- `OkrCard.tsx` · Responsável de cada OKR

Para sincronizar com o NutBook quando ele ganhar fotos novas:

```bash
cp -R ../../sml-ui/apps/nutbook/public/assets/avatars/. public/assets/avatars/
ls public/assets/avatars/ | sed 's/\.jpg$//' | sort
```

Cole a saída do segundo comando no array `AVATAR_SLUGS` de `logic/avatars.ts`.

## Workflow de edição

**Regra de ouro:** ao editar Metas, sempre direcionar a mudança para a view do role que está ativo no Nutshell (`localStorage.sl-profile`). Atualmente todas as views renderizam o mesmo `MetasModuleContent` · quando divergirem por role, mover lógica para dentro da view específica (igual ao módulo Início).

Para mudança transversal (lógica de domínio, helper, componente shared) · editar `logic/`, `components/`, `tabs/` ou `styles/`.

## Decisões em aberto

Documentadas em [`handoffs/2026-05-18-okr-migration-map.md §13`](../handoffs/2026-05-18-okr-migration-map.md). Algumas adotadas durante a implementação:

| ID | Tema | Adotado |
|---|---|---|
| D1 | Burn-up · dados | A · mock estático `{1:20, 2:25, ..., 7:55}` em `logic/overview.ts` |
| D2 | Confirmar excluir OKR | A · modal `ConfirmDeleteOkrModal` |
| D3 | Confirmar excluir KR | A · modal `ConfirmDeleteKrModal` |
| D4 | OKR de time exige pai | A · validação no Provider (throw) |
| D5 | Persistência Settings | pendente · atual useState local |
| D6 | Restricted KR | A · badge visual, sem RBAC |
| D7 | Inline + modal | A · ambos |
| D8 | Persistência geral | A · memória |
| D9 | Histórico check-ins | A · 5 itens preview |
| D10 | Unidades | B · ampliado (`dias, horas, min, bugs`) |
| D11 | Setor "RH" vs "Recursos Humanos" | A · `Recursos Humanos` |
| D12 | Smartfilter | A · placeholder disabled |
| D13 | Filtro "Meus OKRs" | C · `responsible \|\| owner` |
| D14 | Org OKR pode ter responsible | A · campo separado |
| D15 | Top-tabs Metas/Plano de metas | A · EmptyState placeholder |

## Pendências para fase futura

1. **Burn-up real** · derivar de `checkIns` agrupados por semana · TODO em `logic/overview.ts:MOCK_WEEKLY_PROGRESS`
2. **localStorage** · persistir cycles/okrs/krs/checkIns no `MetasProvider` (D8 evolução)
3. **ProfileContext** · substituir `currentUser = 'Você'` hardcoded em `OkrsHierarchyTab` (D13 final)
4. **Settings persistence** · subir frequências para backend ou ProfileContext (D5)
5. **Visibilidade restrita** · enforcement via Profile (D6 evolução)
6. **Top-tabs Metas/Plano de metas** · construir conteúdo real (D15)
7. **Reports geração real** · 7 tipos com dados derivados de `MetasContext` (hoje só mostra rows mock)
8. **`#7a5af8` violet** · documentar token violet no Nutshell ou substituir por `color-mix` em todos os lugares (`OkrCard.okrIconTeam` já usa)
9. **Dropdown e Select no DS** · trocar `MetasSelect` e `MetasDropdownMenu` por componentes do `@smartleader/ui` quando portados

## Nível de confiança do KR (feature opcional)

Leitura QUALITATIVA ao lado do progresso quantitativo: o responsável declara a confiança em bater a meta até o fim do ciclo. Um KR pode estar em 80% e com confiança baixa (o resto depende de algo travado) · é esse descolamento que o gestor precisa enxergar.

- **Onde vive**: `logic/confidence.ts` (níveis, teto, `latestConfidence`, tipo da config) · `components/modals/KrConfidenceModal.tsx` (declarar/corrigir/remover) · `components/KrConfidenceHistory.tsx` (trilha no detalhe) · `components/ConfidencePill.tsx` (selo) · `components/SettingsConfidenceSection.tsx` (config do Admin) · `styles/confidence.module.css`.
- **É HISTÓRICO, não campo**: `KeyResult.confidenceLog?: KrConfidence[]`, **mais recente primeiro** · `[0]` é a confiança vigente (`latestConfidence`), a que vira pill no card. Declarar de novo EMPILHA · a evolução ao longo do ciclo é o sinal que importa (KR que cai de alta pra baixa pede ação antes do número piorar). Log vazio volta a ser ausência de chave: "declarou e apagou tudo" tem que ser indistinguível de "nunca declarou".
- **Dois caminhos, dois comportamentos**: o **botão** "Nível de confiança" (footer do detalhe) abre em modo declaração e empilha uma entrada nova no Salvar · a **pill de uma entrada do histórico** abre AQUELA entrada em modo correção, marca `editedAt` e não empilha (corrigir erro de digitação não é mudança de status). Só o modo correção aplica a troca de nível **no ato**; em declaração nova isso empilharia uma entrada por clique no dropdown.
- **Três níveis** (`ConfidenceLevel`): `high` / `medium` / `low` → "Confiança alta / média / baixa", com escala verde → âmbar → vermelho e ícones `CircleCheck` / `CircleAlert` / `TriangleAlert`. `CONFIDENCE_OPTIONS` é a fonte única · muda lá e reflete em dropdown, pill e histórico.
- **Justificativa · 500 caracteres com `CharCounter` do DS**: o contador é o `CharCounter` do `@smartleader/ui` (mesmo componente do aceite de metas) · neutro até 424, **âmbar a partir de 425** (`warnRatio` default 0.85 × 500) e **vermelho ao atingir 500**. O textarea usa `maxLength`, então o campo **trava** no teto · a borda fica vermelha e o campo avisa "Limite de 500 caracteres atingido.". Não reimplementar contador local: `CharCounter` + `charCounterState` já resolvem cor e estado. `rejectJustificationReason` cuida só da obrigatoriedade (o ramo de estouro é rede de segurança pra valor herdado acima do teto, impossível de digitar). A mensagem de "obrigatória" só aparece depois que o campo é tocado · o Salvar, esse sim, nasce travado.
- **Config do Admin** (`confidenceSettings` no `MetasContext`, efeito imediato, sem Salvar) · três toggles:
  - `enabled` · desligado, o botão some do detalhe e as pills somem dos cards. O log fica guardado e volta se religar.
  - `justificationRequired` · esmaece com `enabled` off (`frequencyDisabled`, mesmo tratamento das frequências), porque sem a feature ele não tem efeito.
  - `persistWhenDisabled` ("Preservar o último nível declarado") · com `enabled` off, o ÚLTIMO nível continua visível no card e no detalhe, **congelado**: sem botão de declarar, sem pill clicável, sem histórico anterior. **Não esmaece com `enabled` off** · é justamente aí que ele age; esmaecer junto esconderia o controle no único estado em que importa.
  - Regra de exibição num lugar só: `isConfidenceVisible(settings)` = `enabled || persistWhenDisabled`, consumida por card e detalhe. A edição continua presa a `canSetConfidence`, que exige `enabled`. No detalhe, o congelamento é obtido cortando o log em 1 (`slice(0, 1)`) · a pill de contagem já só nasce com 2+ entradas, então some sozinha.
- **Permissão**: `canCheckInKr(view, kr)` · quem faz check-in do KR declara a confiança dele. Diferente do botão de check-in, **não** exclui KR de origem desdobrado: quem responde pelo consolidado também declara. Com "Bloquear check-in", só o Admin.
- **Pill · status no card, botão no histórico**: no card (`TreeKrRow`, KR e sub-KR) mostra a confiança vigente como leitura pura, sem borda e sem clique · clicar na linha abre o detalhe. No histórico do detalhe ela ganha **borda** e vira botão que abre aquela entrada. A borda é o único sinal de que a pill é acionável · não introduzir pill clicável sem borda.
- **Anatomia do histórico**: `KrConfidenceHistory` mostra só a confiança VIGENTE · as anteriores abrem pela **pill de contagem** ("N níveis" + chevron) ao lado do rótulo, no mesmo padrão do "N sub-KRs" da árvore. A pill só aparece com 2+ declarações. O detalhe do KR já é denso e a pergunta do dia a dia é "como está agora"; a trilha é consulta pontual. As LINHAS reusam as classes do histórico de check-in (`historyItemRich`, `historyItemToggle`, `historyItemBody`… de `kr.module.css`) pra os dois blocos lerem como uma coisa só. Linha colapsada: chevron · pill do nível · quem · quando. Expandida: a justificativa. A linha é `div role="button"`, não `<button>` · a pill é botão e botão dentro de botão é HTML inválido.
- **Pill de contagem duplicada de propósito**: `.countToggle` em `confidence.module.css` espelha `.subToggle` de `components/tree-cards/tree-cards.module.css`. O detalhe do KR não pertence à pasta tree-cards e o repo não usa `composes` entre arquivos · as regras são token-only, então não divergem de cor. **Mexeu numa, mexa na outra.** (O `CountPill` do DS não serve: é glass pill pra flutuar sobre hero.)
- **Rótulo do histórico de check-in**: "Ver histórico **de check-in**" (e "Ver histórico consolidado de check-in" no KR de origem desdobrado). Nomear virou obrigatório quando a confiança passou a ser um segundo histórico no mesmo modal.
- **CRUD**: `addKrConfidence` (empilha, carimba autor + data simulada), `updateKrConfidence` (corrige entrada, marca `editedAt`) e `deleteKrConfidence` (remove entrada). Nenhuma mexe em valor/meta, então todas dispensam `recomputeParents`.

## Burn-up · drill-down da semana (V7)

Clicar numa semana do "Saúde do Ciclo" abre aquela semana nos dias dela · `computeWeekDailyBurnUp` (logic/overview.ts) + estado `zoomWeek` no `BurnUpChartV7`. Um terceiro nível (dia) recorta a lista de baixo · ver "Terceiro nível" adiante.

- **A semana é de CALENDÁRIO, e configurável** (19/08/2026). Era um bloco fixo de 7 dias contado do `startDate` do ciclo, então Q3/2026 (começa numa quarta) produzia "semanas" de quarta a terça · o eixo dizia S3 e a pessoa lia um período que não é semana em lugar nenhum da empresa. Agora `buildCycleWeekGrid` monta as semanas pelo calendário e **recorta nas duas pontas**: a primeira vai do primeiro dia do ciclo até o fechamento da semana, a última vai da abertura até o último dia do ciclo. Q3/2026 passou de 13 para **14 semanas** (S1 = 1 a 4 de julho, S14 = 27 a 30 de setembro). Quem manda é `WeekConfig` em Configurações (`SettingsWeekSection`): dia de abertura + se sábado e domingo contam. Dia desligado sai do eixo E do denominador da Referência ao mesmo tempo · contar dia que a empresa não considera trabalho falsearia a reta. Só sábado e domingo são desligáveis: buraco no meio quebraria a continuidade que a Referência mede.

- **O eixo X é espaçado por DIA, não por semana** (19/08/2026). Espaçar as semanas por igual parecia natural e produzia **quina** nas duas pontas: S1 tem 4 dias (recorte do início do ciclo) e as do meio têm 7, então o mesmo espaço horizontal valia avanço diferente e a Referência mudava de inclinação em S1 e em S13. Com `BurnUpData.positions` (dia acumulado ÷ dias contados) cada dia contado ocupa a mesma largura e vale o mesmo avanço, e a Referência passa a ser `positions * 100` · a diagonal EXATA do plot, porque X e Y saem do mesmo número. O valor de um dia é dinâmico: 100 ÷ dias contados, então desligar sábado e domingo faz cada dia restante valer mais (1,52% contra 1,09% em Q3/2026) sem mexer na inclinação. Preço: rótulo de semana em espaçamento irregular · a semana curta é mais estreita porque tem menos dia, o que é honesto. `anchorFor` tira o par apertado de cima do vizinho (ancora pra fora em vez de centrar) e **nenhuma semana perde o botão**, que é o caminho de teclado do drill-down. O hover virou "ponto mais próximo" em vez de `round(frac * (n-1))`, senão o clique na semana estreita abriria a vizinha.
- **A Referência não é arredondada, e isso é o ponto** (19/08/2026). Ela era `Math.round`ada por dia, e num ciclo de 91 dias os passos saíam desiguais: o dia 15 dava 16,48% → 16 e o dia 16 dava 17,58% → 18, então o primeiro passo valia 2 pontos e os seguintes 1 · a "reta" ganhava um joelho visível no segundo dia do zoom. `referenceAt` devolve fração e quem arredonda é a EXIBIÇÃO (tooltip e ticks). O denominador passou a ser o total de dias CONTADOS do ciclo, não `totalWeeks * 7` · com 7 fixo a reta batia 100% um dia antes do fim.
- **Duas séries, duas origens · de propósito**. *Referência* é EXATA (a reta 0→100% do ciclo avaliada por dia contado · só aritmética das datas). *Realizado* é **ancorado na curva semanal**: sai do valor do fim da semana anterior e termina exatamente no valor daquela semana no gráfico do ciclo, distribuindo o avanço pelos dias em que houve check-in de verdade (peso = quantos check-ins caíram no dia). Semana sem check-in cai em distribuição igual **entre os dias daquela semana** (não `1/7` fixo · a semana recortada é curta, e dividir por 7 a faria terminar antes do valor do gráfico de cima) e o cabeçalho **avisa** ("Nenhum check-in nesta semana"). Ancorar nos extremos é o que impede o zoom de contradizer o gráfico de cima: enquanto o semanal for mock (`MOCK_WEEKLY_PROGRESS` · pendência "Burn-up real"), derivar o diário só dos check-ins mostraria outro número no mesmo ponto. A função lê o SEMANAL, não o mock · quando o burn-up virar real ela segue valendo sem mudança.
- **Eixo Y recortado no zoom** (`zoomDomain`): a semana inteira cabe em poucos pontos percentuais (ex. 33%→38%), então manter 0-100% desenharia duas retas coladas e o zoom não mostraria nada. Arredonda pra múltiplos de 5 com folga, mínimo de 10 pontos de altura, e os rótulos mostram o valor REAL (o corte fica explícito). No nível do ciclo o eixo continua 0-100%, que é o que torna ciclos comparáveis. `pct()` é a fonte única da escala · SVG, ticks, dots e tooltip passam por ela, senão discordariam entre si.
- **Realizado trunca em "hoje"** também no zoom (mesma regra do ciclo) e o marcador "Hoje" aparece no dia certo quando a semana aberta é a corrente.
- **Três caminhos de entrada/saída**: clique em qualquer ponto do plot (o índice sai do PRÓPRIO evento, não do último `mousemove` · senão um clique sem mover antes não abriria nada), rótulo do eixo X como `<button>` (o caminho de TECLADO · sem ele o drill-down só existiria pro mouse), e saída por "Voltar ao ciclo" ou `Esc`. S0 não é semana · fica como texto.
- **Reset ao trocar de ciclo vem do `key={activeCycle.id}`** no parent, não de `setState` em `useEffect` (ver `conventions/react-hooks.md`). A linha Realizado tem `key={zoomWeek ?? 'cycle'}` pra a animação de desenho rodar de novo a cada troca de nível.

### Cards de status seguem o recorte do drill-down (22/08/2026)

Dentro do zoom, os dois cards de "Status de KRs" (organizacional e por time) deixam de responder "quem está atualizado hoje" e passam a responder **"quem se moveu neste período"**.

- **Só time com check-in no período aparece.** Time parado não é linha com 0%, é linha que não existe naquele recorte · com todos na lista, a filtragem que o zoom promete não chegava nesses cards.
- **A métrica muda junto com a lista.** `computeTeamStatsV7` recebe `periodUpdatedRootKrIds` (opcional): presente, `updated` conta só esses ids e grupo sem nenhum sai. Filtrar as linhas e manter o `%` do ciclo mostraria time filtrado "porque se moveu" com 0% ao lado.
- **O subtítulo muda junto** (`% de KRs com check-in na S7` / `em quarta-feira, 19 de agosto`) · manter "na última semana" com a S3 aberta é legenda mentindo sobre o número.
- **Sem check-in em KR organizacional, o card organizacional é SUPRIMIDO** · não vira barra de 0% nem estado vazio. A pergunta dele é "quanto a organização se moveu"; sem movimento, não há o que responder.
- **O card de times, ao contrário, FICA** com "Nenhum time com check-in neste período." A coluna de status passou a depender de o ciclo ter OKR de time (`hasTeamOkrs`), não de sobrar grupo com stat: amarrada à contagem, uma semana parada fazia os dois cards desaparecerem e a Saúde do Ciclo ocupar a linha inteira · o layout pulava por falta de dado, não por falta de time.
- **Check-in de sub-KR sobe pro KR de origem** (`rootKrIdsOf`) · o status por time conta KRs RAIZ e o check-in acontece na folha; sem subir, sub-KR atualizado não marcava time nenhum. É a mesma consolidação que o Provider faz no `lastCheckinDate`, refeita por id porque aqui o recorte é de período.
- **Uma conta só**: o insumo vem do mesmo `computeWeekUpdates` que alimenta a lista de baixo (agora calculado uma vez e reusado) · duas contagens de "quem andou" divergiriam na primeira mudança de regra.

⚠️ O filtro de setor (chip da toolbar) NÃO é limpo quando o time sai da lista no recorte · o recorte continua valendo e a saída é o ✕ do chip, como em qualquer outro caso.

### Terceiro nível · dia recorta a lista (20/08/2026)

Dentro do zoom, clicar num DIA filtra "KRs atualizados na semana" nos check-ins daquele dia. O drill-down completo é **ciclo → semana → dia**, e o que muda a cada degrau é a pergunta da lista de baixo: quem não atualizou → o que andou na semana → o que andou naquele dia.

- **O dia NÃO muda o gráfico** · a série continua sendo a da semana. Recortar o plot num único dia deixaria dois pontos na tela e mataria a leitura de cadência, que é justamente o que o zoom existe pra mostrar. O dia é recorte da LISTA, sinalizado no gráfico por linha brand tracejada (`.chartV7SelectedDayLine`) + rótulo do eixo destacado (`.chartV7XAxisTickSelected`) + chip na barra do zoom.
- **O filtro mora em `computeWeekUpdates`**, como parâmetro `dayIndex` opcional: o conjunto `dayKeys` passa a ter um elemento e o resto da função não muda · `count` já conta os check-ins do dia sem nenhum `if` a mais. Ela também devolve `dayLabel`, e a tela lê essa resposta em vez de repetir a conta, pra que o título nunca anuncie um dia que a lista não filtrou.
- **Dia fora da grade é IGNORADO** (volta pra semana inteira), e não clampado como o índice da semana. A primeira e a última semana do ciclo são recortadas pelas datas dele, então têm menos de 7 dias · clampar mostraria o dado de um dia sob o rótulo de outro. Mentir sobre QUAL dia é pior que perder um nível.
- **Estado no parent** (`zoom: { cycleId, week, day }`), derivado na renderização como os outros recortes. Trocar de semana zera o dia: o índice é relativo à semana ("dia 2 da S7"), então herdá-lo apontaria pra outra data.
- **Toggle, e `Esc` volta UM nível** · clicar no dia já aberto limpa (mesma regra do filtro de setor: o gráfico é o liga/desliga do próprio recorte). Com dia aberto, `Esc` limpa o dia e mantém a semana; na semana inteira ele fecha o zoom. Desfazer os dois de uma vez obrigaria a reabrir a semana pra corrigir um clique de dia.
- **O plot virou clicável nos DOIS níveis** · antes ele parava de responder ao entrar no zoom (e a mão de clique desaparecia com o `chartV7PlotInnerZoomable` condicional). Agora clique no plot age no ponto sob o cursor em qualquer nível, e o rótulo do eixo segue como caminho de teclado · no nível diário com `aria-pressed`, porque ali ele é um toggle de recorte, não uma navegação.

## Configurações em três blocos (19/08/2026)

A aba tinha **seis `<h2>` para seis configurações de um item cada** · isso é lista com divisória, não agrupamento: a pessoa lia seis títulos pra achar um controle, e nada dizia o que andava junto. Pior, "Semana do ciclo" (nova) tinha caído no fim, longe de "Ciclo", que é o mesmo assunto.

Agora são três blocos, cada um respondendo uma pergunta diferente:

| Bloco | Pergunta | Contém |
| ---| ---| --- |
| **Ciclo** | quando | Semana do ciclo |
| **Check-in** | como se atualiza | Ativar notificações · Colaborador · Gestor · Nível de confiança |
| **Permissões e visibilidade** | quem pode, quem vê | Quem pode editar KRs · Status de KRs organizacionais na Overview |

A ordem segue dependência: sem ciclo definido, o resto não tem sobre o que incidir. Dentro do bloco Ciclo, a semana vem antes porque define o que o ciclo É, e "ciclos ocultos" só escolhe quais aparecem no seletor.

⚠️ **O botão Salvar VOLTOU** (decisão do PO, 15/09/2026 · reverte a de 19/08/2026, que o tinha removido em favor de gravação no ato). Gravação automática não é o comportamento padrão do produto, e uma tela de configuração que aplica sozinha não dá o momento de conferir o conjunto antes de valer.

- **Barra de ações fixa no rodapé da janela** (`.footerBar`, `position: fixed`), independente do scroll · a decisão de salvar não pode depender de rolar até o fim de uma tela longa. Botões à direita: **Voltar** (secundário) e **Salvar** (primário, na extremidade).
- **O Salvar nasce desabilitado** e só acende com alteração pendente. Aceso sem nada pra gravar, convida ao clique que não faz nada e deixa dúvida se salvou.
- **O `Voltar` devolve à aba de ORIGEM**, não a uma fixa · o `OkrsModuleContent` guarda `tabBeforeSettings` na entrada (e nunca a própria settings, senão voltar de Configurações levaria a Configurações). Sem origem registrada, cai na Overview.
- **As seis seções viraram CONTROLADAS** (`value`/`onChange`) e não leem mais o contexto · o rascunho vive todo no `OkrsSettingsTab`, num objeto só, pra o "sujo" ser uma comparação e não seis. A comparação é estrutural (`JSON.stringify`): os valores são objetos e arrays, e comparar identidade acenderia o Salvar sozinho a cada patch.
- **O rascunho nasce do contexto UMA vez** (inicializador do `useState`). Ressincronizar a cada render jogaria fora o que está sendo editado. A contrapartida aceita: mudança vinda de fora enquanto a aba está aberta não aparece, que é o comportamento certo de um formulário com Salvar.
- **"Reabilitar ciclos ocultos" segue IMEDIATO** e fora do rascunho · é ação, não configuração, e já tem confirmação própria por toast. Enfileirá-la no Salvar faria um botão que promete "reabilitar" não reabilitar nada.
- ⚠️ **Sair pela barra de abas descarta o rascunho em silêncio.** Não há guarda de alterações não salvas · decidir se entra (modal de confirmação) está em aberto.

**"Ciclos ocultos do seletor" SAIU de Configurações** (15/09/2026) e virou o seletor **Ciclos** da barra de ciclo da aba OKR, entre o anel de progresso e o seletor de ciclo (`CycleVisibilitySelect`). O rótulo não é "Visibilidade" porque a toolbar logo abaixo já tem um controle com esse nome (Meus OKRs / Encerrados / Excluídos) · dois rótulos iguais a poucos centímetros, governando coisas diferentes, é colisão garantida.

- **Foi pra perto do que ele desfaz.** O gesto de esconder é o X dentro do próprio dropdown de ciclo; quem escondeu sem querer procura o desfazer ali, não numa aba de configuração que talvez nem saiba que existe.
- **Só renderiza quando há ciclo escondido** · sem isso seria um segundo combobox vazio colado no de ciclo, confundindo os dois. Consequência aceita: quando aparece, empurra o seletor de ciclo pra direita. O estado é excepcional e transitório.
- **Painel com o Reabilitar no TOPO**, seguido dos ciclos com checkbox · fora da caixa o botão ficava órfão na barra e parecia uma terceira ação da toolbar; no topo do painel ele lê como "o que fazer com o que acabei de marcar". Desabilitado até haver marcação, e o rótulo carrega a contagem ("Reabilitar (2)").
- **Controle próprio, não o `MultiSelect` do DS** · ele não aceita item de AÇÃO no painel, e estilizar o do pacote daqui é proibido (invariante 12). Segue o mesmo padrão do `VisibilityFilter`, reusando `multi-select-filter.module.css`.
- **A marcação é cruzada com a lista viva na renderização**, não limpa por efeito (invariante 10) · reabilitar dois de três não deixa id fantasma apontando pra opção que sumiu.
- Ciclos **excluídos** (soft delete) continuam fora da lista · esses não voltam pelo seletor.
- Confirma pelo toast de sucesso que a aba OKR já tinha (`showSuccessToast`), nomeando o ciclo · não precisou de mecanismo novo.
- ⚠️ **A permissão fica em quem CHAMA** (`showCycleRestore` em `OkrsHierarchyTab`), não dentro do componente. Reabilitar segue a mesma regra de esconder · Administrador da conta apenas. O `hiddenDropdownCycleIds` é estado da CONTA e não de quem olha: sem a trava, um Gestor desfazia uma organização do seletor que só o Admin pôde fazer. O mesmo sinalizador governa o rótulo do seletor vizinho ("Vigente" com o controle, "Ciclo" sem ele) · com a trava só no componente, o Gestor leria "Vigente" sem nada ao lado pra contrastar. O `return null` interno virou rede de segurança, não a regra.
- O componente `SettingsHiddenCyclesSection` foi **deletado**, não desligado.

**Modelo de duas colunas** (11/09/2026 · só V5+). Rótulo do grupo à ESQUERDA (título + descrição), controles à direita, divisória entre grupos e sem cards · o mesmo padrão das Configurações de formulário do Desempenho, que é o da casa pra tela de configuração longa.

- **Por que a coluna e não o `<h2>` de largura inteira que existia antes**: com o título ocupando a linha toda, quem rola perde de vista a que grupo o controle pertence assim que o cabeçalho sai do topo. Na coluna ele acompanha o grupo inteiro.
- **As descrições são novas** · "Ciclo" sozinho não dizia o que estava em jogo ali, pelo mesmo motivo que os cards têm subtítulo.
- **O toggle passou a LIDERAR a linha** (`.settingRow` + `.settingRowControl`), invertendo o `space-between` que o ancorava à direita. Numa coluna de controles mais estreita o toggle na ponta ficava longe do rótulo que governa, e a distância variava com o tamanho do texto; liderando, a coluna de toggles alinha e o olho desce lendo só os estados. O `.settingRowControl` tem `min-height: 21px` pelo mesmo motivo do `.weekToggleControl`: o toggle tem 24px e a primeira linha de texto ~21px.
- **Controle que não é toggle empilha** (`.settingRowStack` · Semana do ciclo, Quem pode editar KRs) · Select e MultiSelect competiriam em largura com o rótulo se ficassem na linha.
- ⚠️ **Cada linha de toggle declara o controle DUAS vezes**, e só uma renderiza: liderando (V5+) ou à direita (v1 a v4). É o que mantém as duas apresentações sem um wrapper que precisaria saber de layout · não "limpar" a duplicação sem ler isto. As versões dormentes seguem com `<h2>` full-width e cards, que é a referência congelada do A/B.

**`SettingsGroupHeader`** virou função: o mesmo ternário `isV5` estava copiado seis vezes. Lembrete de que aqui `isV5` significa `v5 || v6 || v7`, e nesse ramo o cabeçalho **não** leva ícone · os ícones do lucide só aparecem em v1 a v4.

⚠️ **Os toggles "Contar sábado"/"Contar domingo" foram REMOVIDOS** (15/09/2026 · decisão do PO). A semana tem sempre os sete dias e o único parâmetro é o dia de abertura. Semana de cinco dias fazia o eixo do burn-up e o denominador da linha Referência medirem um calendário diferente do que a empresa usa, e o ganho não pagava a confusão. Saíram com eles `countsSaturday`/`countsSunday` do `WeekConfig`, o `dayCounts()` e o filtro de dia no `buildCycleWeekGrid` · o `.weekToggleControl` (que existia pra alinhar os dois toggles com o Select) ficou sem uso.

**O dia de abertura é também o dia de referência da NOTIFICAÇÃO** · a cadência de cada perfil é contada a partir dele, e o escalonamento do gestor (+2 semanal e quinzenal, +3 mensal · PRD §14) também. Por isso os hints fixos do `FREQUENCY_OPTIONS` (`hintCollaborator`/`hintLeader`) saíram e viraram `frequencyHint(freq, profile, startsOn)`: o texto agora nomeia o dia ("na segunda-feira") em vez de só o intervalo. O mensal não nomeia dia da semana de propósito · cai no primeiro dia do mês, que muda de dia a cada mês.

**Rótulo do toggle de status organizacional é o nome do card, por extenso** (08/09/2026): "Mostrar Status de KRs Organizacionais a todos os perfis", e não "Mostrar a todos os perfis". Dentro do bloco "Permissões e visibilidade" o rótulo curto não dizia mostrar O QUÊ · quem lia a tela de cima a baixo só descobria pelo texto de apoio. O mesmo rótulo é citado no PRD §26.4 e na HU 86ake92ej (fluxo, flag e Gherkin) · os quatro precisam falar a mesma frase.

## Paginação sempre presente na Overview (19/08/2026)

Os pagers dos cards da Overview eram condicionais (`totalPages > 1 && <Pagination/>`). Como os cards ficam **lado a lado**, o pager aparecendo num e faltando no outro desalinhava o rodapé dos dois, e a altura do card mudava conforme o filtro. Agora ele fica sempre, mostrando "1".

Não há promessa falsa de navegação: o `Pagination` do DS já desabilita "Anterior" em `page <= 1` e "Próximo" em `page >= totalPages`, então com uma página só os dois botões nascem inertes · não foi preciso passar `disabled` nem estilizar nada localmente.

Vale no **V7**. Nas versões antigas o pager segue condicional (`isV7 || totalPages > 1`) porque elas são referência congelada do teste A/B. O card de times das versões antigas não foi tocado.

## Setor como FILTRO da Overview (19/08/2026 · organização entrou em 22/08/2026)

Clicar num setor no "Status de KRs atualizados por time" recorta a tela. **Clicar em "Organização" no card de KRs organizacionais faz o mesmo**, recortando nos OKRs de Organização. O gráfico deixou de ser só medida e virou controle · era o único lugar da Overview que já listava os setores, e ler "Marketing 0%" sem poder perguntar "0% do quê?" deixava a investigação na mão do usuário.

- **`teamGroupKey` é a fonte única** do que é um grupo. A barra e o recorte têm que concordar sobre o que é "Marketing", e duas cópias da regra divergiriam no primeiro squad renomeado. Ela recebe `cycleOkrs` INTEIRO mesmo quando já se está filtrando · é essa lista que enumera "Squad 1/2/...", e passar a filtrada renumeraria os squads a cada clique, fazendo o filtro apontar pra um grupo diferente do que o gráfico mostra.
- **Clicar no setor ativo limpa.** O gráfico é o liga/desliga do próprio recorte · sem isso a única saída seria o ✕ do chip, longe de onde a pessoa clicou. `aria-pressed`, não `aria-selected`: é toggle, não seleção de lista.
- **O recorte se anuncia na TOOLBAR** (chip "Setor: X ✕"), e não só na linha destacada: a lista de times vive na coluna da direita, e rolar a página esconderia o motivo de a tela estar curta. O chip fica no MESMO cluster do Filtro Smart, à esquerda dele: como irmão solto numa toolbar `space-between` ele caía no meio da barra, longe do controle com que se parece. Juntos leem como um grupo · o que ESTÁ filtrando, seguido do que abre mais filtro.
- **Guarda o `cycleId` junto e é derivado na renderização**, igual ao zoom da semana · setor é rótulo, e um ciclo pode não ter o mesmo conjunto de times do anterior. Filtro herdado esvaziaria a tela sem explicar por quê.
- **O que o recorte alcança**: "KRs sem atualização", "Responsáveis por KRs sem atualização", "Meta consolidada por colaborador" e, por consequência, "KRs atualizados na semana" (ele deriva da mesma base).
- **O que ele NÃO alcança, e por quê**: o burn-up "Saúde do Ciclo". A série semanal dele ainda é `MOCK_WEEKLY_PROGRESS` (ver pendência "Burn-up real"), então filtrar produziria a trajetória da organização terminando num número de setor · pior que não filtrar, porque pareceria dado do setor. O subtítulo segue dizendo "Média de OKRs organizacionais", que é o que ele é. **Quando o burn-up virar real, este é o primeiro lugar a revisitar.** Os dois cards de status também ficam globais: eles são a régua contra a qual o recorte se compara (inclusive o organizacional, que agora É clicável · ele filtra a tela sem se filtrar a si mesmo).
- **O card organizacional também é alvo** (22/08/2026) · "Organização" é um grupo como qualquer outro pro `teamGroupKey`, então o mesmo `toggleTeamFilter` serve e nenhuma regra nova entrou. Era só letreiro, e a barra parece alvo (as de time são): clicar não fazia nada. Com ele, o chip diz **"Organização"** e não "Setor: Organização" · organização não é setor. O rótulo virou `ORG_GROUP_LABEL` (exportado de `logic/teams.ts`) porque agora é VALOR comparado fora do produtor · string solta em cada consumidor quebra quieto no dia em que o rótulo muda.
- **Só o V7 filtra** · as versões antigas são referência congelada do teste A/B, e dar comportamento novo a elas apagaria o que se compara. `TeamStatusList` sem `onSelect` continua sendo letreiro · hoje nenhum card do V7 usa esse modo, mas é o que mantém o componente reusável em card de leitura pura.

## Zoom da semana muda a Overview inteira (19/08/2026)

Abrir uma semana no burn-up deixou de ser assunto só do gráfico · o estado `zoomWeek` **subiu** do `BurnUpChartV7` pro `OkrsOverviewTab` (o gráfico virou controlado, com `zoomWeek`/`onZoomWeek`). Com o estado no filho, o pai teria que adivinhar o que ele está mostrando.

- **O zoom guarda o `cycleId` junto da semana** e é derivado na renderização (`zoom.cycleId === activeCycle.id ? zoom.week : null`). Trocar de ciclo zera sozinho, sem `setState` em `useEffect` · e a S14 de um trimestre não é a S14 do outro, então herdar o número abriria semana que talvez não exista na grade nova.
- **Os dois cards de pessoas escorregam pra cima** (`.weekCollapsible` / `.weekCollapsed`). Eles falam do CICLO (quem está devendo, quanto cada um consolidou) e dentro de uma semana responderiam pergunta que ninguém fez ali. Colapsa por `grid-template-rows: 1fr → 0fr` com o elemento MONTADO, em vez de desmontar: desmontar não dá pra animar sem timer, e timer seria estado duplicado do zoom. `inert` no wrapper tira do foco e da árvore de acessibilidade · sem ele o conteúdo colapsado seguiria tabulável. O `margin-bottom` negativo existe porque `.body` é flex com `gap`, e item de altura zero ainda consome um gap.
- **A lista de baixo troca de PERGUNTA, não de lugar.** O mesmo card vira "KRs atualizados na semana" (`computeWeekUpdates` + `UpdatedKrCard`). Trocar de card faria a resposta aparecer em outro ponto da página e o olho teria que procurar. Um item por KR, no ÚLTIMO check-in dele na semana · com um item por check-in a lista deixaria de ser "quais KRs andaram" e viraria extrato. Mesma base de visibilidade e mesma busca das pendências, senão buscar "churn" mostraria um conjunto no ciclo e outro na semana. Check-in em dia não contado (sábado, com o fim de semana desligado) fica fora, pela mesma razão que ele não entra no denominador da Referência. O `UpdatedKrCard` também abre o detalhe por **botão** (nunca pelo card), pra que entrar no zoom não mude a regra de interação no meio da leitura · a quarta coluna de `.updatedRight` tem os mesmos 104px do botão do card de pendência. ⚠️ Consequência aceita: o "Detalhes" do card de atualizados alinha com a coluna do **Check-in** do card de pendência (as duas listas são ancoradas à direita, então o que coincide é a borda direita), ou seja, ele desloca ~117px ao entrar no zoom. A alternativa era reservar a coluna vazia do Check-in e deixar um vão de 104px em TODA linha da lista de atualizados, onde nenhuma linha tem check-in · vão permanente é pior que deslocamento na transição.
- **"Voltar ao ciclo" vive na linha da LEGENDA** (`.chartV7Header`, grid `1fr auto 1fr`). Em faixa própria ele empurrava o plot pra baixo só no zoom, e o gráfico mudava de altura ao entrar e sair. A coluna do meio não se move quando a da esquerda ganha conteúdo, então a legenda fica centrada com ou sem botão.
- **Colunas fixas no cluster da direita** (`.updatedRight`, grid `120px 44px 190px`). O card de pendência pode viver em flex porque o Check-in (largura estável) ancora a direita; aqui a direita termina em texto (valor + delta) cujo comprimento muda com a unidade, e em `justify-content: flex-end` só a borda direita coincidia · a barra e o % saíam de x diferente por linha. Travar esta coluna conserta o selo de data de graça: a coluna do meio da linha é `1fr`, e ela só tem largura constante se a da direita tiver.

## Overview · leitura de pessoas e ordenação (V7)

Ajustes de leitura da aba Overview na apresentação Nova (V7 · as outras versões seguem com o card único de status, preservado no `else`).

- **Ciclo 100% organizacional some com a coluna de status** · sem nenhum OKR de time (`teamOnlyStats.length === 0`), os DOIS cards saem e a Saúde do Ciclo ocupa a linha inteira (`.topGridFull` troca o `2fr 1fr` por `1fr`). Os cards existem pra comparar times entre si e contra a organização · sem times, um ficaria vazio e o outro repetiria em barra o que o burn-up já conta melhor. A regra vem antes do toggle de visibilidade: `showOrgStatus` depende de `showStatusColumn`. Vale só no V7 · o card único das versões antigas segue como era.
- **Toolbar do container** (`.overviewToolbar`, acima do `topGrid`): busca à esquerda (`Input` do DS, `type="search"`, teto de 420px) e **Filtro Smart** ancorado à direita. O botão saiu do header de "KRs sem atualização" · lá ele parecia filtrar só aquela lista, quando a intenção é a Overview inteira. Segue `disabled` (D12). Nas versões antigas nada muda: o botão continua no header do card e não há busca.
- **A busca filtra as LISTAS, não os gráficos** · casa sem caixa e sem acento (`createOverviewMatcher`) contra título do KR, responsável, gestor, título do OKR e time. "KRs sem atualização" é filtrado direto e "Responsáveis" é derivado DESSE recorte, então os dois cards nunca discordam (procurar "churn" mostra o KR e quem responde por ele). Gráficos ficam globais de propósito: são a leitura do ciclo inteiro, e encolher a base mudaria o significado do percentual. Os vazios trocam de texto quando há busca ativa ("Nenhum KR encontrado para esta busca"), senão diriam "Todos os KRs estão atualizados" para um filtro que só não achou nada.
- **Visibilidade do card organizacional é configurável** (`orgStatusVisibleToCollaborator` no `MetasContext` · `SettingsOrgStatusSection` na aba Configurações): o card mede disciplina de check-in dos OKRs da organização, resultado de ação de C-level/diretoria, e nem toda empresa quer isso aberto pro Colaborador · a transparência vira escolha. Desligado, o card fica **só para o Admin** · o Líder perde junto com o Colaborador (decisão do PO, 19/08/2026). Antes o toggle governava só o Colaborador, o que deixava o dado circulando numa camada que não responde por ele; "restrito" passou a querer dizer restrito a quem configura, e Admin é o único perfil que configura (a aba Configurações não existe para o Líder). O gate é `orgStatusVisibleToCollaborator || viewProfile === 'admin'`. Nasce LIGADO porque hoje o card já é visível pra todo mundo · inverter o default tiraria silenciosamente informação que o time já enxerga. Escondido, o card de times passa a 5 por página (`TEAMS_PER_PAGE = showOrgStatus ? 4 : 5`) e a Saúde do Ciclo encolhe junto sem código novo (o `flex: 1` do burn-up já resolve a altura).
- **Status de atualização quebrado em dois cards** (`styles/statusColumn` empilha os dois na coluna direita do `topGrid`): "Status de KRs Organizacionais atualizados" (só o grupo `Organização` · `!stat.isTeam`) e "Status de KRs atualizados por time" (só `isTeam`, **4/página** · o card divide a coluna com o organizacional, e a lista curta é o que mantém a altura pareada com a Saúde do Ciclo ao lado · nas versões antigas, com card único, segue 5). Misturados, a barra organizacional entrava na paginação e podia cair na página 2 · são duas perguntas diferentes (compromisso da empresa × saúde de cada time). O split é só de APRESENTAÇÃO: `computeTeamStatsV7` continua devolvendo os dois tipos na mesma lista.
- **`TeamStatusList` ganhou `emptyLabel`** · o card organizacional não pode dizer "Nenhum time com KRs neste ciclo".
- **Ordenação crescente opcional** (`OverviewSortToggle`) no card de times e no de Meta consolidada. Os DOIS nascem decrescentes (22/08/2026 · o de times saía na ordem de criação dos OKRs, que não diz nada a quem lê · card de barra é ranking, e ranking começa por quem está bem). Empate desempata por nome, senão a ordem entre dois times de mesmo % mudaria sozinha quando alguém criasse outro OKR. Ainda é um estado à parte e não um "inverter" puro: na meta consolidada o default fixa "Você" em primeiro. O rótulo do botão diz o que o CLIQUE faz (`Ordenar do menor para o maior` ↔ `Ordenar do maior para o menor`) · "Voltar à ordem padrão" só fazia sentido quando o default não era uma ordenação. Botão **só ícone** (`iconOnly` + `Tooltip` + `aria-label` + `aria-pressed`) · o header do card já tem título e subtítulo e o card de times é estreito. Crescente na meta consolidada **ignora o pin do "Você"** · quem pede menor→maior quer o ranking inteiro na ordem prometida. Ordenar sempre volta pra página 1 (a paginação fatia depois da ordenação).
- **`ResponsiblePendingCard` · identidade à esquerda**: avatar colado no nome do responsável e, na linha de baixo, `Gestor · <nome>` (peso de subtítulo, quando há um gestor só) + as badges de time. O stack de avatares que ficava à direita saiu: repetia o responsável (já nomeado na linha) e escondia o gestor atrás de um tooltip. A coluna de info do grid subiu de 180px para 260px pra caber avatar + duas linhas.
- **Chip de setor é sempre `Tag color="brand"`** (`ResponsiblePendingCard` e `PendingKrCard`) · a variante `purple`, usada antes pro OKR de time, resolve `--tag-bg: var(--sl-violet-50)` / `--tag-text: var(--sl-violet-700)` e esses tokens **não existem** nem no Nutshell nem no `@smartleader/ui` 0.22.0: o chip saía sem fundo e com a cor herdada, ou seja, texto solto onde deveria ter badge. Só "Organização" (brand) aparecia como badge. O gap é do DS e afeta qualquer consumidor do `Tag purple` (relacionado à pendência 8, do violet `#7a5af8`) · enquanto não for corrigido lá, não usar `purple` no módulo.

- **Burn-up acompanha a altura do card** · `.chartV7`/`.chartV7PlotColumn` viraram `flex: 1` e `.chartV7PlotArea` trocou `height: 280px` por `flex: 1` + `min-height: 280px`. O card da esquerda estica junto com a coluna de dois cards à direita (grid `stretch`), então a altura fixa deixava um vazio embaixo do gráfico. Só o layout muda: o SVG já usava `preserveAspectRatio="none"` e eixo Y, "Hoje", crosshair, dots e tooltip são posicionados em %, então tudo continua alinhado em qualquer altura.

- **"X dias sem atualização" centralizado** nos dois cards de lista (`responsibleCard` e `pendingCard`): a coluna do meio virou `1fr` e a da direita `auto` (`260px 1fr auto` · `420px 1fr auto`), com `justify-self: center` no badge · com a coluna do meio FIXA ele encostava à esquerda e toda a sobra caía antes do cluster da direita. O preço de `auto` na direita é que texto de largura variável desalinharia o CTA entre linhas · daí o `min-width` em `.responsibleCount` ("1 KR" × "3 KRs") e `.pendingPercent` ("0%" × "100%"). Mesmo motivo em `.pendingActions`, que virou `grid` de duas colunas FIXAS (`repeat(2, 104px)`): com o check-in bloqueado o Check-in não renderiza e a coluna vazia mantém o "Detalhes" no mesmo x · em `flex` o botão solto escorregava pra direita, justo onde nas outras linhas está o Check-in.

- **`PendingKrCard` · detalhe por BOTÃO, card inerte**: o caminho foi kebab de um item só ("Ver detalhes") → card inteiro clicável (`div role="button"`) → **botão "Detalhes" explícito**. O card clicável tinha dois custos: obrigava o Check-in a `stopPropagation` (senão registrar check-in abria o detalhe junto) e cobria o texto todo com uma área de clique invisível, sem dizer ao usuário onde clicar levava a quê. Com dois botões a hierarquia fica na tela. O `role`/`tabIndex`/`onKeyDown` e o `aria-label` do card saíram · o `aria-label` migrou pros botões (`Ver detalhes de <KR>` / `Fazer check-in de <KR>`), porque "Detalhes" repetido numa lista não diz de qual KR se trata. ⚠️ `cursor: pointer` e `:focus-visible` saíram de `.pendingCard` de vez: as duas listas que usam a classe (pendência e "atualizados na semana") abrem o detalhe por botão, então nenhuma delas é clicável como card. Uma variante `.pendingCardClickable` existiu por pouco tempo, enquanto só o `PendingKrCard` tinha botão · quando o `UpdatedKrCard` ganhou o dele, ela ficou sem usuário e foi removida. A linha abaixo do título ganhou avatar + nome do responsável ao lado da badge de setor, e os dois avatares que ficavam colados na barra de progresso saíram · diziam a mesma coisa e só sob hover. O card não recebe mais `manager` (o gestor aparece no detalhe).

- **"Visualizar" x "Detalhes" · o rótulo diz o que abre**: no `ResponsiblePendingCard` a ação abre a **lista** de KRs pendentes de uma pessoa, então é **Visualizar**. "Detalhes" (plural) é só onde existe UM objeto pra detalhar: o KR · vale pro `PendingKrCard`, pro `UpdatedKrCard` e pros KRs dentro do `ResponsibleDetailModal`. Dois botões com o mesmo rótulo abrindo coisas de natureza diferente é o que se está evitando.
- **CTA com ênfase por hover · regra dos cards de LISTA** (revista em 22/08/2026). O CTA nasce `secondary` e ganha ênfase quando a linha está sob o cursor. **Onde há UM botão** (`Visualizar` do `ResponsiblePendingCard`, `Detalhes` do `UpdatedKrCard`) ele vai direto pra `primary` · um degrau resolve, não há vizinho pra desambiguar. **Onde há DOIS lado a lado** (`PendingKrCard`: Detalhes + Check-in) só o **Check-in** participa da escalada, em quatro estados:

| # | Botão | Quando | Aparência |
| ---| ---| ---| --- |
| 1 | Detalhes | sempre | `secondary` do DS · copy e borda cinza |
| 2 | Detalhes | hover NELE | preenchimento cinza sutil · é o `:hover` nativo do `secondary`, sem código nosso |
| 3 | Check-in | hover na LINHA | `primary-outline` · copy e borda brand, sem preenchimento |
| 4 | Check-in | hover NELE | `primary` · azul preenchido |

⚠️ A borda do `primary-outline` é `--sl-brand-300` (leve) e **não** `--sl-brand-600`. Borda pesada puxaria atenção o suficiente pra engolir o sinal do vizinho, que é sutil (o preenchimento cinza do `.secondary:hover`) · a dupla precisa manter DOIS sinais legíveis ao mesmo tempo: "a ação é aqui" no Check-in e "você está em mim" no Detalhes. Decisão do PO em 22/08/2026, depois de considerar o peso 600 e recusar.

O Detalhes fica fora da escalada de propósito: o azul, mesmo só na borda, é o sinal de "a ação da linha é aqui", e a ação é o check-in · detalhar é consulta. Passou por um teste em que os dois acendiam juntos e o efeito foi o oposto do pretendido · com dois botões em azul a linha oferecia duas ações no mesmo peso, e o olho tinha que ler o texto dos dois pra decidir. O preenchimento é o sinal de "esta é A ação" · entregá-lo no hover da linha o dava antes de a pessoa escolher entre os dois. ⚠️ `primary-outline` **não existia no DS** e foi criada lá (`Button` do `@smartleader/ui`) · nada de CSS local imitando variante, ver `conventions/sml-ui-sync.md`. Nasceu como `secondary-color` (o nome do sistema de referência) e foi **renomeada**: o nome fazia parecer um segundo estado do secundário, quando o papel é o do PRIMÁRIO sem preenchimento · secundário ao lado significa outra coisa (alternativa, não a ação principal). Numa lista de 4+ cards, um botão azul cheio por linha faz todos competirem e nenhum lê como "a ação daqui". Estado local por card, alimentado por `onMouseEnter`/`onMouseLeave` **e** `onFocus`/`onBlur` · os de foco borbulham (focusin/focusout), então o teclado ganha os mesmos degraus. A regra NÃO vale no modal de responsável, onde cada KR tem dois botões e a hierarquia já é explícita (ver abaixo).
- **Card do KR no modal ganha a sombra de hover da Overview** (`0 4px 12px rgba(16,24,40,.06)` + `transition: box-shadow .15s`) · é a MESMA informação de KR pendente, só dentro do modal, então a linha sob o cursor responde igual à da tela. Terceira repetição desse valor no arquivo (`.pendingCard`, `.responsibleCard`, `.modalKrCard`) · na quarta, vira custom property local.
- **Cada KR do `ResponsibleDetailModal` tem DOIS botões**: **Detalhes** (`secondary` · abre o `KrDetailModalV7` EMPILHADO sobre este modal, via `onDetailKr` → `setDetailKr` no tab; o "Voltar" do detalhe devolve pro modal de responsável) e **Check-in** (`primary`). Sem ênfase por hover aqui · com dois botões a hierarquia já é explícita e trocar variante no hover só piscaria. As ações são o **rodapé do card**, no padrão de footer do DS (`actionsType: horizontalRight`): divisória de 1px separando do corpo, botões à DIREITA e na largura natural deles (~86px), respiro simétrico de 12px em volta da linha. Passaram por um período esticadas (`grid` de colunas `1fr`, cada botão em metade do card) · a 512px já eram largas e, com o modal em `xl` (720px), um "Check-in" de 350px lia como banner e não como ação. Largura natural também devolve a hierarquia pra variante (primary × secondary) em vez do tamanho. Com o check-in bloqueado, o Detalhes fica sozinho encostado à direita · sem `if` de layout.
### Squad não é setor de pessoa (22/08/2026)

`SECTORS` (logic/constants.ts) tem **"Squad"** como opção, e ela existe pro **OKR de time**: squad é multidisciplinar, não tem área única. O cadastro de colaborador reusou o mesmo valor num campo que significa outra coisa (a área DA PESSOA), e a Patrícia Gomes ficou registrada como `role: 'Líder de Squad', sector: 'Squad'`.

O sintoma apareceu só quando a identidade passou a mostrar cargo · setor: a tela dizia **"Líder de Squad · Squad 1"** como se squad fosse a área dela. Ela lidera a Squad 1, mas o cargo e o setor dela são **Gerente de Produto · Produto**.

Corrigido no cadastro. Com isso morreu um helper que só existia pra sustentar a premissa errada: `personSectorLabel(name, cycleOkrs)` traduzia o setor "Squad" de uma pessoa pro número do squad que ela lidera ("Squad 1"). Sem gente com setor "Squad", ele não tinha o que resolver · saiu, e o `PersonIdentity` perdeu de tabela a prop `okrs` (existia só pra alimentar ele). Menos plumbing em três call sites.

**Onde o squad aparece, então:** no **chip de time do KR** (header do card no modal de pendências, e chip da linha de "KRs sem atualização"), via `getTeamLabel` · lá o squad é o dono do OKR, e o número identifica qual. A pessoa segue com cargo e área próprios, que é o que ela é em qualquer squad que participe.

### Consolidado por colaborador · badges de time (20/08/2026)

"Responsáveis por KRs sem atualização" tem **uma linha por pessoa**, não por pessoa + time. A pergunta do card é "quem está devendo check-in, e quanto" · com a linha partida por time, a mesma pessoa era cobrada em dois lugares e nenhum dos dois dava o total dela.

| Regra | Por quê |
|---|---|
| `days` = MAIOR atraso da pessoa | é o pior caso que justifica a cobrança |
| `count` = total de KRs pendentes dela | é o número que o consolidado existe pra dar |
| `teams` ordenado por atraso (desc) | o time onde ela está mais parada tem que estar entre os 3 badges visíveis |
| Gestor só quando é **UM** | KRs de OKRs (ou de KRs de origem) diferentes têm gestores diferentes · com dois ou mais não existe "o gestor" desse recorte: escolher um seria arbitrário e listar todos competiria com os badges, que são o que de fato divide o consolidado |
| Gestor igual à própria pessoa não conta | ela não se cobra · e contá-lo criaria um "mais de um gestor" falso, suprimindo o nome do gestor de verdade |
| Máximo **3** badges · resto em `+N` | 3 é o que cabe ao lado do nome sem empurrar o gestor pra fora, e é onde a fileira de chips deixa de ser legível de relance |

O **`+N` abre no CLIQUE** (`Popover` do DS · fecha em click-outside/Esc, escapa de `overflow` por portal). Hover não serve: é uma lista pra LER, e tooltip que some ao mover o mouse obriga a reabrir. O chip do `+N` é neutro (cinza), não brand · ele não é um time, é a porta pros que sobraram.

⚠️ Efeito colateral bom: `Fernanda Alves` também perdeu o nome do gestor, e está certo · os dois KRs pendentes dela penduram em KRs de origem diferentes (`kr-5` → Julia Mendes, `kr-18` → Mariana Costa). A regra é sobre número de gestores, não sobre número de OKRs.

⚠️ Nenhuma pessoa do seed tem 4+ times, então o `+N` não aparece com o dado atual · foi verificado baixando `VISIBLE_TEAMS` pra 1 temporariamente. Pra exercitar em teste de usabilidade, o seed precisa de uma pessoa com KR pendente em 4 times.

- **`ResponsibleDetailModal` · Responsável/Gestor migrou pro CARD do KR** (20/08/2026). Existia um par Responsável/Gestor num bloco único no topo do modal, reusando as classes do detalhe do KR. Ele saiu de lá junto com a consolidação (o modal é sobre uma pessoa que pode ter vários gestores · uma barra no topo teria que escolher um ou listar todos) e voltou **inline em cada card**, entre a barra de progresso e os botões: ali cada KR diz quem cobra o SEU check-in, que é o dado que varia. O par fica em duas colunas de `1fr`, então cai sempre no mesmo x independente do tamanho do nome · em flex com gap fixo a coluna do gestor caía onde o nome do responsável terminava. ⚠️ Ele nasceu espelhando o `.modalKrActions` (que também era `1fr 1fr`) pra o "Gestor do KR" alinhar com o Check-in · desde que as ações viraram rodapé à direita, as duas linhas não se alinham mais, e não devem: o par é conteúdo, os botões são rodapé. Rótulo na linha DE CIMA, reusando o `detailFieldLabel` do detalhe do KR (mesma caixa-alta e mesmo peso · o espaçamento é o `margin-bottom` dele, por isso o item não tem `gap`). O gestor chega por predicado `managerForKr` (mesmo padrão do `canCheckIn`) e não como campo pronto · a conta vive no `getManagerForKr` do parent, e duplicá-la no modal daria duas versões da regra. Sem gestor, ou gestor = a própria pessoa (KR de topo), a coluna não renderiza · nada de "Gestor ·" vazio. As duas colunas usam o `PersonIdentity` (nome, cargo, setor · líder direto no tooltip). ⚠️ O "Responsável" repete o nome do título em toda linha (a lista é de uma pessoa só) · fica porque o par Responsável/Gestor é o idioma do módulo, mas é o primeiro candidato a sair se a linha ficar apertada. Sobrou o subtítulo, que nomeia o time quando é UM (`Produto · 2 KRs sem atualização`) e conta quando são vários (`2 times · 2 KRs sem atualização`) · emendar 4 nomes ali quebra a linha e ainda assim não diz quem é quem. Foram removidos com o bloco: `Avatar`, `getAvatarUrl`, `getInitials`, o import de `krStyles` e a classe `.modalOwnership`.

## Administrador comum · perfil com recorte por unidade (15/09/2026)

Perfil novo entre o **Administrador** (conta inteira) e o **Líder**: administra as mesmas telas do Admin, mas só enxerga **a própria unidade**.

- **`unit` entrou no `CollaboratorMeta`** das 18 pessoas do seed, com rótulos no formato do módulo de Recrutamento ("São Paulo · Morumbi"). Três unidades e não as dez da lista de lá · com 18 pessoas, dez deixariam 1 ou 2 em cada e o recorte não teria o que demonstrar. Distribuição por setor: **Morumbi** (Diretoria, Produto, Tecnologia) · **Paulista** (Marketing, Comercial) · **Curitiba · Batel** (CS, Suporte).
- ⚠️ **`unit` não é `sector`** · setor é a ÁREA e atravessa unidades; unidade é o ENDEREÇO. Fundir os dois faria a tela mentir no primeiro time distribuído.
- ⚠️ **Não confundir com `UnitSelect`**, que é **unidade de MEDIDA** do KR (%, R$, Kg). Mesma palavra, assuntos diferentes.
- **Persona: Tatiane Ramos** (Curitiba · Batel). Escolhida por estar numa unidade SEM Diretoria e sem os OKRs de Organização · numa unidade que tivesse tudo, o recorte coincidiria com "tudo" e o protótipo não provaria nada.
- **O recorte é por unidade do RESPONSÁVEL do KR** e vive em dois lugares que precisam concordar: `computeMetasVisibility` (árvore) e `overviewVisibleKrIds` (Overview). A Overview é onde um vazamento apareceria primeiro, porque ela lista PESSOAS e não só KRs · foi exatamente o que aconteceu na primeira versão, que só recortava a árvore.
- **OKRs de Organização continuam visíveis** · são o compromisso da empresa inteira e a régua contra a qual a unidade se compara. O que some é o KR de gente de outra unidade.
- **O que ele NÃO faz**, porque é administração da CONTA e não da unidade: CRUD de ciclo, esconder e reabilitar ciclo no seletor, criar unidade de medida, moderar comentário de análise de terceiro, e ver o card de status organizacional quando ele está restrito. Esses gates testam `viewProfile === 'admin'` (via `isAllAccessView` ou direto) e continuaram corretos sem mudança.
- ⚠️ **A aba Configurações ele TEM**, com escopo de unidade, desde que a conta mantenha `unitAdminCanConfigure` ligado · ver a seção "Configurações em dois níveis". Esta linha já disse o contrário; se reaparecer assim em algum doc, está velha.
- ⚠️ **O card de status organizacional restrito some para ele também** (`viewProfile === 'admin'` em `OkrsOverviewTab`), apesar de ser ele quem liga e desliga esse toggle para a unidade. Incoerência conhecida, aguardando decisão do PO · o card [86ake92ej](https://app.clickup.com/t/86ake92ej) diz "perfis administradores".
- **Ele ANALISA check-in dentro da unidade** (20/09/2026 · decisão do PO): marca "Resultado não aceito" e comenta na thread, como o Gestor que gerencia o KR. `canReviewCheckIn` ganhou um ramo próprio, recortado pela unidade do RESPONSÁVEL · o mesmo critério da árvore e da Overview, senão ele analisaria KR que a tela dele nem lista. A gestão é em camadas: ele responde pela unidade como o Admin da conta responde por todas. ⚠️ **As camadas se cruzam, não se aninham** · ele alcança um KR de Organização cujo gestor é a Diretoria, de outra unidade, porque o alcance vem do responsável e não do gestor. Antes ele caía no corte "só líderes analisam" e ficava sem porta, o que era incoerente com ele já DECLARAR nível de confiança nos mesmos KRs (`canCheckInKr` sempre o liberou).
- **"Administrador comum" entrou em "Quem pode editar KRs"**, marcado por padrão e desmarcável · é administração delegada, e nem toda organização quer que ele mexa em KR. O "Administrador" da conta segue fixo.

### ⚠️ Ele é um PONTO DE VISTA do módulo, não um perfil global (26/10/2026)

Até 26/10 ele era um `ProfileRole` de verdade: entrava no `ProfileContext`, recebia **o menu inteiro do Admin** (`navigation/index.ts`), o catálogo da SIA e as três listas de troca de perfil. **Foi desfeito.** Hoje ele nasce do seletor no topo do módulo, ao lado de onde o Líder escolhe Org/Time:

- `MetasViewSelectionContext` guarda os dois eixos · `leaderView` (`org`/`team`) e `adminView` (`account`/`unit`). Nunca aparecem juntos: o seletor troca de conjunto conforme o perfil global.
- `resolveViewProfile(profile, leaderView, adminView)` é quem cria `'admin-unit'`, e ele só existe como `MetasViewProfile`. O resto do app não sabe que existe.

**Por que desfizemos.** Perfil global dirige o MENU, e o menu do Admin leva a telas que o app inteiro resolve com `=== 'admin'` · Loja, Treinamento/Studio, Desempenho, Início, Configurações da Organização, Central de Notificações, Feedback, Pesquisas. Com o perfil global, metade do menu dele abria tela de colaborador ou nada, e consertar isso é **decisão de produto para o app todo**, não do módulo de OKR. Virou view: o perfil global continua `admin`, aqueles gates voltam a responder `true` e a pergunta deixa de existir.

**Efeito colateral que isso cobra**, e que também foi desfeito: o Turnover tinha ganhado `admin-unit` em `TurnoverViewerProfile` **só** porque o menu do Admin o colocava lá, lendo a conta inteira (o módulo não tem unidade no modelo de dados). Sem o perfil global, a pergunta não se faz.

⚠️ **Na produção, "Administrador comum" É um perfil de verdade.** Aqui ele é seletor pelo mesmo motivo do Líder de Org/Time: o protótipo não tem identidade, então não dá para derivar a unidade de quem entrou. Quem implementar cria o perfil para valer, resolve a unidade pelo usuário autenticado, **e aí precisa responder aos 8 gates `=== 'admin'` acima** · o seletor some.

⚠️ **Trocar de visão NÃO remonta o módulo** (antes, trocar de perfil remontava). A aba Configurações leva `key={viewProfile}` por isso: o rascunho dela nasce do contexto uma vez só, e sem a chave o Administrador comum herdaria o rascunho pela metade do Administrador.

**Se um dia virar perfil global mesmo**, três armadilhas que já pegamos uma vez:

1. **`getStoredProfile` tem uma lista fixa de perfis** e engole em silêncio qualquer valor fora dela, devolvendo `admin`. O perfil novo "funciona" mas nunca é assumido.
2. **Há QUATRO declarações locais de `ProfileRole`** copiadas à mão (`ProfileSwitchModal`, `DevFloatingBar`, `WhiteboardWelcomeModal` e `navigation/index.ts`), sombreando a canônica do `ProfileContext`.
3. **`WhiteboardWelcomeModal` tem a própria lista de perfis, escrita à mão** · não deriva de `ALL_PROFILES` como o `ProfileSwitchModal`, então todo perfil novo precisa ser acrescentado nos DOIS lugares.

## Justificativa mínima do nível de confiança (15/09/2026)

Terceira configuração de confiança, **aninhada sob "Justificativa obrigatória"**: exige conteúdo de verdade, e não só que o campo esteja preenchido.

⚠️ **É porte da branch `feat/avaliacao-justificativa-minima`** (`shared/desempenho/data/justification.ts`, card ClickUp 86ajj991r). Regras, números e mensagens são os MESMOS de lá de propósito · a mesma exigência escrita de dois jeitos em dois módulos é o começo de duas regras diferentes. **Quando aquela branch entrar na main, `logic/justification.ts` daqui vira duplicata** e o certo é promover o módulo a compartilhado, apagando um dos dois.

- **Duas regras**: mínimo de **10 letras** (pontuação, números e espaços não contam) e no máximo **4 caracteres idênticos em sequência**. A primeira sozinha deixaria passar `----------`; a segunda existe porque a primeira sozinha deixaria passar `aaaaaaaaaa`.
- **Três mensagens diferentes, não uma** · quem encheu com traço ouve "Impute inválido · mínimo de 10 letras", quem repetiu letra ouve sobre repetição, e quem só escreveu pouco ouve o mínimo. "Justificativa inválida" obrigaria a pessoa a adivinhar qual é o problema.
- **O contador conta LETRAS, não caracteres** · diria "10" para dez traços e contradiria a regra que ele existe para ensinar.
- **O controle SOME quando a obrigatoriedade está desligada**, em vez de esmaecer como os outros dependentes da tela. Esmaecido, ocuparia uma linha permanente anunciando uma regra sem sobre o que incidir · "conteúdo mínimo" numa justificativa que pode nem existir não quer dizer nada.
- **A dependência é repetida no modal** (`minimum = required && justificationMinimum`) · um estado salvo antigo com mínimo ligado e obrigatoriedade desligada travaria o Salvar sem que a tela de config mostrasse o porquê.
- **O erro só aparece depois de tocar o campo**; antes disso o hint ensina a regra em peso de metadado (`.fieldHint`), não em vermelho.

Casos verificados no browser, com os dois toggles ligados: `----------` barra por impute inválido · `aaaaaaaaaa` barra por repetição · 8 letras barra por mínimo · "Time sem capacidade" libera e mostra "17 letras · mínimo atingido".

## Configurações em dois níveis · conta e unidade (15/09/2026)

O **Administrador comum** tem a aba Configurações, mas o que ele muda vale só para a unidade dele.

- **Padrão da conta + override por unidade** (`logic/unitSettings.ts`). Herança, não cópia: unidade que nunca foi tocada segue o padrão, então mudar o padrão alcança quem não se pronunciou · com cópia na criação, o Admin da conta perderia o leme.
- **Quem lê recebe o valor JÁ RESOLVIDO** para a unidade de quem está olhando · é por isso que os nomes expostos pelo contexto (`notificationSettings`, `krEditRoles`, `confidenceSettings`, `orgStatusVisibleToCollaborator`) continuam os mesmos e **nenhum consumidor mudou**. Só a aba de Configurações sabe que existem dois níveis, porque é ela que escolhe onde gravar.
- **Resolve pelo LEITOR**, não pela unidade do KR · uma regra só, e a tela inteira fala do mesmo conjunto. ⚠️ Aberto: a cadência que define o *status* de um KR seria mais fiel se viesse da unidade do RESPONSÁVEL dele, não de quem olha. Vale revisitar quando a regra de status por cadência for implementada de fato.

### A semana é uma configuração só, e da conta

"Semana do ciclo" (`weekConfig.startsOn`) responde a **duas** perguntas com **um** seletor: em que dia a semana abre e em que dia a cobrança do check-in sai.

- **É da CONTA, não da unidade** · é o eixo da Saúde do Ciclo, que mede a média de OKRs organizacionais e é um só. Com semanas diferentes por unidade, o mesmo "S7" apontaria períodos diferentes conforme quem olha.
- **O Admin comum vê a semana em `readOnly`**, com aviso de que é da conta · ela explica o gráfico que ele lê, mas não é dele para mudar.
- **O padrão é segunda-feira** (`DEFAULT_WEEK_CONFIG.startsOn = 1`) · cobrar num domingo não faz sentido para ninguém.
- **A prévia diz as duas coisas**: "A semana vai de segunda-feira a domingo · a cobrança do check-in sai no primeiro dia dela (segunda-feira)". Dizê-las juntas evita que alguém procure um seletor que deliberadamente não existe.

⚠️ **Houve por algumas horas um `checkInDay` separado** (15/09/2026), com nível de unidade, justificado por "uma operação de loja e uma de matriz não precisam ser cobradas na mesma manhã". Saiu no mesmo dia, por decisão do PO: eram a mesma pergunta em roupas diferentes · a semana começa no dia em que se cobra o que a semana anterior entregou, e duas perguntas parecidas na mesma tela custavam mais que a flexibilidade. **Consequência aceita**: o dia da cobrança é da conta, não da unidade.

### A chave de delegação

- **`unitAdminCanConfigure`** · toggle em "Permissões e visibilidade", visível **só para o Admin da conta**. Desligado, a aba Configurações **não aparece** para o Admin comum · mostrar uma tela inteira em leitura é pior que não mostrar.
- ⚠️ **Vive só no nível da conta**, nunca em `UnitSettings`. Se fosse overridável por unidade, o Admin comum se religaria sozinho e a chave deixaria de ser chave.
- ⚠️ **Fica FORA do rascunho do Salvar**, ao contrário de todo o resto da aba · é chave de acesso, não configuração de operação. Enfileirá-la deixaria a tela em estado "vou perder o acesso quando salvar".
- O toggle não aparece para o próprio Admin comum · seria a chave da própria porta, e desligá-la o trancaria do lado de fora sem conseguir voltar.

⚠️ **`MetasProvider` fica DENTRO do `MetasViewSelectionProvider`** (ver `src/modules/shared/okrs/index.tsx`) · o `viewerUnit` depende do `viewProfile`, e o Administrador comum é uma sub-escolha do perfil Admin, não um perfil global · não dá pra ler de `useProfile`. A ordem inverteu em 26/10/2026, quando ele deixou de ser `ProfileRole`; o doc antigo dizia o contrário por isso. Não reordenar.

## Relatórios · toolbar e ações (08/09/2026)

A aba tem dois níveis: lista de tipos (`ReportTypesList`) e a tabela do tipo escolhido. Três tipos, cada um com o seu modelo · **Colaborador** (`ReportTableModel`), **Time** (`ReportTeamTableModel`) e **Completo do Ciclo** (`ReportCycleTableModel`).

**A toolbar concentra os quatro controles do relatório**: busca (elástica) · seletor de ciclo · Baixar Relatório · visibilidade das colunas.

- **O Filtro Smart saiu e virou seletor de ciclo.** Ele nascia `disabled` (D12) e ocupava a única âncora à direita da toolbar. Ciclo é a pergunta que todo relatório precisa responder antes de qualquer filtro, e não havia onde perguntá-la · a aba herdava o ciclo sem dizer qual era. O Filtro Smart **continua** na Overview e na aba OKR; saiu só daqui.
- **O seletor grava o `activeCycleId` do contexto**, o mesmo da aba OKR · o ciclo é do MÓDULO, não da aba. Com estado próprio, trocar aqui e voltar pra OKR levaria a pessoa pra outro ciclo sem aviso.
- Três diferenças em relação ao seletor da aba OKR, todas deliberadas: **sem o X** de remover do dropdown (aquilo é CRUD de ciclo, e Relatórios é leitura) · **encerrado não sai em cinza** (lá o cinza quer dizer "fechado pra entrada de dados"; aqui tudo é leitura, e o encerrado é justamente o mais relatado) · **standby fica fora** (ciclo que não começou não tem check-in, e o relatório sairia vazio sem nada explicando por quê · a aba OKR tem o `CycleStandbyBanner` pra isso, Relatórios não tem).
- **No Relatório Completo do Ciclo o seletor não aparece** · aquele relatório é uma linha POR CICLO, existe pra comparar os ciclos entre si, e recortar num só esvaziaria a própria pergunta. A busca ocupa a toolbar inteira sozinha, sem código novo: o `flex: 1` do `.toolbarSearchWrapper` já faz isso quando o irmão sai.
- **Baixar Relatório e visibilidade das colunas subiram do header do card pra toolbar.** Estavam no `actions` do `TableCardHeader`, duplicados nos TRÊS modelos: são ações do RELATÓRIO inteiro, não daquela tabela, e no header competiam com o título e a contagem de linhas. Agora existem uma vez só, no `OkrsReportsTab`. Saíram com eles a prop `onOpenColumns` dos três modelos e os imports de `Button`/`Download`/`SlidersHorizontal`.
- **`.toolbarIconBtn` tem 40px, e não os 36px do antigo `.iconBtn`** · na toolbar ele divide a linha com a busca e o seletor, que têm 40. Mesmo raciocínio do `.weekToggleControl` das Configurações: quem fica lado a lado alinha pela altura do controle, não pelo topo. O `.iconBtn` do `reportTableModel.module.css` ficou morto e foi removido.

⚠️ **`ConfirmDeleteReportModal` existe e não é importado em lugar nenhum** · código morto desde antes desta rodada. Ou entra num fluxo de excluir relatório salvo, ou sai.

⚠️ **A coluna Status do Relatório Completo do Ciclo mostra ciclo em standby como "Encerrado"** · o `render` só testa `status === 'active'` e joga todo o resto em "Encerrado". Fica visível ao lado do seletor, que corretamente omite o standby. Pendência conhecida, ainda não corrigida.

⚠️ **A aba inteira não tem HU.** O épico 9 (`86agmy25c` · Relatório e histórico) segue em `discovery` com duas histórias cruas, e ambas falam só de **exportar .xlsx** · a tela de consulta (tipos, três tabelas, colunas, busca) nunca foi especificada. O PRD §22 também descreve só a exportação. Mesmo padrão do gap que a HU de Configurações fechou.

## Filtro Smart · dimensões × valores (09/09/2026)

O botão "Filtro Smart" / "Smartfilter" da Overview e da aba OKR deixou de ser placeholder (D12) e abre um painel de recorte em popover.

**Container do DS, interação do Metas V2.** A casca é o `SmartFilter` do `@smartleader/ui` (legacy · traz cabeçalho, corpo e rodapé tokenizados); a navegação em DOIS NÍVEIS é portada do Smart Filter da Distribuição (`admin/goals/components/distribution/SmartFilter.tsx` na branch `feat/metas-v2`).

⚠️ **O `SmartFilter.css` do DS estava quebrado** · foi escrito com a nomenclatura antiga de tokens (`--sl-color-base-white`, `--sl-color-gray-light-mode-*`) que nem `tokens.css` nem `legacy-tokens.css` emitem. Como `border: 1px solid var(--token-inexistente)` invalida a declaração inteira, o painel renderizava sem fundo, sem bordas e sem separação entre seções. Corrigido no `sml-ui` pros tokens vigentes · o dark mode veio junto, porque `--sl-bg-*`/`--sl-text-*`/`--sl-border-*` já têm valor nos dois temas e o conjunto antigo era light-only. **Não usar as outras classes `sl-color-gray-light-mode-*` do legacy sem conferir**: o mesmo buraco afeta qualquer componente daquela pasta (relacionado ao gap do `Tag purple`).

- **Modelo de dimensões × valores** (`logic/smartFilter.ts`), e não um predicado com um campo por critério. Onze facetas em onze campos de tipos diferentes (lista, booleano, enum) obrigariam o painel a desenhar um controle por tipo. Com tudo reduzido a `Record<DimensionId, string[]>`, o painel é uma lista só e a regra de match é uma só.
- **As onze**: Status de atualização · Time/Setor · Responsável · Gestor do KR · Nível de confiança · Tipo de OKR · Desdobramento · Resultado · Escopo · Bloqueios · Situação.
- **Faceta vazia não restringe** · array vazio é "qualquer valor", não "nenhum valor". É o que faz o painel nascer sem esconder nada e o Limpar ser só voltar ao objeto vazio.
- **"Situação" é ADITIVA e avaliada primeiro** · encerrado e excluído saem por padrão, e nenhuma outra dimensão pode trazê-los de volta. Tratá-la como as demais faria "Status: Pendente" ressuscitar KR excluído.
- **Dois níveis, não as `SmartFilterSection` colapsáveis do DS** · as onze listas somam centenas de linhas e, mesmo colapsadas, o painel teria que rolar pra responder "o que está filtrado". A contagem de valores marcados viaja com a dimensão na lista de fora.
- **Aplicar é explícito** · o rascunho vive dentro do painel até o botão. Recalcular a cada clique mostraria quatro recortes que ninguém pediu. O Aplicar só existe DENTRO de uma dimensão · na lista de fora não há rascunho pendente.
- **Contagem por valor ignora o próprio recorte** · o número responde "quanto existe disso", não "quanto sobra do que já marquei". Com o recorte aplicado, marcar Marketing zeraria os outros times e o painel viraria beco sem saída.
- **Dimensões condicionais**: Nível de confiança some com a feature desligada em Configurações (filtrar por dado que a interface não mostra devolve resultado inconferível) · Bloqueios é só Admin · Escopo só existe onde há persona.
- **`omit` por tela** · a aba OKR esconde Escopo e Situação, porque lá quem governa Meus OKRs / Encerrados / Excluídos é o seletor "Visibilidade" ao lado. Dois donos do mesmo estado é pior que um controle a menos. Por isso o painel mostra 10 dimensões na Overview e 8 na aba OKR. ⚠️ **Decisão em aberto**: o painel virar dono único e o `VisibilityFilter` sair da toolbar.
- **Guarda o `cycleId` junto e é derivado na renderização**, igual ao zoom e ao recorte por setor · as dimensões são rótulos, e um ciclo pode não ter o mesmo conjunto do anterior.
- **Convive com o recorte por setor** da Overview em vez de substituí-lo · o clique no gráfico é o caminho de um clique pro time, o painel é o caminho pras outras dez dimensões.
- **O contador vive no rótulo do botão** ("Filtro Smart · 3") e conta DIMENSÕES, não valores · "Marketing + CS" é um filtro de time, não dois. O recorte não tem chip próprio na toolbar (seriam onze), então é o botão que anuncia que está escondendo coisa.
- **Na árvore, o OKR sobrevive se sobrou algum KR dele** · sem isso "filtrei por atrasado" mostraria objetivo sem nenhum.

## Distribuição das metas dos sub-KRs

Painel dentro do form de sub-KR (criação e edição · `ChildKrFormModal`) pra gerenciar a decomposição enquanto se digita: quem já existe, quanto cada um leva, quanto o KR de origem prevê e quanto a soma já cobre. Substituiu os dois banners em texto ("faltam X" / "excede em X") · o problema real é de alocação ("de quem tiro os 50 mil que faltam?") e isso pede a lista à vista, não uma frase com dois números.

- **Onde vive**: `logic/subKrAllocation.ts` (`computeSubKrAllocation`) · `components/SubKrAllocationPanel.tsx` · `styles/subKrAllocation.module.css`.
- **Uma conta só**: a validação que BLOQUEIA o Salvar e o painel leem a mesma `computeSubKrAllocation`. Duplicar a conta faria o painel contradizer o bloqueio · foi por isso que a lógica saiu de dentro do modal.
- **Regra herdada, não inventada** (card OKR V2 · Decomposição de KR): soma dos `targetValue` dos filhos **ativos** × `targetValue` do pai. `active` é o mesmo filtro de antes · sub-KR encerrado ou excluído sai da conta. Soma menor = aviso não bloqueante; soma maior = Salvar travado.
- **Linha de rascunho**: o sub-KR em edição entra na lista como uma linha própria, alimentada pelos campos do form em tempo real, e é removida dos irmãos por `id` · sem isso o valor digitado somaria em dobro com o já salvo. Sem meta preenchida a linha aparece como "meta a definir" e soma zero.
- **Edita a meta dos IRMÃOS na própria lista** · o objetivo é rebalancear sem sair procurando e reabrindo sub-KR por sub-KR. Os ajustes ficam em `siblingDrafts` (texto cru do input, estado local do form) e são gravados SÓ no Salvar, via `pendingSiblingUpdates` → `updateKR`. **Cancelar descarta tudo**, inclusive as metas dos irmãos · por isso o painel avisa "N metas de outros sub-KRs serão alteradas ao salvar". Todas as escritas saem no mesmo handler (React agrupa) · não há render intermediário.
- **Ultrapassar é permitido enquanto edita, bloqueado no salvar**: rebalancear exige passar por estados inconsistentes (subir um irmão antes de baixar o outro) e nada está gravado ainda, então os inputs são livres. O gate é o `exceedsParent` no Salvar · e ele **não** depende do campo de meta deste sub-KR estar preenchido, porque o estouro pode vir só dos ajustes dos irmãos. Consolidado ABAIXO da meta do pai continua salvável (decomposição parcial é estado legítimo · dá pra criar o 1º sub-KR sem cobrir o total).
- **Campo de irmão vazio não vira 0**: `parseSiblingTargetDrafts` separa inválidos e trava o Salvar com o campo em `destructive`. Zerar uma meta sem querer seria pior que travar.
- **Permissão por linha**: só vira input o irmão que este perfil poderia editar abrindo o sub-KR · mesmo gate da árvore (papéis globais → `editLocked` → `canCloseKr`). Os demais ficam em leitura com cadeado e tooltip do motivo.
- **Números por extenso**: `formatNumberBR` (pt-BR, sem abreviar), não `formatCompact`. Onde o ponto é conferir se as parcelas fecham com o total, "120,5K" esconde justamente a diferença que se quer enxergar.
- **Barra de cobertura**: `MiniProgress` com `consolidated / parentTarget`. Acima de 100% o preenchimento trava (comportamento do componente) e o excesso real aparece na linha de situação.
- `.formWarningBanner` (forms.module.css) ficou **sem consumidor** · mantido como par do `.formErrorBanner` pro próximo aviso não bloqueante do módulo.

## Gotchas

- **`SubHeader` reseta para Overview** ao trocar de top-tab (state local na inner-tab) · não persiste última posição.
- **Search auto-expand** · quando há query, `effectiveSelectedOkrIds` e `effectiveSelectedKrIds` unem `selectedOkrIds/selectedKrIds` com `visibleOkrIds/visibleKrIds` · matched items aparecem expandidos mesmo sem clique manual.
- **`activeCycleId` muda automaticamente** após `addCycle` · novo ciclo vira o ativo. Comportamento herdado do V4.
- **`MetasProvider` deve consumir Profile no futuro** · está posicionado dentro de `ProfileProvider` em `main.tsx` · ordem correta já garantida.
- **Inline forms expandem cards** · ao clicar em "Criar KR" via dropdown 3-dots, o OKR pai é forçado a expandir (`toggleOkrSelection(okr.id)`) antes do form aparecer. Isso evita o form ficar invisível.
- **Modal `key` é por entidade** · `<FooBody key={editing?.id ?? 'new'} />` · se mudar de "editar OKR-A" para "editar OKR-B" sem fechar o modal, o body remonta corretamente.
- **`Select` do DS com label ReactNode não mostra o selecionado no trigger** · o trigger é um `<input type="text">` cujo value é `triggerText ?? (typeof selectedOption.label === 'string' ? label : '')`. Option com `label` ReactNode (ícone, duas linhas, badge) deixa o trigger **vazio** mesmo com `value` correto · o Select é controlado, o bug é só de exibição. Solução: passar `triggerText` com o rótulo em string e `iconLeading` com o ícone. Ver `KrConfidenceModal`.

## Stack do módulo

| Camada | Tecnologia |
|---|---|
| State | React `useState` + `useMemo` + `useCallback` · zero Redux/Zustand |
| Context | `MetasContext.ts` + `MetasProvider.tsx` + `useMetas.ts` (split obrigatório) |
| Styling | CSS Modules + tokens (`var(--sl-*)`) · zero Tailwind |
| Charts | `LineChart` SVG do `@smartleader/ui` (Recharts foi descartado · ver D1) |
| Forms | nativos HTML + `Input` do DS + `MetasSelect` local |
| A11y | role/aria nas linhas clicáveis, keyboard nav (Enter/Space), `aria-expanded`, `aria-haspopup`, `aria-label` em botões icon-only |
| Dark mode | automático via `data-theme="dark"` no `<html>` · zero CSS adicional |
| Responsive | media queries (768px, 900px, 600px) reduzem padding e simplificam grids |

## Onboarding do módulo

Modal multi-step de boas-vindas que contextualiza a metodologia OKR aplicada no módulo e aponta o caminho mais rápido pra valor. Entregue em `components/modals/OkrOnboardingModal.tsx` + `styles/okr-onboarding.module.css` + `logic/onboarding.ts`, plugado no `OkrsModuleContent`.

- **Base**: `Modal` do `@smartleader/ui` (`dismissible`, `title` por passo, `size="md"`, `actions` no footer) · conteúdo custom multi-step.
- **Passos (6)**: Bem-vindo/metodologia · Ciclo (trimestre de calendário + janela de ajuste no 1º mês do sucessor) · OKR de Organização e de Time (Squad como exceção pública) · KR e KR filho (pai não recebe check-in, soma dos filhos, pior status) · Encerrar x Excluir · CTA final.
- **CTA final por perfil** (`FINAL_CTA`): admin → "Criar primeiro ciclo"; leader → "Criar meu OKR"; collaborator → "Criar / atualizar meu KR". O conteúdo conceitual é idêntico entre perfis · só o CTA muda. `onComplete` fecha e leva pra aba `hierarchy`.
- **Trigger**: abre no 1º acesso ao módulo via `useState(() => !hasSeenOkrOnboarding())` (sem `setState` em effect). Reabrível pelo botão "Como funciona" (`HelpCircle`) no `headerActions`.
- **Persistência**: `logic/onboarding.ts` · localStorage `sl-okr-onboarding-seen`. Qualquer fechamento (X/Esc/clicar fora/Pular/concluir) marca como visto. Reset do passo é feito no handler de close (não em effect). Pra re-testar o auto-show: `localStorage.removeItem('sl-okr-onboarding-seen')`.
