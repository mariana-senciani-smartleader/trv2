import { Button } from '@smartleader/ui';
import { SuccessCheck } from './SuccessCheck';
import styles from './SurveyCompletion.module.css';

interface SurveyCompletionProps {
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
}

/**
 * Tela de pesquisa respondida · o check se formando como recompensa, e o texto e o
 * botão entrando logo depois. Usada no fim do modal (e-NPS, Sentimentos, Preferência)
 * e na conclusão da tela inteira (Clima, Engajamento, Psicossocial, Satisfação).
 *
 * Não é o `EmptyState` do DS: ali o ícone é estático num círculo pulsando, e aqui o
 * próprio check é a animação. Mesmo arranjo e tipografia, com tokens.
 */
export function SurveyCompletion({ title, subtitle, actionLabel, onAction }: SurveyCompletionProps) {
  return (
    <div className={styles.completion} role="status">
      <SuccessCheck />
      <div className={styles.text}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      <div className={styles.action}>
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}
