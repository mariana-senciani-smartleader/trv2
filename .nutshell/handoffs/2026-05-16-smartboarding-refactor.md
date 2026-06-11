---
title: Handoff · Smartboarding refactor · catálogo + processos por role
updated: 2026-05-16
author: Allan Mineiro
tags: [handoff, smartboarding, configurador, items, processes, refactor]
related: [modules/smartboarding.md, components/smartboarding.md, handoffs/2026-05-16-onboarding-configurador.md]
---

# Smartboarding · refactor 2026-05-16

## Contexto

Fase 2 entregue de manhã trouxe configurador admin de fluxo único (single flow). Allan pediu evolução · onboarding precisa ser **customizável por grupo de pessoas** (vendedores, gerentes, etc.) e a estrutura single-flow não atendia. Mesmo dia · refactor pra catálogo de items + processos por role.

Rename · "Smart Boarding" (2 palavras) → "Smartboarding" (1 palavra · B minúsculo) em UI, ids, pastas e docs.

## O que mudou

### Estrutura nova
- Pasta · `src/modules/admin/onboarding-config/` renomeada pra `src/modules/admin/smartboarding/`
- Module id · `onboarding-config` → `smartboarding` (admin.tsx, leader.tsx, App.tsx)
- Label SideMenu · "Smart Boarding" → "Smartboarding"

### Modelo de dados novo
`OnboardingItem` (catálogo · com `kind`, `group`, `name`, `title`, `body`, `mediaUrl`, `config?`, `isOfficial`) + `OnboardingProcess` (com `assignedRoles`, `itemIds`, `enabled`). Persistido em `sl-smartboarding-v1`.

### UI · 2 abas via ModuleHeader.tabs
- **Processos** · CRUD de fluxos por role · ProcessCard com toggle + ProcessEditorModal com role chips e item picker (drag-reorder via botões up/down)
- **Itens** · catálogo agrupado em "Admissão Digital" e "Onboarding" · ItemCard com badge oficial/custom + ItemEditorModal com config específica por kind (Document/Checklist/Training editors)

### Player resolve via role
`OnboardingProvider` lê `useProfile().role` · resolve processo via match exato em `assignedRoles` → fallback pra `['*']` · usa `buildFlowFromProcess(items, process)` em vez do `buildFlow(canonical, overrides)` legacy.

### Migração transparente
Primeiro load pós-refactor · `loadOrInitSmartboarding(CANONICAL_STEPS)` lê o legacy `sl-onboarding-overrides-v1` (se existir), converte os 13 canônicos em items oficiais + custom steps em items custom, cria processo "Padrão" com `['*']`. Usuário não percebe.

### Items oficiais (13)
Pré-cadastrados a partir de `CANONICAL_STEPS` · `isOfficial: true` · admin edita title/body/mediaUrl/config · botão "delete" disabled · botão "restaurar default" disponível.

## Arquivos novos / modificados

### Novos
- `src/modules/shared/onboarding/flow/buildFlowFromProcess.tsx`
- `src/modules/admin/smartboarding/items/` (ItemsPanel, ItemCard, ItemEditorModal, configs/ChecklistConfigEditor, configs/TrainingConfigEditor, configs/DocumentConfigEditor)
- `src/modules/admin/smartboarding/processes/` (ProcessesPanel, ProcessCard, ProcessEditorModal, ProcessItemPicker)

### Renomeados
- `src/modules/admin/onboarding-config/` → `src/modules/admin/smartboarding/`
- `OnboardingConfigContext/Provider` → `SmartboardingContext/Provider`
- `useOnboardingConfig` → `useSmartboarding`
- `panels/` → `shared/`
- `.nutshell/modules/smart-boarding.md` → `smartboarding.md`
- `.nutshell/components/smart-boarding.md` → `smartboarding.md`

### Removidos
- StepCard/StepList/StepEditorModal/MiniPreview (substituídos pelos novos)

### Modificados
- `src/modules/shared/onboarding/types.ts` · + OnboardingItem, OnboardingProcess, ItemKind, ItemGroup, ItemConfig, SmartboardingState
- `src/modules/shared/onboarding/utils/storage.ts` · + loadSmartboarding/saveSmartboarding/clearSmartboarding + seedOfficialItems + migrateLegacyToSmartboarding + loadOrInitSmartboarding
- `src/contexts/OnboardingProvider.tsx` · resolve via role · usa buildFlowFromProcess
- `src/config/navigation/admin.tsx` + `leader.tsx` · label/id
- `src/App.tsx` · case smartboarding

## Verificação

- `npm run build` · passa limpo
- `npm run lint` · zero erros, zero warnings novos
- Resolução de processo · admin tem processo "Padrão" `['*']` por seed · player abre rodando os 13 steps oficiais
- Migração · localStorage com `sl-onboarding-overrides-v1` setado · primeiro load converte sem perda

## Pendências (próxima fase)

- **Backend persistence** · MVP é localStorage · contrato pronto pra POST/GET
- **Multi-role mapping refinado** · MVP usa `useProfile().role` (admin/leader/collaborator) · futuro · `jobTitle` ou tag custom no perfil
- **Histórico/versionamento de processo** · admin reverte pra versão anterior
- **Clonar processo** · botão "duplicar" no ProcessCard
- **Templates por setor** · biblioteca de processos prontos (Tech, Vendas, RH) que admin importa
- **Drag-and-drop nativo** · ProcessEditorModal hoje usa botões up/down · adicionar HTML5 drag
- **Preview de processo** · "rodar agora" no ProcessCard pra admin testar fluxo
- **Decisão · apagar legacy automaticamente** após 30 dias OU manter como fallback (Allan decide)

## Como testar

1. `npm run nutshell:wake` · sobe Nutshell
2. Trocar profile pra `admin` (via DevFloatingBar)
3. SideMenu footer · click em "Smartboarding"
4. ModuleHeader · "Smartboarding · Onboarding e admissão digital · catálogo de itens e processos por grupo"
5. Tabs · "Processos · N" e "Itens · N"
6. **Aba Itens** · 2 sub-seções (Admissão Digital + Onboarding) · 13 items oficiais distribuídos
7. Click em "Novo item" · escolher grupo + tipo (Documento) + nome (CPF) + título · Salvar · aparece com badge "custom"
8. Click em ✎ num item oficial · editar title · Salvar · item atualiza
9. Tentar deletar item oficial · só aparece botão restore (RotateCcw) · não há delete
10. **Aba Processos** · processo "Padrão" pré-existe
11. Click em "Novo processo" · nome "Vendedores" · roles `[vendedor, sdr]` · adicionar items via picker · Salvar
12. Toggle do processo · ativa/desativa
13. DirtyBar aparece quando há mudança · Descartar volta · Salvar persiste
14. Dark mode mid-edição · tudo via tokens DS
