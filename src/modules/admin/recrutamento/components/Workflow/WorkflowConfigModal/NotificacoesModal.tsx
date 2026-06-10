import { useState } from 'react';
import { Button, Icon, Modal, Tooltip } from '@smartleader/ui';
import {
  DEFAULT_WORKFLOW_NOTIFICATIONS,
  type Workflow,
  type WorkflowNotifications,
  type WorkflowNotificationSetting,
} from '../../../data/workflows';
import { getNotificationTemplateName } from '../../../data/notification-templates';
import { ToggleField } from '../../NovaVaga/fields/ToggleField';
import { SelecionarTemplateModal } from './SelecionarTemplateModal';
import styles from './NotificacoesModal.module.css';

export interface NotificacoesModalProps {
  open: boolean;
  onClose: () => void;
  workflow: Workflow;
  /** Salvar · aplica as notificações configuradas. */
  onSave: (notifications: WorkflowNotifications) => void;
}

/* As 3 linhas de notificação (toggle + botão de template). */
const NOTIFICATION_ROWS: { key: keyof WorkflowNotifications; label: string }[] = [
  { key: 'avancarEtapa', label: 'Notificar candidatos ao avançarem de etapa' },
  { key: 'aprovados', label: 'Notificar candidatos aprovados na vaga' },
  { key: 'reprovados', label: 'Notificar candidatos reprovados na vaga' },
];

/* Modal "Configurações de notificação" (Figma 61-13350) · aberto pelo dropdown
   "Ações" da tela de workflow preenchido. Cada linha é um toggle + um botão
   "Selecionar template" · clicar abre a SelecionarTemplateModal (Figma 129-15721)
   pra escolher o template de email daquela notificação. */
export function NotificacoesModal({
  open,
  onClose,
  workflow,
  onSave,
}: NotificacoesModalProps) {
  const [notifications, setNotifications] = useState<WorkflowNotifications>(
    workflow.notifications ?? DEFAULT_WORKFLOW_NOTIFICATIONS,
  );
  const [prevOpen, setPrevOpen] = useState(open);
  /* Qual linha está com o picker de template aberto (null = fechado). */
  const [pickerRowKey, setPickerRowKey] = useState<
    keyof WorkflowNotifications | null
  >(null);

  /* Reset ao abrir · reinit a partir do workflow atual ("adjust state during
     render" · sem setState-in-effect · invariante #10). */
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setNotifications(workflow.notifications ?? DEFAULT_WORKFLOW_NOTIFICATIONS);
      setPickerRowKey(null);
    }
  }

  /* Atualiza uma setting de notificação (toggle ou template). */
  function updateNotification(
    key: keyof WorkflowNotifications,
    patch: Partial<WorkflowNotificationSetting>,
  ) {
    setNotifications((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }

  return (
    <>
      <Modal
        open={open}
        /* Quando o picker está aberto (por cima), Escape fecha só o picker ·
           o guard evita que o Escape do picker também feche esta modal. */
        onClose={() => {
          if (pickerRowKey === null) onClose();
        }}
        maxWidth={800}
        title="Configurações de notificação"
        subtitle="Configure as notificações e templates do workflow"
        divider
        actions={
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              iconLeading={<Icon name="save-01" size={20} />}
              onClick={() => onSave(notifications)}
            >
              Salvar
            </Button>
          </>
        }
      >
        <div className={styles.settingList}>
          {NOTIFICATION_ROWS.map((row) => {
            const setting = notifications[row.key];
            const hasTemplate = Boolean(setting.templateId);
            const templateName = getNotificationTemplateName(setting.templateId);
            const templateBtn = (
              <Button
                variant="secondary"
                iconLeading={
                  hasTemplate ? <Icon name="check" size={20} /> : undefined
                }
                onClick={() => setPickerRowKey(row.key)}
              >
                {hasTemplate ? 'Template selecionado' : 'Selecionar template'}
              </Button>
            );
            return (
              <div key={row.key} className={styles.settingCard}>
                <div className={styles.settingToggle}>
                  <ToggleField
                    label={row.label}
                    checked={setting.enabled}
                    onChange={(enabled) =>
                      updateNotification(row.key, { enabled })
                    }
                  />
                </div>
                {hasTemplate && templateName ? (
                  <Tooltip text={templateName} side="top">
                    {templateBtn}
                  </Tooltip>
                ) : (
                  templateBtn
                )}
              </div>
            );
          })}
        </div>
      </Modal>

      <SelecionarTemplateModal
        open={pickerRowKey !== null}
        value={pickerRowKey ? notifications[pickerRowKey].templateId : null}
        onClose={() => setPickerRowKey(null)}
        onConfirm={(templateId) => {
          if (pickerRowKey) updateNotification(pickerRowKey, { templateId });
          setPickerRowKey(null);
        }}
      />
    </>
  );
}
