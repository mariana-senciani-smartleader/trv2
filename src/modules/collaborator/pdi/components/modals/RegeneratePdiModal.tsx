import { useState } from 'react';
import { Button, Icon, Modal } from '@smartleader/ui';
import { SIA_PROMPT_CHIPS } from '../../data/mock';
import styles from './RegeneratePdiModal.module.css';

export interface RegeneratePdiModalProps {
  open: boolean;
  prompt: string;
  regenerating: boolean;
  onPromptChange: (value: string) => void;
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
  onRegenerate,
  onClose,
}: RegeneratePdiModalProps) {
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  /* Limpa o chip escolhido quando o modal fecha · ajustado no render (quando o
     open muda), não num effect, pra não renderizar duas vezes. */
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!open) setSelectedLabel(null);
  }

  const selectedChip = SIA_PROMPT_CHIPS.find((chip) => chip.label === selectedLabel) ?? null;
  const hasSelectedChip = selectedChip !== null;

  function selectChip(label: string, text: string) {
    setSelectedLabel(label);
    onPromptChange(text);
  }

  function improveText() {
    if (!selectedChip) return;
    onPromptChange(selectedChip.improve);
  }

  function expandText() {
    if (!selectedChip) return;
    onPromptChange(selectedChip.expand);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!regenerating}
      size="md"
      featuredIcon={<Icon name="stars-02" size={24} />}
      title="Regerar sugestões"
      subtitle={
        hasSelectedChip
          ? 'Ajuste o texto ou refine com a SIA antes de regerar.'
          : 'Escolha um foco ou descreva o contexto. A SIA gera novas sugestões de PDI.'
      }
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
            disabled={regenerating || !prompt.trim()}
          >
            {regenerating ? 'Gerando…' : 'Regerar'}
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <textarea
          className={styles.input}
          rows={5}
          placeholder="Ex.: priorizar comunicação com stakeholders, foco em liderança…"
          aria-label="Foco para regerar as sugestões da SIA"
          value={prompt}
          disabled={regenerating}
          onChange={(e) => onPromptChange(e.target.value)}
        />

        {!hasSelectedChip ? (
          <div className={styles.chips}>
            {SIA_PROMPT_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className={styles.chip}
                data-tone={chip.tone}
                title={chip.prompt}
                disabled={regenerating}
                onClick={() => selectChip(chip.label, chip.prompt)}
              >
                <Icon name={chip.icon} size={13} /> {chip.label}
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.refine}>
            <span className={styles.chip} data-tone={selectedChip.tone} data-selected aria-disabled="true">
              <Icon name={selectedChip.icon} size={13} /> {selectedChip.label}
            </span>
            <div className={styles.refineActions}>
              <button
                type="button"
                className={styles.refineBtn}
                disabled={regenerating}
                onClick={improveText}
              >
                <Icon name="edit-05" size={14} /> Melhorar
              </button>
              <button
                type="button"
                className={styles.refineBtn}
                disabled={regenerating}
                onClick={expandText}
              >
                <Icon name="expand-06" size={14} /> Expandir
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
