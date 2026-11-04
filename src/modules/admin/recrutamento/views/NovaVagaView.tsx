import { useEffect, useRef, useState } from 'react';
import {
  Breadcrumbs,
  Button,
  ContentContainer,
  EmptyState,
  Icon,
  InternalContainer,
  Modal,
} from '@smartleader/ui';
import { WizardHeader } from '../components/NovaVaga/WizardHeader';
import { WizardStepper } from '../components/NovaVaga/WizardStepper/WizardStepper';
import { VagaTabs } from '../components/NovaVaga/VagaTabs/VagaTabs';
import { DetalhesVagaStep } from '../steps/DetalhesVagaStep';
import { FormularioAplicacaoStep } from '../steps/FormularioAplicacaoStep';
import { WorkflowStep } from '../steps/WorkflowStep';
import { FacilitadoresStep } from '../steps/FacilitadoresStep';
import { PublicacaoStep } from '../steps/PublicacaoStep';
import { useNovaVagaForm, type NovaVagaState } from '../hooks/useNovaVagaForm';
import { useToast } from '../../../../hooks/useToast';
import { useDismissable } from '../hooks/useDismissable';
import { addJob } from '../data/jobsStore';
import { buildJobFromState } from '../data/mock-vaga-completa';
import styles from './NovaVagaView.module.css';

export interface NovaVagaViewProps {
  onExit: () => void;
  /** 'create' (default) usa o stepper linear · 'edit' usa tabs livres + header
     com título da vaga + Salvar alterações/Cancelar edição. */
  mode?: 'create' | 'edit';
  /** Estado hidratado da vaga (edit) · seed do form. */
  initialState?: NovaVagaState;
  /** Título da vaga (edit) · header + breadcrumb. */
  editTitle?: string;
}

interface StepDef {
  label: string;
  nextLabel: string | null;
}

const STEPS: StepDef[] = [
  { label: 'Detalhes da vaga', nextLabel: 'Formulário de aplicação' },
  { label: 'Formulário de aplicação', nextLabel: 'Workflow' },
  { label: 'Workflow', nextLabel: 'Facilitadores' },
  { label: 'Facilitadores', nextLabel: 'Publicação da vaga' },
  { label: 'Publicação da vaga', nextLabel: null },
];

const TOTAL_STEPS = STEPS.length;

/* Helper · scroll-to-top do scroll container ancestor mais próximo. AppShell
   usa overflow-y:auto no .content; window.scrollTo nunca dispara. */
