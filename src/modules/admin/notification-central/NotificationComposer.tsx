import { Input, SiaTextEditor, Toggle } from '@smartleader/ui';
import styles from './NotificationComposer.module.css';

export interface NotificationComposerProps {
  title: string;
  onTitleChange: (value: string) => void;
  bodyHtml: string;
  onBodyChange: (value: string) => void;
  /** "Enviar notificação por e-mail" · habilita o preview de e-mail. */
  emailEnabled: boolean;
  onEmailEnabledChange: (value: boolean) => void;
  /** "Enviar notificação para o aplicativo (push)" · habilita o preview no celular. */
  pushEnabled: boolean;
  onPushEnabledChange: (value: boolean) => void;
}

const RECOMMENDATIONS: readonly string[] = ['Boas-vindas', 'Comunicado', 'Convite'];

export function NotificationComposer({
  title,
  onTitleChange,
  bodyHtml,
  onBodyChange,
  emailEnabled,
  onEmailEnabledChange,
  pushEnabled,
  onPushEnabledChange,
}: NotificationComposerProps) {
  return (
    <div className={styles.composer}>
      <Input
        label="Título"
        required
        value={title}
        placeholder="Boas vindas ao Smartleader"
        onChange={(event) => onTitleChange(event.target.value)}
      />

      <SiaTextEditor
        className={styles.editor}
        value={bodyHtml}
        onChange={(value) => onBodyChange(typeof value === 'string' ? value : '')}
        format="html"
        placeholder="Escreva o corpo da notificação..."
        aria-label="Corpo da notificação"
        recommendations={RECOMMENDATIONS}
        onGenerate={() => {
          /* TODO · ligar ao backend de geração de texto da SIA (ainda não exposto). */
        }}
        onReviewAction={() => {
          /* TODO · ligar ao backend de revisão da SIA (ainda não exposto). */
        }}
      />

      <div className={styles.toggles}>
        <Toggle
          checked={emailEnabled}
          onChange={onEmailEnabledChange}
          label="Enviar notificação por e-mail"
        />
        <Toggle
          checked={pushEnabled}
          onChange={onPushEnabledChange}
          label="Enviar notificação para o aplicativo (push)"
        />
      </div>
    </div>
  );
}
