import { useState } from 'react';
import { Button, Icon, Modal, Tabs } from '@smartleader/ui';
import {
  createActionPlan,
  planPersonName,
  todayIso,
  transferActionPlan,
  updateActionPlan,
  updateActivityProgress,
} from '../../data/action-plans';
import { draftFromActionPlan, hasDraftErrors, isActionPlanDraftDirty, validateActionPlanDraft } from '../../rules';
import type { ActionPlan, ActionPlanDraft, ActionPlanPermissions, ActionPlanViewer } from '../../types';
import { ActionPlanDetails } from './ActionPlanDetails';
import { ActionPlanForm } from './ActionPlanForm';
import { ActionPlanHistory } from './ActionPlanHistory';
import { DiscardChangesModal } from './DiscardChangesModal';
import { TransferPlanModal, type TransferChoice } from './TransferPlanModal';
import styles from './ActionPlanModal.module.css';

export type ActionPlanNotify = (title: string, description?: string) => void;

type ViewTab = 'Plano' | 'Histórico';

interface ActionPlanModalProps {
  plan: ActionPlan;
  permissions: ActionPlanPermissions;
  viewer: ActionPlanViewer;
  /** `edit` = aberto pelo "Editar plano" do kebab da tabela (Salvar e Cancelar fecham o modal). */
  initialMode: 'view' | 'edit';
  /** Nome da pesquisa · aparece no "Meus planos de ação", onde os planos são de várias. */
  surveyName?: string;
  onClose: () => void;
  onNotify: ActionPlanNotify;
}

/**
 * Modal de um plano existente. Abre em LEITURA pra todo mundo (decisão do Victor em
 * 13/10/2026): o responsável marca atividades ali mesmo e só edita o resto se o
 * criador ligou a chave. Abas "Plano" e "Histórico"; editar troca o corpo pelo
 * formulário. Sem kebab (Victor, 13/10): editar é o botão do rodapé,
 * transferir é o link ao lado do responsável, duplicar e excluir ficam na tabela.
 */
export function ActionPlanModal({
  plan,
  permissions,
  viewer,
  initialMode,
  surveyName,
  onClose,
  onNotify,
}: ActionPlanModalProps) {
  const [mode, setMode] = useState<'view' | 'edit'>(initialMode);
  const [tab, setTab] = useState<ViewTab>('Plano');
  const [draft, setDraft] = useState<ActionPlanDraft>(() => draftFromActionPlan(plan));
  const [submitted, setSubmitted] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);

  const today = todayIso();
  /* Perdeu a permissão no meio (ex.: o criador desligou a chave) · volta pra leitura. */
  const editing = mode === 'edit' && permissions.canEdit;
  const errors = submitted ? validateActionPlanDraft(draft, { isNew: false, today }) : {};

  const startEditing = () => {
    setDraft(draftFromActionPlan(plan));
    setSubmitted(false);
    setMode('edit');
  };
  const stopEditing = () => {
    if (initialMode === 'edit') onClose();
    else setMode('view');
  };
  /* X e Cancelar com mudança pendente perguntam antes de descartar (Victor, 13/10/2026). */
  const requestStopEditing = () => {
    if (isActionPlanDraftDirty(draftFromActionPlan(plan), draft)) setConfirmingDiscard(true);
    else stopEditing();
  };
  const discardChanges = () => {
    setConfirmingDiscard(false);
    stopEditing();
  };
  const save = () => {
    setSubmitted(true);
    if (hasDraftErrors(validateActionPlanDraft(draft, { isNew: false, today }))) return;
    const result = updateActionPlan(plan.id, draft, viewer);
    if (!result.ok) {
      onNotify('Não foi possível salvar o plano', 'Atualize a página e tente de novo.');
      return;
    }
    const transferred = draft.responsibleId !== plan.responsibleId && draft.responsibleId;
    onNotify(
      'Plano de ação salvo',
      transferred ? `${planPersonName(transferred)} agora é responsável pelo plano.` : undefined,
    );
    stopEditing();
  };
  const changeProgress = (activityId: string, progress: number) => {
    const result = updateActivityProgress(plan.id, activityId, progress, viewer);
    if (result.ok) onNotify('Andamento salvo');
  };
  const confirmTransfer = (choice: TransferChoice) => {
    const result = transferActionPlan(plan.id, choice, viewer);
    setTransferring(false);
    if (!result.ok) return;
    onNotify('Plano transferido', `${planPersonName(choice.responsibleId)} agora é responsável e recebe o aviso por e-mail.`);
  };

  return (
    <>
      <Modal
        open
        onClose={editing ? requestStopEditing : onClose}
        dismissible={!editing}
        size="xl"
        maxHeight="viewport"
        title={editing ? 'Editar plano de ação' : plan.name}
        subtitle={surveyName ? `Pesquisa: ${surveyName}` : undefined}
        actionsType="horizontalRight"
        actions={
          editing ? (
            <>
              <Button variant="secondary" size="md" onClick={requestStopEditing}>
                Cancelar
              </Button>
              <Button variant="primary" size="md" onClick={save}>
                Salvar plano de ação
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="md" onClick={onClose}>
                Fechar
              </Button>
              {/* Editar no rodapé, pra quem pode (Victor, 13/10/2026) · concluído não edita. */}
              {permissions.canEdit && (
                <Button variant="primary" size="md" iconLeading={<Icon name="edit-01" size={20} />} onClick={startEditing}>
                  Editar plano
                </Button>
              )}
            </>
          )
        }
      >
        {editing ? (
          <ActionPlanForm
            draft={draft}
            onChange={setDraft}
            errors={errors}
            viewer={viewer}
            canChangeResponsible={permissions.canChangeResponsible}
            canChangeSettings={permissions.canChangeSettings}
            currentResponsibleId={plan.responsibleId}
          />
        ) : (
          <div className={styles.view}>
            <Tabs
              variant="pill"
              aria-label="Seções do plano"
              items={[{ label: 'Plano' }, { label: 'Histórico', badge: plan.history.length }]}
              value={tab}
              onChange={(label) => setTab(label === 'Histórico' ? 'Histórico' : 'Plano')}
            />
            {tab === 'Plano' ? (
              <ActionPlanDetails
                plan={plan}
                permissions={permissions}
                today={today}
                onProgress={changeProgress}
                onTransfer={() => setTransferring(true)}
              />
            ) : (
              <ActionPlanHistory history={plan.history} />
            )}
          </div>
        )}
      </Modal>

      {transferring && (
        <TransferPlanModal
          open
          plan={plan}
          viewer={viewer}
          onCancel={() => setTransferring(false)}
          onConfirm={confirmTransfer}
        />
      )}
      {confirmingDiscard && (
        <DiscardChangesModal open onKeepEditing={() => setConfirmingDiscard(false)} onDiscard={discardChanges} />
      )}
    </>
  );
}

