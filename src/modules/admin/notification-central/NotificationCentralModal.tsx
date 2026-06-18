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
 * "Enviar notificação" · admin compõe título + corpo (SiaTextArea) e vê o
 * preview de email em tempo real. Dono único do estado (title + bodyHtml),
 * que alimenta tanto a coluna de composição quanto o preview.
 */
export function NotificationCentralModal({ open, onClose, adminName }: NotificationCentralModalProps) {
  const [title, setTitle] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');

  /* Fecha e limpa o rascunho · começa do zero na próxima abertura. Reset no
     handler (não em useEffect) para evitar setState-in-effect. */
  function handleClose() {
    setTitle('');
    setBodyHtml('');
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
            disabled={!title.trim()}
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
        />
        <NotificationPreviewPane title={title} bodyHtml={bodyHtml} adminName={adminName} />
      </div>
    </Modal>
  );
}
