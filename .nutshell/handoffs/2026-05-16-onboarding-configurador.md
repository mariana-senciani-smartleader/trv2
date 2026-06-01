---
title: Handoff · Smart Boarding Configurador Admin · Fase 2 entregue
updated: 2026-05-16
author: Allan Mineiro
tags: [handoff, smart-boarding, configurador, admin]
related: [modules/smart-boarding.md, components/smart-boarding.md]
---

# Smart Boarding · Configurador Admin entregue 2026-05-16

## O que foi entregue

Configurador Admin (Fase 2 do Smart Boarding) onde o admin Smartleader customiza o fluxo do onboarding do colaborador. Mora em `src/modules/admin/onboarding-config/` · acessado pelo SideMenu footer ("Smart Boarding").

**Capacidades**:
- Editar `title`, `body`, `mediaUrl` de cada step (via `<Modal>` do DS · char counters · restore-default por campo · "Restaurar tudo deste step")
- Reordenar steps com drag-and-drop HTML5 nativo (desktop) ou botões ▲▼ (mobile · `pointer: coarse`)
- Ligar/desligar steps opcionais (switch violet→magenta · 6 dos 13 são opcionais)
- Mini-player embedded · preview real do step selecionado · botão "⛶ Expandir" salva draft e abre player fullscreen
- DirtyBar sticky violet · "Descartar" / "Salvar alterações" + `beforeunload` warning
- Reset all com `<Modal>` destrutivo do DS

**Step types custom adicionáveis**:
- **`checklist`** · RH lista processos · colaborador marca um por um · só avança quando todos checados. Adicionado pela toolbar do configurador.
- **`training`** · admin pick treinamentos · colaborador clica em cada item · modal de detalhes com hero gradient cosmic + match badge + lista de módulos · placeholder com TODO pro dev integrar janela full do módulo Treinamento existente. Adicionado pela toolbar.

## Arquitetura · contratos

### `OnboardingOverrides` expandido
```ts
{
  byStepId: Record<stepId, { enabled?, title?, body?, mediaUrl? }>,
  order?: OnboardingStepId[],
  customSteps?: CustomStep[]  // checklist | training
}
```

### Persistência reativa
- `saveOverrides()` em `src/modules/shared/onboarding/utils/storage.ts` · grava localStorage `sl-onboarding-overrides-v1` + `dispatchEvent('sl-onboarding-overrides-changed')`
- `clearOverrides()` análogo · removeItem + dispatch
- `OnboardingProvider` re-lê em listener do CustomEvent (mesma aba) + `storage` event nativo (cross-tab)
- `buildFlow()` re-resolve interleavando canonical (com overrides aplicados) + custom (na `position`)

### Componentes do `@smartleader/ui` reusados
- `<ModuleHeader>` · header do módulo com title + subtitle
- `<Modal>` · StepEditorModal, ResetConfirmModal, modal de detalhes do Training
- `<Button>` · CTAs (variants: primary, secondary, destructive-primary, destructive-tertiary, tertiary)
- `<Icon variant="duo">` · ícones DS 4.0 por kind (compass-02, flag-04, heart-hand, edit-03, upload-cloud-02, etc)

### Componentes novos locais
- `OnboardingConfigContext` + `Provider` (context split obrigatório)
- `StepList`, `StepCard` (drag/buttons), `StepEditorModal`, `MiniPreview` + `PreviewWrapper`, `DirtyBar`, `ResetConfirmModal`
- Players · `ChecklistStep`, `TrainingStep` (em `src/modules/shared/onboarding/steps/`)
- `customStepToDef` em `src/modules/shared/onboarding/flow/customStepsRegistry.tsx`

## Pendências (próximas fases)

### Fase 2.5 · Admin onboarding
Fluxo próprio pro admin novo da Smartleader (cliente) · steps específicos (dados empresa, configuração inicial, tour ferramenta). Mesma arquitetura player, dispatcher diferente.

### Fase 3 · Step library expandida (~25 novos kinds)
- Documentos · OCR + cruzamento RFB/INSS/eSocial
- Aprendizado · LMS integrado, vídeo-lesson com tracking
- Social · buddy-pairing com workflow do buddy (dias 1/2/3)
- Stakeholder · tarefas pra líder/RH/TI/financeiro com SLA
- Nudges · email, push, WhatsApp BR
- Agendamento · 1:1, welcome lunch, check-in 30/60/90

### Refinos do Configurador
- **Editor de items pros custom steps** · admin add/edit/remove items do checklist e training (atualmente são gerados com defaults mockados ao adicionar · admin não pode editar items via UI ainda). Implementar StepEditorModal estendido com tab "Items" pra custom steps.
- **Histórico/versionamento** · admin reverte pra versão anterior do fluxo
- **Multi-fluxo** · fluxos diferentes por departamento, cargo, tipo de contratação (CLT/PJ/estagiário)
- **Backend persistence** · trocar localStorage por API (POST/GET overrides) · contrato local fica intacto

### Integração Treinamento
`training.tsx` modal tem placeholder `<div class={styles.placeholderNote}>` com TODO. Quando módulo Treinamento existente expor uma rota/janela full reutilizável, substituir o `handleRealizar` que hoje só marca done · deve abrir a janela passando o `selected.id`.

### Candidatos a promoção pro `@smartleader/ui` (Tier 1)
Mantidos locais até estabilizarem · listar formalmente em `.nutshell/conventions/sml-ui-sync.md`:
- `<DirtyBar>` · padrão "alterações não salvas" reutilizável
- `useDragReorder` hook · HTML5 drag-and-drop pattern
- `<MiniPreview>` · pattern "preview ao lado da edição"
- `<SortableCard>` · derivado do StepCard, abstraído

## Como testar

1. `npm run nutshell:wake` · sobe Nutshell
2. Trocar profile pra `admin` (via DevFloatingBar)
3. SideMenu footer · click em "Smart Boarding" (ícone heart-hand violet)
4. ModuleHeader · "Smart Boarding · Onboarding e admissão digital · N steps"
5. **Drag** um step (desktop) · ordem atualiza · dirty bar aparece
6. **Click** em um card · mini-preview à direita atualiza
7. **✎** abre modal de edição · troca title pra "*Olá!*" · contador atualiza · Aplicar
8. **+ Checklist** na toolbar · novo card é adicionado no fim (com 3 items defaults)
9. **+ Treinamento** · idem (com 3 items defaults)
10. **⛶ Expandir** no mini-preview · player real fullscreen abre · navega · sai
11. **Salvar alterações** · dirty bar some · refresh persiste
12. **Resetar tudo** · modal confirma · tudo volta pro default
13. Dark mode mid-edição · todas as cores adaptam
14. Mobile/touch (DevTools) · drag handle some · botões ▲▼ aparecem

## Build + lint
- `npm run build` · passa limpo
- `npm run lint` · zero warnings novos