interface NewActionPlanModalProps {
  surveyId: string;
  viewer: ActionPlanViewer;
  initialDraft: ActionPlanDraft;
  /** Nome do plano de origem quando é "Duplicar". */
  duplicatedFrom?: string;
  onClose: () => void;
  onNotify: ActionPlanNotify;
}

/** "Novo plano de ação" (e o "Duplicar", que chega aqui preenchido) · quem salva vira o criador. */
export function NewActionPlanModal({
  surveyId,
  viewer,
  initialDraft,
  duplicatedFrom,
  onClose,
  onNotify,
}: NewActionPlanModalProps) {
  const [draft, setDraft] = useState<ActionPlanDraft>(initialDraft);
  const [submitted, setSubmitted] = useState(false);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const today = todayIso();
  const errors = submitted ? validateActionPlanDraft(draft, { isNew: true, today }) : {};

  /* Fechar com algo preenchido pergunta antes de descartar (Victor, 13/10/2026). */
  const requestClose = () => {
    if (isActionPlanDraftDirty(initialDraft, draft)) setConfirmingDiscard(true);
    else onClose();
  };

  const create = () => {
    setSubmitted(true);
    if (hasDraftErrors(validateActionPlanDraft(draft, { isNew: true, today }))) return;
    const result = createActionPlan(surveyId, draft, viewer, { duplicatedFrom });
    if (!result.ok) {
      onNotify('Não foi possível criar o plano', 'Atualize a página e tente de novo.');
      return;
    }
    const responsible = draft.responsibleId ? planPersonName(draft.responsibleId) : null;
    onNotify(
      'Plano de ação criado',
      responsible && draft.responsibleId !== viewer.userId && draft.notificationsEnabled
        ? `${responsible} recebe o aviso por e-mail e a pendência no Início.`
        : undefined,
    );
    onClose();
  };

  return (
    <>
      <Modal
        open
        onClose={requestClose}
        dismissible={false}
        size="xl"
        maxHeight="viewport"
        title={duplicatedFrom ? 'Duplicar plano de ação' : 'Novo plano de ação'}
        subtitle={duplicatedFrom ? `Cópia de “${duplicatedFrom}”. Você será quem cria e edita este plano.` : undefined}
        actionsType="horizontalRight"
        actions={
          <>
            <Button variant="secondary" size="md" onClick={requestClose}>
              Cancelar
            </Button>
            <Button variant="primary" size="md" onClick={create}>
              Criar plano de ação
            </Button>
          </>
        }
      >
        <ActionPlanForm
          draft={draft}
          onChange={setDraft}
          errors={errors}
          viewer={viewer}
          canChangeResponsible
          canChangeSettings
          currentResponsibleId={null}
        />
      </Modal>
      {confirmingDiscard && (
        <DiscardChangesModal open isNew onKeepEditing={() => setConfirmingDiscard(false)} onDiscard={onClose} />
      )}
    </>
  );
}
