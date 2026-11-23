import { useState } from 'react';
import { Button, Icon } from '@smartleader/ui';
import { useToast } from '../../../../hooks/useToast';
import type {
  Workflow,
  WorkflowStage,
  WorkflowNotifications,
} from '../data/workflows';
import { WorkflowImportModal } from '../components/Workflow/WorkflowImportModal/WorkflowImportModal';
import { WorkflowFilledView } from '../components/Workflow/WorkflowFilledView/WorkflowFilledView';
import { EditarTituloModal } from '../components/Workflow/WorkflowConfigModal/EditarTituloModal';
import { NotificacoesModal } from '../components/Workflow/WorkflowConfigModal/NotificacoesModal';
import { NewWorkflowModal } from '../components/Workflow/NewWorkflowModal/NewWorkflowModal';
import styles from './WorkflowStep.module.css';

export interface WorkflowStepProps {
  workflow: Workflow | null;
  onImport: (workflow: Workflow) => void;
  onReorder: (orderedMiddleIds: string[]) => void;
  onSaveConfig: (config: {
    name: string;
    replaceWith?: Workflow | null;
    notifications?: WorkflowNotifications;
  }) => void;
  onCreateWorkflow: (name: string) => void;
  onAddStage: (stage: WorkflowStage) => void;
  onUpdateStage: (stage: WorkflowStage) => void;
  onRemoveStage: (stageId: string) => void;
}

/* Step 3 · Workflow · 2 estados:
   · empty (workflow === null) · Featured icon + 3 CTAs (Criar com SIA /
     Importar / Criar novo)
   · preenchido · WorkflowFilledView com as etapas + drag-and-drop

   V1 · só "Importar workflow" tem ação · abre o WorkflowImportModal. "Criar
   com SIA" e "Criar novo Workflow" entram em phases futuras. */
export function WorkflowStep({
  workflow,
  onImport,
  onReorder,
  onSaveConfig,
  onCreateWorkflow,
  onAddStage,
  onUpdateStage,
  onRemoveStage,
}: WorkflowStepProps) {
  const { show: showToast } = useToast();
  const [importOpen, setImportOpen] = useState(false);
  const [editTituloOpen, setEditTituloOpen] = useState(false);
  const [importTemplateOpen, setImportTemplateOpen] = useState(false);
  const [notificacoesOpen, setNotificacoesOpen] = useState(false);
  const [newWorkflowOpen, setNewWorkflowOpen] = useState(false);

  function handleConfirmImport(w: Workflow) {
    onImport(w);
    setImportOpen(false);
    showToast({ message: 'Workflow importado', variant: 'success' });
  }

  function handleCreateWorkflow(name: string) {
    onCreateWorkflow(name);
    setNewWorkflowOpen(false);
    showToast({ message: 'Workflow criado', variant: 'success' });
  }

  if (workflow) {
    return (
      <div className={styles.wrap}>
        <WorkflowFilledView
          workflow={workflow}
          onReorder={onReorder}
          onEditTitle={() => setEditTituloOpen(true)}
          onImportTemplate={() => setImportTemplateOpen(true)}
          onNotifications={() => setNotificacoesOpen(true)}
          onAddStage={onAddStage}
          onUpdateStage={onUpdateStage}
          onRemoveStage={onRemoveStage}
        />

        {/* Ações · Editar título do workflow. */}
        <EditarTituloModal
          open={editTituloOpen}
          onClose={() => setEditTituloOpen(false)}
          currentName={workflow.name}
          onSave={(name) => {
            onSaveConfig({ name });
            setEditTituloOpen(false);
            showToast({
              message: 'Título do workflow atualizado',
              variant: 'success',
            });
          }}
        />

        {/* Ações · Importar template · reusa o modal de importação · substitui
            o workflow atual pelo template selecionado. */}
        <WorkflowImportModal
          open={importTemplateOpen}
          onClose={() => setImportTemplateOpen(false)}
          onConfirm={(w) => {
            onImport(w);
            setImportTemplateOpen(false);
            showToast({ message: 'Template importado', variant: 'success' });
          }}
        />

        {/* Ações · Notificações (configurações de notificação do workflow). */}
        <NotificacoesModal
          open={notificacoesOpen}
          onClose={() => setNotificacoesOpen(false)}
          workflow={workflow}
          onSave={(notifications) => {
            onSaveConfig({ name: workflow.name, notifications });
            setNotificacoesOpen(false);
            showToast({ message: 'Notificações salvas', variant: 'success' });
          }}
        />
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <section className={styles.emptyState} aria-labelledby="workflow-empty-title">
        <div className={styles.inner}>
          <div className={styles.content}>
            <span className={styles.featuredIcon} aria-hidden="true">
              <Icon name="git-branch-01" size={24} />
            </span>
            <div className={styles.text}>
              <h2 id="workflow-empty-title" className={styles.title}>
                Crie o Workflow do processo seletivo
              </h2>
              <p className={styles.subtitle}>
                O Workflow será o fluxo principal do processo seletivo desta
                vaga.
                <br />
                Abaixo você decide se cria um novo workflow do zero, se importa
                algum já existente ou pede ajuda para a SIA
              </p>
            </div>
          </div>

          <div className={styles.actions}>
            <Button
              variant="secondary"
              iconLeading={<Icon name="star-06" size={20} />}
            >
              Criar Workflow com SIA
            </Button>
            <Button
              variant="secondary"
              iconLeading={<Icon name="upload-01" size={20} />}
              onClick={() => setImportOpen(true)}
            >
              Importar workflow
            </Button>
            <Button
              variant="primary"
              iconLeading={<Icon name="plus" size={20} />}
              onClick={() => setNewWorkflowOpen(true)}
            >
              Criar novo Workflow
            </Button>
          </div>
        </div>
      </section>

      <WorkflowImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onConfirm={handleConfirmImport}
      />

      <NewWorkflowModal
        open={newWorkflowOpen}
        onClose={() => setNewWorkflowOpen(false)}
        onConfirm={handleCreateWorkflow}
      />
    </div>
  );
}