function scrollAncestorTop(el: HTMLElement | null) {
  if (!el) return;
  let parent = el.parentElement;
  while (parent) {
    const style = window.getComputedStyle(parent);
    if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
      parent.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    parent = parent.parentElement;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export default function NovaVagaView({
  onExit,
  mode = 'create',
  initialState,
  editTitle,
}: NovaVagaViewProps) {
  const isEdit = mode === 'edit';
  const {
    state,
    set,
    setAplicacaoField,
    addFacilitadores,
    removeFacilitadores,
    restoreFacilitadores,
    setFacilitadorEtapas,
    importWorkflow,
    reorderWorkflowStages,
    saveWorkflowConfig,
    createWorkflow,
    addWorkflowStage,
    updateWorkflowStage,
    removeWorkflowStage,
    setPublicacaoTipo,
    togglePlataforma,
    setAllPlataformas,
    errors,
    validateStep,
    reset,
    canGenerateDescription,
    isDirty,
  } = useNovaVagaForm(initialState);
  const { show: showToast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [discardOpen, setDiscardOpen] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  /* Step transition · direção derivada de `currentStep` vs anterior.
     Pattern oficial React "Adjusting state while rendering" · evita useEffect
     e garante que a primeira pintura já use a direção correta. */
  const [prevStep, setPrevStep] = useState(currentStep);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  if (prevStep !== currentStep) {
    setDirection(currentStep > prevStep ? 'forward' : 'backward');
    setPrevStep(currentStep);
  }

  const [morePos, setMorePos] = useState<{ top: number; left: number } | null>(null);
  const moreAnchorRef = useRef<HTMLElement | null>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useDismissable(moreMenuRef, moreAnchorRef, morePos !== null, () => {
    setMorePos(null);
  });

  function scrollIntoErrorField(fieldName: string) {
    if (fieldName === 'title') {
      titleInputRef.current?.focus();
      titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function handleNext() {
    const result = validateStep(currentStep);
    if (!result.ok && result.firstErrorField) {
      scrollIntoErrorField(result.firstErrorField as string);
      return;
    }

    if (currentStep === TOTAL_STEPS) {
      handlePublish();
      return;
    }

    setCurrentStep((s) => Math.min(s + 1, TOTAL_STEPS));
    scrollAncestorTop(pageRef.current);
  }

  function handlePrev() {
    setCurrentStep((s) => Math.max(s - 1, 1));
    scrollAncestorTop(pageRef.current);
  }

  function handleOpenMore(anchor: HTMLElement) {
    moreAnchorRef.current = anchor;
    const rect = anchor.getBoundingClientRect();
    const menuWidth = 220;
    setMorePos({
      top: rect.bottom + 6,
      left: Math.max(8, rect.right - menuWidth),
    });
  }

  function closeMore() {
    setMorePos(null);
  }

  function handleAskDelete() {
    closeMore();
    setDeleteOpen(true);
  }

  function handleConfirmDelete() {
    setDeleteOpen(false);
    reset();
    showToast({ message: 'Vaga excluída', variant: 'error' });
    onExit();
  }

  function handlePreview() {
    showToast({ message: 'Preview · em construção', variant: 'success' });
  }

  function handleSaveDraft() {
    showToast({ message: 'Rascunho salvo', variant: 'success' });
  }

  function handlePublish() {
    const result = validateStep(1);
    if (!result.ok && result.firstErrorField) {
      setCurrentStep(1);
      scrollIntoErrorField(result.firstErrorField as string);
      return;
    }
    /* Publica de verdade · entra no store de vagas (topo da listagem). */
    addJob(buildJobFromState(state));
    showToast({ message: 'Vaga publicada com sucesso', variant: 'success' });
    reset();
    onExit();
  }

  /* ─── Edição ────────────────────────────────────────────────── */

  /* Navegação livre por tab · pula pra qualquer step (ordem qualquer). */
  function goToStep(n: number) {
    setCurrentStep(n);
    scrollAncestorTop(pageRef.current);
  }

  function handleSaveChanges() {
    const result = validateStep(1);
    if (!result.ok && result.firstErrorField) {
      setCurrentStep(1);
      scrollIntoErrorField(result.firstErrorField as string);
      return;
    }
    /* Mock · não persiste de volta na listagem (dados estáticos) · só simula
       o salvar com toast + volta (mesmo padrão do publicar na criação). */
    showToast({ message: 'Alterações salvas', variant: 'success' });
    onExit();
  }

  function handleCancelEdit() {
    if (isDirty) setDiscardOpen(true);
    else onExit();
  }

  function handleConfirmDiscard() {
    setDiscardOpen(false);
    onExit();
  }

  /* Reposiciona o more menu em scroll/resize. */
  useEffect(() => {
    if (!morePos) return;
    function reposition() {
      const node = moreAnchorRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const menuWidth = 220;
      setMorePos({ top: rect.bottom + 6, left: Math.max(8, rect.right - menuWidth) });
    }
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => {
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [morePos]);

  const step = STEPS[currentStep - 1];
  const isLastStep = currentStep === TOTAL_STEPS;
  const nextLabel = isLastStep ? 'Publicar vaga' : 'Próximo';

  /* Publish requirements · só title hoje, expande conforme outras etapas
     forem entrando. Mantém o botão consistente entre steps. */
  const canPublish = state.title.trim().length > 0;

  return (
    <div ref={pageRef} className={styles.page}>
      <ContentContainer padding="none">
        <div className={styles.breadcrumbBar}>
          <div className={styles.breadcrumbInner}>
            <Breadcrumbs
              items={[
                { label: 'Equipe' },
                { label: 'Recrutamento', onClick: onExit },
                { label: isEdit ? editTitle ?? 'Editar vaga' : 'Nova vaga' },
              ]}
              divider="chevron"
              type="text"
            />
          </div>
        </div>

        <InternalContainer>
          <div className={styles.headerSection}>
          <WizardHeader
            title={isEdit ? editTitle ?? 'Editar vaga' : undefined}
            actions={
              isEdit ? (
                <>
                  <Button variant="secondary" onClick={handleCancelEdit}>
                    Cancelar edição
                  </Button>
                  <Button
                    variant="secondary"
                    iconLeading={<Icon name="eye" size={16} />}
                    onClick={handlePreview}
                  >
                    Preview
                  </Button>
                  <Button
                    variant="primary"
                    iconLeading={<Icon name="save-01" size={16} />}
                    disabled={!isDirty}
                    onClick={handleSaveChanges}
                  >
                    Salvar alterações
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    iconLeading={<Icon name="eye" size={16} />}
                    onClick={handlePreview}
                  >
                    Preview
                  </Button>
                  <Button
                    variant="secondary"
                    iconLeading={<Icon name="save-01" size={16} />}
                    onClick={handleSaveDraft}
                  >
                    Salvar rascunho
                  </Button>
                  <Button
                    variant="primary"
                    disabled={!isLastStep || !canPublish}
                    onClick={handlePublish}
                  >
                    Publicar vaga
                  </Button>
                </>
              )
            }
          />
          </div>
        </InternalContainer>

        {isEdit ? (
          /* Edição · tabs de navegação livre (sticky no topo) no lugar do
             stepper linear. */
          <VagaTabs
            tabs={STEPS.map((s, i) => ({ id: String(i + 1), label: s.label }))}
            selectedId={String(currentStep)}
            onSelect={(id) => goToStep(Number(id))}
          />
        ) : (
          <WizardStepper
            currentStep={currentStep}
            totalSteps={TOTAL_STEPS}
            stepTitle={step.label}
            nextStepTitle={step.nextLabel ?? undefined}
            onPrev={currentStep > 1 ? handlePrev : null}
            /* No último step, ação de publicar fica só no header · stepper
               mostra apenas "Anterior" + more menu. */
            onNext={isLastStep ? null : handleNext}
            nextLabel={nextLabel}
            isLastStep={isLastStep}
            onOpenMore={handleOpenMore}
            moreActive={morePos !== null}
          />
        )}

        <InternalContainer>
        {/* Step transition stage · key força remount no step change ·
           CSS dispara enter animation (opacity + translateY + blur sutil)
           direcional (forward = sobe de baixo · backward = desce de cima).
           Apenas o conteúdo central anima · WizardStepper permanece estático. */}
        <div
          className={styles.stepStage}
          key={`step-${currentStep}`}
          data-direction={direction}
          {...(isEdit
            ? {
                role: 'tabpanel',
                id: 'vaga-tabpanel',
                'aria-labelledby': `vaga-tab-${currentStep}`,
              }
            : {})}
        >
          {currentStep === 1 ? (
            <div className={styles.formWrapper}>
              <DetalhesVagaStep
                state={state}
                errors={errors}
                set={set}
                titleInputRef={titleInputRef}
                canGenerateDescription={canGenerateDescription}
              />
            </div>
          ) : currentStep === 2 ? (
            /* Step 2 vive fora do .formWrapper (max-width 800px) · precisa da
               largura interna toda do CC pra acomodar as 2 colunas. */
            <FormularioAplicacaoStep
              config={state.aplicacao}
              setAplicacaoField={setAplicacaoField}
            />
          ) : currentStep === 3 ? (
            /* Step 3 · Workflow · empty state OU tela preenchida (após
               importar). Importar workflow abre o WorkflowImportModal. */
            <WorkflowStep
              workflow={state.workflow}
              onImport={importWorkflow}
              onReorder={reorderWorkflowStages}
              onSaveConfig={saveWorkflowConfig}
              onCreateWorkflow={createWorkflow}
              onAddStage={addWorkflowStage}
              onUpdateStage={updateWorkflowStage}
              onRemoveStage={removeWorkflowStage}
            />
          ) : currentStep === 4 ? (
            /* Step 4 · Facilitadores · empty state centralizado + modal trigger.
               State (facilitadores) é passado via props · gestão acontece toda
               dentro do modal. */
            <FacilitadoresStep
              facilitadores={state.facilitadores}
              onAdd={addFacilitadores}
              onRemove={removeFacilitadores}
              onRestore={restoreFacilitadores}
              onUpdateEtapas={setFacilitadorEtapas}
            />
          ) : currentStep === 5 ? (
            /* Step 5 · Publicação · tipo de publicação + plataformas de
               divulgação (externa) · vaga interna desabilita a divulgação. */
            <PublicacaoStep
              publicacao={state.publicacao}
              onSetTipo={setPublicacaoTipo}
              onTogglePlataforma={togglePlataforma}
              onToggleAll={setAllPlataformas}
            />
          ) : (
            <div className={styles.formWrapper}>
              <div className={styles.placeholderWrapper}>
                <EmptyState
                  icon={<Icon name="hourglass-02" size={24} />}
                  title={`${step.label} · em construção`}
                  subtitle={`A etapa "${step.label}" entra em breve. Continue navegando pra ver o fluxo completo.`}
                  action={{
                    label: currentStep > 1 ? 'Voltar pra etapa anterior' : 'Voltar pra Detalhes',
                    onClick: handlePrev,
                  }}
                />
              </div>
            </div>
          )}
        </div>
        </InternalContainer>
      </ContentContainer>

      {/* More menu popover */}
      {morePos && (
        <div
          ref={moreMenuRef}
          className={styles.moreMenu}
          style={{ top: morePos.top, left: morePos.left }}
          role="menu"
        >
          <button
            type="button"
            className={styles.moreItem}
            role="menuitem"
            onClick={handleAskDelete}
          >
            <Icon name="trash-03" size={18} />
            Excluir vaga
          </button>
        </div>
      )}

      {/* Delete confirm modal */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Excluir vaga?"
        subtitle="Todas as informações preenchidas serão descartadas. Esta ação é irreversível."
        size="sm"
        featuredIcon={<Icon name="trash-03" size={24} />}
        featuredIconVariant="error"
        featuredIconShape="circle"
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive-primary" onClick={handleConfirmDelete}>
              Excluir
            </Button>
          </>
        }
      />

      {/* Discard confirm modal · edição com alterações não salvas */}
      <Modal
        open={discardOpen}
        onClose={() => setDiscardOpen(false)}
        title="Descartar alterações?"
        subtitle="As alterações feitas nesta vaga não foram salvas e serão perdidas."
        size="sm"
        featuredIcon={<Icon name="trash-03" size={24} />}
        featuredIconVariant="error"
        featuredIconShape="circle"
        actions={
          <>
            <Button variant="secondary" onClick={() => setDiscardOpen(false)}>
              Continuar editando
            </Button>
            <Button variant="destructive-primary" onClick={handleConfirmDiscard}>
              Descartar
            </Button>
          </>
        }
      />
    </div>
  );
}
