import { Button, Icon, Modal } from '@smartleader/ui';
import { SIA_PROMPT_CHIPS } from '../../data/mock';
import styles from './RegeneratePdiModal.module.css';

export interface RegeneratePdiModalProps {
  open: boolean;
  prompt: string;
  regenerating: boolean;
  onPromptChange: (value: string) => void;
  onAddChip: (text: string) => void;
  onRegenerate: () => void;
  onClose: () => void;
}

/**
 * Modal pequeno pra regerar as sugestões de PDI por prompt. A SIA gera uma nova
 * variação a partir do foco descrito · usado sob demanda, não fica fixo na tela.
 */
export function RegeneratePdiModal({
  open,
  prompt,
  regenerating,
  onPromptChange,
  onAddChip,
  onRegenerate,
  onClose,
}: RegeneratePdiModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!regenerating}
      size="sm"
      featuredIcon={<Icon name="stars-02" size={24} />}
      title="Regerar sugestões"
      subtitle="Descreva um foco ou contexto. A SIA gera novas sugestões de PDI."
      actionsType="horizontalFill"
      actions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={regenerating}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            iconLeading={<Icon name="refresh-cw-01" size={16} />}
            onClick={onRegenerate}
            disabled={regenerating}
          >
            {regenerating ? 'Gerando…' : 'Regerar'}
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <textarea
          className={styles.input}
          rows={3}
          placeholder="Ex.: priorizar comunicação com stakeholders, foco em liderança…"
          aria-label="Foco para regerar as sugestões da SIA"
          value={prompt}
          disabled={regenerating}
          onChange={(e) => onPromptChange(e.target.value)}
        />
        <div className={styles.chips}>
          {SIA_PROMPT_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              className={styles.chip}
              title={chip.prompt}
              disabled={regenerating}
              onClick={() => onAddChip(chip.prompt)}
            >
              <Icon name={chip.icon} size={13} /> {chip.label}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
