import { useState } from 'react';
import { SegmentedControl } from '@smartleader/ui';
import { EmailPreview } from './EmailPreview';
import { NotificationPhonePreview } from './NotificationPhonePreview';
import styles from './NotificationPreviewPane.module.css';

export interface NotificationPreviewPaneProps {
  title: string;
  bodyHtml: string;
  adminName: string;
}

type PreviewTab = 'email' | 'notif';

const TABS: { value: PreviewTab; label: string }[] = [
  { value: 'email', label: 'Preview do E-mail' },
  { value: 'notif', label: 'Preview da Notificação' },
];

export function NotificationPreviewPane({ title, bodyHtml, adminName }: NotificationPreviewPaneProps) {
  const [tab, setTab] = useState<PreviewTab>('email');

  return (
    <div className={styles.pane}>
      <SegmentedControl
        className={styles.tabs}
        ariaLabel="Tipo de preview"
        options={TABS}
        value={tab}
        onChange={setTab}
        fullWidth
      />
      <div className={styles.scrollArea}>
        {tab === 'email' ? (
          <EmailPreview title={title} bodyHtml={bodyHtml} adminName={adminName} />
        ) : (
          <NotificationPhonePreview title={title} bodyHtml={bodyHtml} />
        )}
      </div>
    </div>
  );
}
