---
title: Módulo Metas
updated: 2026-05-18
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
src/modules/shared/metas/
├── index.tsx                              · dispatcher · lê useProfile, renderiza a view do role ativo
├── types.ts                               · domain model (Cycle, OKR, KeyResult, CheckIn)
├── data.ts                                · seed (4 ciclos = trimestres de calendário · 5 OKRs · 13 KRs · 3 check-ins)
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
| Excluir relatório(s) | `ConfirmDeleteReportModal` | texto dinâmico 1 vs N |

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
grep -rn "MetasSelect\|MetasDropdownMenu" src/modules/shared/metas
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
