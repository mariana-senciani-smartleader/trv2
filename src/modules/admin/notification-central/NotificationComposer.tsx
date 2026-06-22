import { SiaTextEditor } from '@smartleader/ui';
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

interface ToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}

function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <div className={styles.toggleRow}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={checked ? `${styles.switch} ${styles.switchOn}` : styles.switch}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.knob} />
      </button>
      <span className={styles.toggleLabel}>{label}</span>
    </div>
  );
}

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
      <label className={styles.field}>
        <span className={styles.label}>
          Título <span className={styles.required}>*</span>
        </span>
        <input
          className={styles.input}
          type="text"
          value={title}
          placeholder="Boas vindas ao Smartleader"
          onChange={(event) => onTitleChange(event.target.value)}
        />
      </label>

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
