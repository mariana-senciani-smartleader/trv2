import { useState } from 'react';
import { Modal, Button } from '@smartleader/ui';
import { Send } from 'lucide-react';
import { NotificationComposer } from './NotificationComposer';
import { NotificationPreviewPane } from './NotificationPreviewPane';
import styles from './NotificationCentralModal.module.css';

export interface NotificationCentralModalProps {
  open: boolean;
  onClose: () => void;
  /** Name shown in the email signature ("Atenciosamente, {adminName}"). */
  adminName: string;
}

/**
 * "Enviar notificação" · admin compõe título + corpo (SiaTextEditor) e vê o
 * preview de email em tempo real. Dono único do estado (title + bodyHtml),
 * que alimenta tanto a coluna de composição quanto o preview.
 */
export function NotificationCentralModal({ open, onClose, adminName }: NotificationCentralModalProps) {
  const [title, setTitle] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');
  /* Canais de envio · cada toggle habilita o preview do respectivo canal. */
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);

  /* Pelo menos um canal ativo → mostra a coluna de preview. Nenhum → a coluna
     some e o composer ocupa 100% da largura. */
  const showPreview = emailEnabled || pushEnabled;

  /* Fecha e limpa o rascunho · começa do zero na próxima abertura. Reset no
     handler (não em useEffect) para evitar setState-in-effect. */
  function handleClose() {
    setTitle('');
    setBodyHtml('');
    setEmailEnabled(true);
    setPushEnabled(true);
    onClose();
  }

  function handleSend() {
    // TODO: enviar a notificação ao backend (sanitizar bodyHtml com DOMPurify aqui).
    handleClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Enviar notificação"
      maxWidth={1440}
      maxHeight={780}
      className={styles.notificationModal}
      actions={
        <>
          <Button variant="secondary" onClick={handleClose} className={styles.footerBtn}>
            Fechar
          </Button>
          <Button
            variant="primary"
            onClick={handleSend}
            disabled={!title.trim() || !showPreview}
            iconTrailing={<Send size={20} />}
            className={styles.footerBtn}
          >
            Enviar
          </Button>
        </>
      }
    >
      <div className={styles.layout}>
        <NotificationComposer
          title={title}
          onTitleChange={setTitle}
          bodyHtml={bodyHtml}
          onBodyChange={setBodyHtml}
          emailEnabled={emailEnabled}
          onEmailEnabledChange={setEmailEnabled}
          pushEnabled={pushEnabled}
          onPushEnabledChange={setPushEnabled}
        />
        {/* Sempre montada · o wrapper anima entrada/saída (colapso do flex +
            fade). Colapsada quando nenhum canal está ativo. */}
        <div
          className={
            showPreview ? styles.previewColumn : `${styles.previewColumn} ${styles.previewCollapsed}`
          }
          aria-hidden={!showPreview}
        >
          <NotificationPreviewPane
            title={title}
            bodyHtml={bodyHtml}
            adminName={adminName}
            emailEnabled={emailEnabled}
            pushEnabled={pushEnabled}
          />
        </div>
      </div>
    </Modal>
  );
}
