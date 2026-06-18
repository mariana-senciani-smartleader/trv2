import { useState } from 'react';
import { SegmentedControl } from '@smartleader/ui';
import { EmailPreview } from './EmailPreview';
import { NotificationPhonePreview } from './NotificationPhonePreview';
import styles from './NotificationPreviewPane.module.css';

export interface NotificationPreviewPaneProps {
  title: string;
  bodyHtml: string;
  adminName: string;
  /** Canais ativos (toggles do composer) · decidem o que o preview mostra. */
  emailEnabled: boolean;
  pushEnabled: boolean;
}

type PreviewTab = 'email' | 'notif';

const TABS: { value: PreviewTab; label: string }[] = [
  { value: 'email', label: 'Preview do E-mail' },
  { value: 'notif', label: 'Preview da Notificação' },
];

/**
 * Coluna de preview. Com os dois canais ativos, mostra as abas (e-mail/push).
 * Com apenas um, mostra direto o preview daquele canal (sem abas). Quando
 * nenhum canal está ativo, a coluna nem é montada (decisão do modal).
 */
export function NotificationPreviewPane({
  title,
  bodyHtml,
  adminName,
  emailEnabled,
  pushEnabled,
}: NotificationPreviewPaneProps) {
  const [tab, setTab] = useState<PreviewTab>('email');

  const showTabs = emailEnabled && pushEnabled;
  const activeView: PreviewTab = showTabs ? tab : emailEnabled ? 'email' : 'notif';

  return (
    <div className={styles.pane}>
      {showTabs ? (
        <SegmentedControl
          className={styles.tabs}
          ariaLabel="Tipo de preview"
          options={TABS}
          value={tab}
          onChange={setTab}
          fullWidth
        />
      ) : (
        <span className={styles.singleTitle}>
          {activeView === 'email' ? 'Preview do E-mail' : 'Preview da Notificação'}
        </span>
      )}
      <div className={styles.scrollArea}>
        {activeView === 'email' ? (
          <EmailPreview title={title} bodyHtml={bodyHtml} adminName={adminName} />
        ) : (
          <NotificationPhonePreview title={title} bodyHtml={bodyHtml} />
        )}
      </div>
    </div>
  );
}
