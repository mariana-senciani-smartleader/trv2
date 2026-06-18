import { SiaTextArea } from '@smartleader/ui';
import styles from './NotificationComposer.module.css';

export interface NotificationComposerProps {
  title: string;
  onTitleChange: (value: string) => void;
  bodyHtml: string;
  onBodyChange: (value: string) => void;
}

const RECOMMENDATIONS: readonly string[] = ['Boas-vindas', 'Comunicado', 'Convite'];

export function NotificationComposer({
  title,
  onTitleChange,
  bodyHtml,
  onBodyChange,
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

      <SiaTextArea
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

      {/* Inerte até existir uma feature de "publicações" que forneça o texto. */}
      <div className={styles.toggleRow}>
        <button
          type="button"
          role="switch"
          aria-checked={false}
          aria-label="Usar o texto da publicação no corpo do email"
          className={styles.switch}
          disabled
        >
          <span className={styles.knob} />
        </button>
        <span className={styles.toggleLabel}>Usar o texto da publicação no corpo do email</span>
      </div>
    </div>
  );
}
